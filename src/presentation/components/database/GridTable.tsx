'use client';

import React, { useState } from 'react';
import { Plus, Filter, ArrowUpDown, MoreHorizontal, CheckCircle2, Clock } from 'lucide-react';
import { View } from '@/domain/entities/view.entity';
import { Button } from '../ui/button';

interface GridTableProps {
  view: View;
  workspaceId: string;
}

interface RowItem {
  id: string;
  name: string;
  status: 'Completado' | 'En revisión' | 'En progreso' | 'Pendiente';
  assignee: string;
  tag: string;
  date: string;
}

export function GridTable({ view, workspaceId }: GridTableProps) {
  const [rows, setRows] = useState<RowItem[]>([
    {
      id: 'r1',
      name: 'Reescribir frontend con Next.js y Clean Architecture',
      status: 'En progreso',
      assignee: 'Rodrigo',
      tag: 'Frontend',
      date: '2026-10-12',
    },
    {
      id: 'r2',
      name: 'Desarrollar backend de OpenWorkspace Cloud en NestJS',
      status: 'Completado',
      assignee: 'Rodrigo',
      tag: 'Backend',
      date: '2026-10-12',
    },
    {
      id: 'r3',
      name: 'Indexador vectorial pgvector en segundo plano',
      status: 'Completado',
      assignee: 'AI Worker',
      tag: 'pgvector',
      date: '2026-10-12',
    },
    {
      id: 'r4',
      name: 'Configurar servidor SMTP y notificaciones',
      status: 'Completado',
      assignee: 'Mailer',
      tag: 'Infra',
      date: '2026-10-12',
    },
  ]);

  const [newRowName, setNewRowName] = useState('');

  const handleAddRow = () => {
    if (!newRowName.trim()) return;
    const newRow: RowItem = {
      id: String(Date.now()),
      name: newRowName.trim(),
      status: 'Pendiente',
      assignee: 'Equipo',
      tag: 'General',
      date: new Date().toISOString().split('T')[0],
    };
    setRows([...rows, newRow]);
    setNewRowName('');
  };

  const handleUpdateCell = (id: string, field: keyof RowItem, val: string) => {
    setRows(rows.map((r) => (r.id === id ? { ...r, [field]: val } : r)));
  };

  return (
    <div className="h-full flex flex-col p-6 overflow-hidden">
      {/* Table Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            {view.name || 'Tabla Grid'}
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Vista tabular estructurada con edición directa en celdas.
          </p>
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

      {/* Grid Container */}
      <div className="flex-1 overflow-auto rounded-xl border border-[#1F232918] dark:border-[#384967] bg-white dark:bg-[#1a202c] shadow-sm">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-[#F7F8FC] dark:bg-[#232b38] border-b border-[#1F232918] dark:border-[#384967] text-[#828282] font-semibold select-none">
              <th className="py-2.5 px-4 w-12 text-center text-gray-400">#</th>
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
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1F232910] dark:divide-[#384967]">
            {rows.map((row, idx) => (
              <tr
                key={row.id}
                className="hover:bg-[#1F232906] dark:hover:bg-[#2b394c]/50 transition-colors group"
              >
                <td className="py-2 px-4 text-center text-gray-400 text-[11px] font-mono">
                  {idx + 1}
                </td>
                <td className="py-2 px-4">
                  <input
                    type="text"
                    value={row.name}
                    onChange={(e) => handleUpdateCell(row.id, 'name', e.target.value)}
                    className="w-full bg-transparent border-none outline-none text-[#333333] dark:text-[#e2e9f2] font-medium focus:ring-1 focus:ring-[#00bcf0] rounded px-1"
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
                    className="w-full bg-transparent border-none outline-none text-[#333333] dark:text-[#e2e9f2] focus:ring-1 focus:ring-[#00bcf0] rounded px-1"
                  />
                </td>
                <td className="py-2 px-4">
                  <span className="bg-[#e0f8ff] text-[#0092d6] dark:bg-[#005174]/40 dark:text-[#52d1f4] px-2 py-0.5 rounded font-mono text-[11px]">
                    {row.tag}
                  </span>
                </td>
                <td className="py-2 px-4 text-gray-500 font-mono text-[11px]">
                  {row.date}
                </td>
              </tr>
            ))}

            {/* Quick add row */}
            <tr>
              <td className="py-2.5 px-4 text-center text-gray-400">
                <Plus className="w-3.5 h-3.5 mx-auto" />
              </td>
              <td colSpan={5} className="py-2 px-4">
                <input
                  type="text"
                  value={newRowName}
                  onChange={(e) => setNewRowName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleAddRow();
                  }}
                  placeholder="+ Añadir nueva fila (pulsa Enter)..."
                  className="w-full bg-transparent border-none outline-none text-xs text-gray-500 placeholder:text-gray-400"
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
