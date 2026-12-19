'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import * as Y from 'yjs';
import {
  Plus,
  Filter,
  ArrowUpDown,
  CheckCircle2,
  Clock,
  AlertCircle,
  Trash2,
  Maximize2,
  Calendar,
  User,
  Tag,
  AlignLeft,
} from 'lucide-react';
import { View } from '@/domain/entities/view.entity';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Modal } from '../ui/modal';
import { ConfirmDialog } from '../ui/confirm-dialog';
import { container } from '@/infrastructure/container';
import { toast } from 'sonner';

interface GridTableProps {
  view: View;
  workspaceId: string;
}

export interface RowItem {
  id: string;
  name: string;
  status: 'Completado' | 'En revisión' | 'En progreso' | 'Pendiente';
  assignee: string;
  tag: string;
  date: string;
  notes?: string;
}

const DEFAULT_ROWS: RowItem[] = [
  {
    id: 'r1',
    name: 'Reescribir frontend con Next.js y Clean Architecture',
    status: 'En progreso',
    assignee: 'Rodrigo',
    tag: 'Frontend',
    date: '2026-10-12',
    notes: 'Arquitectura modular con DDD, stores en Zustand y desacoplamiento de API.',
  },
  {
    id: 'r2',
    name: 'Desarrollar backend de OpenWorkspace Cloud en NestJS',
    status: 'Completado',
    assignee: 'Rodrigo',
    tag: 'Backend',
    date: '2026-10-12',
    notes: 'Microservicios con autenticación JWT GoTrue y WebSockets para CRDT.',
  },
  {
    id: 'r3',
    name: 'Indexador vectorial pgvector en segundo plano',
    status: 'Completado',
    assignee: 'AI Worker',
    tag: 'pgvector',
    date: '2026-10-12',
    notes: 'Generación de embeddings automáticos para búsqueda semántica en documentos.',
  },
  {
    id: 'r4',
    name: 'Configurar persistencia colaborativa con Yjs',
    status: 'Completado',
    assignee: 'Infra',
    tag: 'Infra',
    date: '2026-10-12',
    notes: 'Integración en af_collab PostgreSQL para almacenar deltas binarios de Yjs.',
  },
];

export function GridTable({ view, workspaceId }: GridTableProps) {
  const [rows, setRows] = useState<RowItem[]>(DEFAULT_ROWS);
  const [newRowName, setNewRowName] = useState('');
  const [saveStatus, setSaveStatus] = useState<'synced' | 'saving' | 'error'>('synced');

  // Estados para Modal de detalles de fila
  const [selectedRow, setSelectedRow] = useState<RowItem | null>(null);
  const [rowFormData, setRowFormData] = useState<Partial<RowItem>>({});

  // Estados para diálogos de confirmación
  const [rowToDelete, setRowToDelete] = useState<RowItem | null>(null);
  const [showExitConfirmModal, setShowExitConfirmModal] = useState(false);

  const ydocRef = useRef<Y.Doc | null>(null);
  const syncTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const rowsRef = useRef<RowItem[]>(rows);
  rowsRef.current = rows;

  // Sincronizar filas en Yjs y persistir en el backend
  const syncRowsToYjs = useCallback(
    (newRows: RowItem[]) => {
      if (!ydocRef.current) return;
      setSaveStatus('saving');

      if (syncTimeoutRef.current) {
        clearTimeout(syncTimeoutRef.current);
      }

      syncTimeoutRef.current = setTimeout(async () => {
        try {
          const ydoc = ydocRef.current;
          if (!ydoc) return;

          const ymap = ydoc.getMap('meta');
          ymap.set('rows', JSON.stringify(newRows));

          const update = Y.encodeStateAsUpdate(ydoc);
          await container.collab.sendUpdate({
            objectId: view.viewId,
            workspaceId,
            docState: Array.from(update),
          });

          setSaveStatus('synced');
        } catch (err) {
          console.error('Error al persistir tabla Grid:', err);
          setSaveStatus('error');
        }
      }, 300);
    },
    [view.viewId, workspaceId],
  );

  // Inicializar Yjs y cargar filas guardadas
  useEffect(() => {
    const ydoc = new Y.Doc();
    ydocRef.current = ydoc;

    const flushPendingSave = () => {
      if (syncTimeoutRef.current && ydocRef.current && rowsRef.current) {
        clearTimeout(syncTimeoutRef.current);
        try {
          const doc = ydocRef.current;
          const ymap = doc.getMap('meta');
          ymap.set('rows', JSON.stringify(rowsRef.current));
          const update = Y.encodeStateAsUpdate(doc);
          container.collab.sendUpdate({
            objectId: view.viewId,
            workspaceId,
            docState: Array.from(update),
          }).catch(() => {});
        } catch {}
      }
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('beforeunload', flushPendingSave);
    }

    container.collab
      .loadDocument(workspaceId, view.viewId)
      .then((collabDoc) => {
        if (collabDoc.docState && collabDoc.docState.length > 0) {
          try {
            Y.applyUpdate(ydoc, new Uint8Array(collabDoc.docState));
            const ymap = ydoc.getMap('meta');
            const savedRowsStr = ymap.get('rows') as string;
            if (savedRowsStr) {
              const parsed = JSON.parse(savedRowsStr);
              if (Array.isArray(parsed)) {
                setRows(parsed);
                setSaveStatus('synced');
                return;
              }
            }
          } catch (e) {
            console.warn('Error al decodificar filas de Grid:', e);
          }
        }

        // Si es una tabla nueva sin filas guardadas, inicializar y persistir
        const ymap = ydoc.getMap('meta');
        ymap.set('rows', JSON.stringify(DEFAULT_ROWS));
        const update = Y.encodeStateAsUpdate(ydoc);
        container.collab
          .sendUpdate({
            objectId: view.viewId,
            workspaceId,
            docState: Array.from(update),
          })
          .catch(() => {});
        setRows(DEFAULT_ROWS);
        setSaveStatus('synced');
      })
      .catch(() => {
        setRows(DEFAULT_ROWS);
      });

    // Suscripción WebSocket en vivo
    const unsubscribeWs = container.collab.connectRealtime(
      view.viewId,
      workspaceId,
      (update) => {
        try {
          Y.applyUpdate(ydoc, update);
          const ymap = ydoc.getMap('meta');
          const savedRowsStr = ymap.get('rows') as string;
          if (savedRowsStr) {
            const parsed = JSON.parse(savedRowsStr);
            if (Array.isArray(parsed)) {
              setRows(parsed);
              setSaveStatus('synced');
            }
          }
        } catch {
          // Ignorar
        }
      },
    );

    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('beforeunload', flushPendingSave);
      }
      flushPendingSave();
      if (syncTimeoutRef.current) {
        clearTimeout(syncTimeoutRef.current);
      }
      unsubscribeWs();
      ydoc.destroy();
    };
  }, [view.viewId, workspaceId]);

  // ===================== OPERACIONES DE FILAS =====================

  const handleAddRow = () => {
    if (!newRowName.trim()) return;
    const newRow: RowItem = {
      id: String(Date.now()),
      name: newRowName.trim(),
      status: 'Pendiente',
      assignee: 'Rodrigo',
      tag: 'General',
      date: new Date().toISOString().split('T')[0],
      notes: '',
    };
    const updated = [...rows, newRow];
    setRows(updated);
    syncRowsToYjs(updated);
    setNewRowName('');
    toast.success('Fila añadida');
  };

  const handleUpdateCell = (id: string, field: keyof RowItem, val: string) => {
    const updated = rows.map((r) => (r.id === id ? { ...r, [field]: val } : r));
    setRows(updated);
    syncRowsToYjs(updated);
  };

  const handleOpenRowModal = (row: RowItem) => {
    setSelectedRow(row);
    setRowFormData({
      name: row.name,
      status: row.status,
      assignee: row.assignee,
      tag: row.tag,
      date: row.date,
      notes: row.notes || '',
    });
  };

  const isRowFormDirty = (): boolean => {
    if (!selectedRow) return false;
    return (
      (rowFormData.name ?? '') !== (selectedRow.name ?? '') ||
      (rowFormData.status ?? 'Pendiente') !== (selectedRow.status ?? 'Pendiente') ||
      (rowFormData.assignee ?? '') !== (selectedRow.assignee ?? '') ||
      (rowFormData.tag ?? '') !== (selectedRow.tag ?? '') ||
      (rowFormData.date ?? '') !== (selectedRow.date ?? '') ||
      (rowFormData.notes ?? '') !== (selectedRow.notes ?? '')
    );
  };

  const handleCloseRowModal = () => {
    if (isRowFormDirty()) {
      setShowExitConfirmModal(true);
    } else {
      setSelectedRow(null);
      setRowFormData({});
    }
  };

  const confirmDiscardRowChanges = () => {
    setShowExitConfirmModal(false);
    setSelectedRow(null);
    setRowFormData({});
  };

  const handleSaveRowModal = () => {
    if (!selectedRow) return;
    if (!rowFormData.name || !rowFormData.name.trim()) {
      toast.error('El nombre de la fila no puede estar vacío');
      return;
    }

    const updatedRow: RowItem = {
      ...selectedRow,
      name: rowFormData.name.trim(),
      status: (rowFormData.status as RowItem['status']) || selectedRow.status,
      assignee: rowFormData.assignee?.trim() || '',
      tag: rowFormData.tag?.trim() || '',
      date: rowFormData.date || selectedRow.date,
      notes: rowFormData.notes?.trim() || '',
    };

    const updated = rows.map((r) => (r.id === selectedRow.id ? updatedRow : r));
    setRows(updated);
    syncRowsToYjs(updated);
    setSelectedRow(null);
    setRowFormData({});
    toast.success('Fila guardada exitosamente');
  };

  const handleRequestDeleteRow = (row: RowItem) => {
    setRowToDelete(row);
  };

  const handleConfirmDeleteRow = () => {
    if (!rowToDelete) return;
    const updated = rows.filter((r) => r.id !== rowToDelete.id);
    setRows(updated);
    syncRowsToYjs(updated);
    if (selectedRow?.id === rowToDelete.id) {
      setSelectedRow(null);
      setRowFormData({});
    }
    setRowToDelete(null);
    toast.success('Fila eliminada');
  };

  return (
    <div className="h-full flex flex-col p-6 overflow-hidden">
      {/* Table Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-2xl">📊</span>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {view.name || 'Tabla Grid'}
            </h2>
          </div>
          <p className="text-xs text-gray-500 mt-0.5">
            Vista tabular estructurada con edición directa en celdas, modal de inspección y persistencia CRDT en tiempo real.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Sync Status Badge */}
          <div className="flex items-center gap-1.5 text-xs">
            {saveStatus === 'saving' && (
              <span className="flex items-center gap-1 text-amber-500 font-medium">
                <Clock className="w-3.5 h-3.5 animate-pulse" />
                <span>Guardando...</span>
              </span>
            )}
            {saveStatus === 'synced' && (
              <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Guardado en la nube</span>
              </span>
            )}
            {saveStatus === 'error' && (
              <span className="flex items-center gap-1 text-red-500 font-medium">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>Error al guardar</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="text-xs gap-1.5">
              <Filter className="w-3.5 h-3.5 text-gray-400" />
              <span>Filtrar</span>
            </Button>
            <Button variant="outline" size="sm" className="text-xs gap-1.5">
              <ArrowUpDown className="w-3.5 h-3.5 text-gray-400" />
              <span>Ordenar</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Grid Container */}
      <div className="flex-1 overflow-auto rounded-xl border border-[#1F232918] dark:border-[#384967] bg-white dark:bg-[#1a202c] shadow-sm">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-[#F7F8FC] dark:bg-[#232b38] border-b border-[#1F232918] dark:border-[#384967] text-[#828282] font-semibold select-none">
              <th className="py-2.5 px-3 w-10 text-center text-gray-400">#</th>
              <th className="py-2.5 px-4 font-semibold text-[#333333] dark:text-[#e2e9f2]">
                Nombre de la tarea
              </th>
              <th className="py-2.5 px-4 font-semibold text-[#333333] dark:text-[#e2e9f2] w-36">
                Estado
              </th>
              <th className="py-2.5 px-4 font-semibold text-[#333333] dark:text-[#e2e9f2] w-32">
                Responsable
              </th>
              <th className="py-2.5 px-4 font-semibold text-[#333333] dark:text-[#e2e9f2] w-28">
                Etiqueta
              </th>
              <th className="py-2.5 px-4 font-semibold text-[#333333] dark:text-[#e2e9f2] w-32">
                Fecha
              </th>
              <th className="py-2.5 px-3 w-16 text-center">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1F232910] dark:divide-[#384967]">
            {rows.map((row, idx) => (
              <tr
                key={row.id}
                className="hover:bg-[#1F232906] dark:hover:bg-[#2b394c]/50 transition-colors group"
              >
                <td className="py-2 px-3 text-center text-gray-400 text-[11px] font-mono">
                  {idx + 1}
                </td>
                <td className="py-2 px-4">
                  <input
                    type="text"
                    value={row.name}
                    onChange={(e) => handleUpdateCell(row.id, 'name', e.target.value)}
                    className="w-full bg-transparent border-none outline-none text-[#333333] dark:text-[#e2e9f2] font-medium focus:ring-1 focus:ring-[#00bcf0] rounded px-1.5 py-0.5"
                  />
                </td>
                <td className="py-2 px-4">
                  <select
                    value={row.status}
                    onChange={(e) => handleUpdateCell(row.id, 'status', e.target.value as any)}
                    className="bg-transparent border-none outline-none cursor-pointer text-xs font-semibold px-2 py-0.5 rounded-full"
                    style={{
                      backgroundColor:
                        row.status === 'Completado'
                          ? '#ecfdf5'
                          : row.status === 'En progreso'
                          ? '#eff6ff'
                          : row.status === 'En revisión'
                          ? '#fef3c7'
                          : '#f3f4f6',
                      color:
                        row.status === 'Completado'
                          ? '#059669'
                          : row.status === 'En progreso'
                          ? '#0092d6'
                          : row.status === 'En revisión'
                          ? '#d97706'
                          : '#6b7280',
                    }}
                  >
                    <option value="Pendiente">Pendiente</option>
                    <option value="En progreso">En progreso</option>
                    <option value="En revisión">En revisión</option>
                    <option value="Completado">Completado</option>
                  </select>
                </td>
                <td className="py-2 px-4">
                  <input
                    type="text"
                    value={row.assignee}
                    onChange={(e) => handleUpdateCell(row.id, 'assignee', e.target.value)}
                    className="w-full bg-transparent border-none outline-none text-[#333333] dark:text-[#e2e9f2] focus:ring-1 focus:ring-[#00bcf0] rounded px-1.5 py-0.5"
                  />
                </td>
                <td className="py-2 px-4">
                  <input
                    type="text"
                    value={row.tag}
                    onChange={(e) => handleUpdateCell(row.id, 'tag', e.target.value)}
                    className="bg-[#e0f8ff] text-[#0092d6] dark:bg-[#005174]/40 dark:text-[#52d1f4] px-2 py-0.5 rounded font-mono text-[11px] border-none outline-none w-24 focus:ring-1 focus:ring-[#00bcf0]"
                  />
                </td>
                <td className="py-2 px-4 text-gray-500 font-mono text-[11px]">
                  <input
                    type="date"
                    value={row.date}
                    onChange={(e) => handleUpdateCell(row.id, 'date', e.target.value)}
                    className="bg-transparent border-none outline-none text-gray-500 font-mono text-[11px] focus:ring-1 focus:ring-[#00bcf0] rounded px-1"
                  />
                </td>
                <td className="py-2 px-3 text-center">
                  <div className="flex items-center justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => handleOpenRowModal(row)}
                      className="p-1 text-gray-400 hover:text-[#0092d6] dark:hover:text-[#52d1f4] rounded hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                      title="Abrir detalles de la fila"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleRequestDeleteRow(row)}
                      className="p-1 text-gray-400 hover:text-red-500 rounded hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                      title="Eliminar fila"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {/* Quick add row */}
            <tr>
              <td className="py-2.5 px-3 text-center text-gray-400">
                <Plus className="w-3.5 h-3.5 mx-auto" />
              </td>
              <td colSpan={6} className="py-2 px-4">
                <input
                  type="text"
                  value={newRowName}
                  onChange={(e) => setNewRowName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleAddRow();
                  }}
                  placeholder="+ Añadir nueva fila (escribe el nombre y pulsa Enter)..."
                  className="w-full bg-transparent border-none outline-none text-xs text-gray-500 placeholder:text-gray-400"
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* ===================== MODAL DETALLES DE FILA ===================== */}
      <Modal
        isOpen={Boolean(selectedRow)}
        onClose={handleCloseRowModal}
        title="Detalles de la fila"
        description="Edita la información de esta fila en la tabla tabular con sincronización en la nube."
        maxWidth="lg"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Nombre de la tarea <span className="text-red-500">*</span>
            </label>
            <Input
              id="edit-row-name"
              value={rowFormData.name || ''}
              onChange={(e) => setRowFormData({ ...rowFormData, name: e.target.value })}
              placeholder="Ej: Implementar Clean Architecture"
              autoFocus
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Estado
              </label>
              <select
                value={rowFormData.status || 'Pendiente'}
                onChange={(e) =>
                  setRowFormData({
                    ...rowFormData,
                    status: e.target.value as RowItem['status'],
                  })
                }
                className="w-full text-xs font-medium px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#1a202c] text-gray-900 dark:text-gray-100 outline-none focus:ring-2 focus:ring-[#00bcf0]"
              >
                <option value="Pendiente">Pendiente</option>
                <option value="En progreso">En progreso</option>
                <option value="En revisión">En revisión</option>
                <option value="Completado">Completado</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Fecha
              </label>
              <input
                type="date"
                value={rowFormData.date || ''}
                onChange={(e) => setRowFormData({ ...rowFormData, date: e.target.value })}
                className="w-full text-xs font-medium px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#1a202c] text-gray-900 dark:text-gray-100 outline-none focus:ring-2 focus:ring-[#00bcf0]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Responsable
              </label>
              <Input
                id="edit-row-assignee"
                value={rowFormData.assignee || ''}
                onChange={(e) => setRowFormData({ ...rowFormData, assignee: e.target.value })}
                placeholder="Ej: Rodrigo"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Etiqueta / Tag
              </label>
              <Input
                id="edit-row-tag"
                value={rowFormData.tag || ''}
                onChange={(e) => setRowFormData({ ...rowFormData, tag: e.target.value })}
                placeholder="Ej: Frontend"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Notas o detalles adicionales
            </label>
            <textarea
              rows={4}
              value={rowFormData.notes || ''}
              onChange={(e) => setRowFormData({ ...rowFormData, notes: e.target.value })}
              placeholder="Añade notas complementarias para esta fila..."
              className="w-full text-xs font-normal p-3 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#1a202c] text-gray-900 dark:text-gray-100 outline-none focus:ring-2 focus:ring-[#00bcf0] resize-y"
            />
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-gray-800">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                if (selectedRow) handleRequestDeleteRow(selectedRow);
              }}
              className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
            >
              <Trash2 className="w-3.5 h-3.5 mr-1" />
              Eliminar fila
            </Button>

            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={handleCloseRowModal}>
                Cancelar
              </Button>
              <Button variant="primary" size="sm" onClick={handleSaveRowModal}>
                Guardar cambios
              </Button>
            </div>
          </div>
        </div>
      </Modal>

      {/* ===================== CONFIRMACIÓN DE ELIMINACIÓN DE FILA ===================== */}
      <ConfirmDialog
        isOpen={Boolean(rowToDelete)}
        title="¿Eliminar fila?"
        message={`¿Estás seguro de que deseas eliminar la fila «${rowToDelete?.name || ''}»? Esta acción no se puede deshacer.`}
        confirmText="Eliminar"
        cancelText="Cancelar"
        variant="danger"
        onConfirm={handleConfirmDeleteRow}
        onCancel={() => setRowToDelete(null)}
      />

      {/* ===================== CONFIRMACIÓN DE SALIR SIN GUARDAR ===================== */}
      <ConfirmDialog
        isOpen={showExitConfirmModal}
        title="¿Deseas salir sin guardar?"
        message="Tienes cambios sin guardar en esta fila. Si sales ahora, se descartarán los cambios."
        confirmText="Descartar y salir"
        cancelText="Seguir editando"
        variant="warning"
        onConfirm={confirmDiscardRowChanges}
        onCancel={() => setShowExitConfirmModal(false)}
      />
    </div>
  );
}
