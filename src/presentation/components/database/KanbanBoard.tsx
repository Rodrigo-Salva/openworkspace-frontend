'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import * as Y from 'yjs';
import {
  Plus,
  CheckCircle2,
  Clock,
  AlertCircle,
  Trash2,
  Edit3,
  AlignLeft,
  Calendar,
  Tag,
  User,
  X,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';
import { View } from '@/domain/entities/view.entity';
import { container } from '@/infrastructure/container';
import { Modal } from '../ui/modal';
import { ConfirmDialog } from '../ui/confirm-dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { toast } from 'sonner';

interface KanbanBoardProps {
  view: View;
  workspaceId: string;
}

export interface CardItem {
  id: string;
  title: string;
  columnId: 'todo' | 'in_progress' | 'done';
  priority?: 'low' | 'medium' | 'high';
  description?: string;
  assignee?: string;
  tag?: string;
  dueDate?: string;
}

const DEFAULT_CARDS: CardItem[] = [
  {
    id: 'c1',
    title: 'Configurar base de datos PostgreSQL con pgvector',
    description: 'Instalar extensión pgvector en PostgreSQL 16 y crear tablas de embeddings para búsqueda semántica.',
    columnId: 'done',
    priority: 'high',
    assignee: 'Rodrigo',
    tag: 'Backend',
    dueDate: '2026-11-10',
  },
  {
    id: 'c2',
    title: 'Implementar Clean Architecture en Next.js',
    description: 'Separar capas de Dominio, Infraestructura y Presentación con inyección de dependencias.',
    columnId: 'in_progress',
    priority: 'high',
    assignee: 'Rodrigo',
    tag: 'Frontend',
    dueDate: '2026-11-12',
  },
  {
    id: 'c3',
    title: 'Conectar sincronización en tiempo real WebSocket',
    description: 'Implementar gateway WebSocket en NestJS con protocolo Yjs para colaboración en vivo sin recargas.',
    columnId: 'todo',
    priority: 'medium',
    assignee: 'Equipo',
    tag: 'Collab',
    dueDate: '2026-11-15',
  },
  {
    id: 'c4',
    title: 'Probar persistencia colaborativa con Yjs',
    description: 'Verificar que las notas, tarjetas y tablas guarden su estado en la tabla af_collab.',
    columnId: 'todo',
    priority: 'low',
    assignee: 'QA',
    tag: 'Testing',
    dueDate: '2026-11-18',
  },
];

export function KanbanBoard({ view, workspaceId }: KanbanBoardProps) {
  const [cards, setCards] = useState<CardItem[]>(DEFAULT_CARDS);
  const [saveStatus, setSaveStatus] = useState<'synced' | 'saving' | 'error'>('synced');

  // Estado para creación rápida de tarjeta en columna
  const [newCardTitle, setNewCardTitle] = useState('');
  const [activeColumnForNewCard, setActiveColumnForNewCard] = useState<'todo' | 'in_progress' | 'done' | null>(null);

  // Estado para edición en modal completo
  const [selectedCard, setSelectedCard] = useState<CardItem | null>(null);
  const [editFormData, setEditFormData] = useState<Partial<CardItem>>({});

  // Estado para edición rápida inline de título
  const [inlineEditId, setInlineEditId] = useState<string | null>(null);
  const [inlineTitleValue, setInlineTitleValue] = useState('');

  // Estados para diálogos de confirmación
  const [cardToDelete, setCardToDelete] = useState<CardItem | null>(null);
  const [showExitConfirmModal, setShowExitConfirmModal] = useState(false);
  const [showDiscardAddConfirm, setShowDiscardAddConfirm] = useState(false);

  const ydocRef = useRef<Y.Doc | null>(null);
  const syncTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const cardsRef = useRef<CardItem[]>(cards);
  cardsRef.current = cards;

  // Sincronizar tarjetas en Yjs y persistir en el backend
  const syncCardsToYjs = useCallback(
    (newCards: CardItem[]) => {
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
          ymap.set('cards', JSON.stringify(newCards));

          const update = Y.encodeStateAsUpdate(ydoc);
          await container.collab.sendUpdate({
            objectId: view.viewId,
            workspaceId,
            docState: Array.from(update),
          });

          setSaveStatus('synced');
        } catch (err) {
          console.error('Error al persistir tablero Kanban:', err);
          setSaveStatus('error');
        }
      }, 300);
    },
    [view.viewId, workspaceId],
  );

  // Inicializar Yjs y cargar tarjetas guardadas
  useEffect(() => {
    const ydoc = new Y.Doc();
    ydocRef.current = ydoc;

    const flushPendingSave = () => {
      if (syncTimeoutRef.current && ydocRef.current && cardsRef.current) {
        clearTimeout(syncTimeoutRef.current);
        try {
          const doc = ydocRef.current;
          const ymap = doc.getMap('meta');
          ymap.set('cards', JSON.stringify(cardsRef.current));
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
            const savedCardsStr = ymap.get('cards') as string;
            if (savedCardsStr) {
              const parsed = JSON.parse(savedCardsStr);
              if (Array.isArray(parsed)) {
                setCards(parsed);
                setSaveStatus('synced');
                return;
              }
            }
          } catch (e) {
            console.warn('Error al decodificar tarjetas de Kanban:', e);
          }
        }

        // Si es un tablero nuevo sin tarjetas guardadas, inicializar y persistir
        const ymap = ydoc.getMap('meta');
        ymap.set('cards', JSON.stringify(DEFAULT_CARDS));
        const update = Y.encodeStateAsUpdate(ydoc);
        container.collab
          .sendUpdate({
            objectId: view.viewId,
            workspaceId,
            docState: Array.from(update),
          })
          .catch(() => {});
        setCards(DEFAULT_CARDS);
        setSaveStatus('synced');
      })
      .catch(() => {
        setCards(DEFAULT_CARDS);
      });

    // Suscripción WebSocket en vivo
    const unsubscribeWs = container.collab.connectRealtime(
      view.viewId,
      workspaceId,
      (update) => {
        try {
          Y.applyUpdate(ydoc, update);
          const ymap = ydoc.getMap('meta');
          const savedCardsStr = ymap.get('cards') as string;
          if (savedCardsStr) {
            const parsed = JSON.parse(savedCardsStr);
            if (Array.isArray(parsed)) {
              setCards(parsed);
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

  const columns = [
    {
      id: 'todo' as const,
      name: 'Por hacer',
      color: 'bg-gray-100 text-[#333333] dark:bg-[#2b394c] dark:text-[#e2e9f2]',
      icon: AlertCircle,
    },
    {
      id: 'in_progress' as const,
      name: 'En progreso',
      color: 'bg-[#e0f8ff] text-[#0092d6] dark:bg-[#005174]/40 dark:text-[#52d1f4]',
      icon: Clock,
    },
    {
      id: 'done' as const,
      name: 'Completado',
      color: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300',
      icon: CheckCircle2,
    },
  ];

  // ===================== CRUD TARJETAS =====================

  const handleAddCard = (columnId: 'todo' | 'in_progress' | 'done') => {
    if (!newCardTitle.trim()) return;
    const newCard: CardItem = {
      id: String(Date.now()),
      title: newCardTitle.trim(),
      columnId,
      priority: 'medium',
      description: '',
      assignee: '',
      tag: '',
      dueDate: '',
    };
    const updated = [...cards, newCard];
    setCards(updated);
    syncCardsToYjs(updated);
    setNewCardTitle('');
    setActiveColumnForNewCard(null);
    toast.success('Tarjeta creada exitosamente');
  };

  const handleCancelAddCard = () => {
    if (newCardTitle.trim().length > 0) {
      setShowDiscardAddConfirm(true);
    } else {
      setActiveColumnForNewCard(null);
      setNewCardTitle('');
    }
  };

  const confirmDiscardAddCard = () => {
    setShowDiscardAddConfirm(false);
    setActiveColumnForNewCard(null);
    setNewCardTitle('');
  };

  const handleOpenEditModal = (card: CardItem) => {
    setSelectedCard(card);
    setEditFormData({
      title: card.title,
      description: card.description || '',
      columnId: card.columnId,
      priority: card.priority || 'medium',
      assignee: card.assignee || '',
      tag: card.tag || '',
      dueDate: card.dueDate || '',
    });
  };

  // Verifica si el formulario del modal tiene cambios sin guardar
  const isFormDirty = (): boolean => {
    if (!selectedCard) return false;
    return (
      (editFormData.title ?? '') !== (selectedCard.title ?? '') ||
      (editFormData.description ?? '') !== (selectedCard.description ?? '') ||
      (editFormData.columnId ?? 'todo') !== (selectedCard.columnId ?? 'todo') ||
      (editFormData.priority ?? 'medium') !== (selectedCard.priority ?? 'medium') ||
      (editFormData.assignee ?? '') !== (selectedCard.assignee ?? '') ||
      (editFormData.tag ?? '') !== (selectedCard.tag ?? '') ||
      (editFormData.dueDate ?? '') !== (selectedCard.dueDate ?? '')
    );
  };

  const handleCloseEditModal = () => {
    if (isFormDirty()) {
      setShowExitConfirmModal(true);
    } else {
      setSelectedCard(null);
      setEditFormData({});
    }
  };

  const confirmDiscardModalChanges = () => {
    setShowExitConfirmModal(false);
    setSelectedCard(null);
    setEditFormData({});
  };

  const handleSaveEditModal = () => {
    if (!selectedCard) return;
    if (!editFormData.title || !editFormData.title.trim()) {
      toast.error('El título de la tarjeta no puede estar vacío');
      return;
    }

    const updatedCard: CardItem = {
      ...selectedCard,
      title: editFormData.title.trim(),
      description: editFormData.description?.trim() || '',
      columnId: editFormData.columnId || selectedCard.columnId,
      priority: editFormData.priority || selectedCard.priority || 'medium',
      assignee: editFormData.assignee?.trim() || '',
      tag: editFormData.tag?.trim() || '',
      dueDate: editFormData.dueDate || '',
    };

    const updatedCards = cards.map((c) => (c.id === selectedCard.id ? updatedCard : c));
    setCards(updatedCards);
    syncCardsToYjs(updatedCards);
    setSelectedCard(null);
    setEditFormData({});
    toast.success('Cambios guardados correctamente');
  };

  // Edición rápida inline de título
  const handleStartInlineEdit = (card: CardItem, e: React.MouseEvent) => {
    e.stopPropagation();
    setInlineEditId(card.id);
    setInlineTitleValue(card.title);
  };

  const handleSaveInlineEdit = (cardId: string) => {
    if (!inlineTitleValue.trim()) {
      setInlineEditId(null);
      return;
    }
    const updated = cards.map((c) =>
      c.id === cardId ? { ...c, title: inlineTitleValue.trim() } : c,
    );
    setCards(updated);
    syncCardsToYjs(updated);
    setInlineEditId(null);
  };

  // Mover tarjeta de columna
  const handleMoveCard = (
    cardId: string,
    targetColumn: 'todo' | 'in_progress' | 'done',
    e?: React.MouseEvent,
  ) => {
    if (e) e.stopPropagation();
    const updated = cards.map((c) => (c.id === cardId ? { ...c, columnId: targetColumn } : c));
    setCards(updated);
    syncCardsToYjs(updated);
  };

  // Confirmar y eliminar tarjeta
  const handleRequestDeleteCard = (card: CardItem, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setCardToDelete(card);
  };

  const handleConfirmDeleteCard = () => {
    if (!cardToDelete) return;
    const updated = cards.filter((c) => c.id !== cardToDelete.id);
    setCards(updated);
    syncCardsToYjs(updated);
    if (selectedCard?.id === cardToDelete.id) {
      setSelectedCard(null);
      setEditFormData({});
    }
    setCardToDelete(null);
    toast.success('Tarjeta eliminada');
  };

  const handleTogglePriority = (cardId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const nextPriority: Record<string, 'low' | 'medium' | 'high'> = {
      low: 'medium',
      medium: 'high',
      high: 'low',
    };
    const updated = cards.map((c) => {
      if (c.id === cardId) {
        const cur = c.priority || 'low';
        return { ...c, priority: nextPriority[cur] };
      }
      return c;
    });
    setCards(updated);
    syncCardsToYjs(updated);
  };

  return (
    <div className="h-full flex flex-col p-6 overflow-x-auto select-none">
      {/* Board Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-2xl">📋</span>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {view.name || 'Tablero Kanban'}
            </h2>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Organiza tus tareas en columnas dinámicas. Haz clic en una tarjeta para editar sus campos o detalles.
          </p>
        </div>

        {/* Sync Status Badge */}
        <div className="flex items-center gap-1.5 text-xs">
          {saveStatus === 'saving' && (
            <span className="flex items-center gap-1 text-amber-500 font-medium">
              <Clock className="w-3.5 h-3.5 animate-pulse" />
              <span>Guardando en la nube...</span>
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
      </div>

      {/* Columns Grid */}
      <div className="flex items-start gap-4 flex-1">
        {columns.map((col) => {
          const colCards = cards.filter((c) => c.columnId === col.id);
          const Icon = col.icon;

          return (
            <div
              key={col.id}
              className="w-80 bg-[#F7F8FC] dark:bg-[#232b38] rounded-xl border border-[#1F232914] dark:border-[#384967] p-3 flex flex-col max-h-full shrink-0"
            >
              {/* Column Header */}
              <div className="flex items-center justify-between mb-3 px-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`flex items-center gap-1.5 text-xs font-semibold px-2 py-0.5 rounded-md ${col.color}`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{col.name}</span>
                  </span>
                  <span className="text-xs text-gray-400 font-mono">
                    {colCards.length}
                  </span>
                </div>
                <button
                  onClick={() => {
                    if (activeColumnForNewCard === col.id) {
                      handleCancelAddCard();
                    } else {
                      setActiveColumnForNewCard(col.id);
                    }
                  }}
                  className="p-1 rounded hover:bg-[#1F23290D] dark:hover:bg-[#2b394c] text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
                  title="Añadir tarjeta a esta columna"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Add Card Form */}
              {activeColumnForNewCard === col.id && (
                <div className="mb-3 bg-white dark:bg-[#1a202c] p-3 rounded-lg border border-[#00bcf0]/50 shadow-sm space-y-2.5">
                  <input
                    type="text"
                    value={newCardTitle}
                    onChange={(e) => setNewCardTitle(e.target.value)}
                    placeholder="Escribe el título de la tarjeta..."
                    className="w-full text-xs bg-transparent border-none outline-none text-gray-900 dark:text-gray-100 placeholder:text-gray-400 font-medium"
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAddCard(col.id);
                      if (e.key === 'Escape') handleCancelAddCard();
                    }}
                  />
                  <div className="flex items-center justify-between pt-1 border-t border-gray-100 dark:border-gray-800">
                    <span className="text-[10px] text-gray-400">Pulsa Enter para añadir</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={handleCancelAddCard}
                        className="px-2 py-1 text-[11px] text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition-colors"
                      >
                        Cancelar
                      </button>
                      <button
                        onClick={() => handleAddCard(col.id)}
                        disabled={!newCardTitle.trim()}
                        className="px-2.5 py-1 text-[11px] bg-[#00bcf0] text-white rounded font-medium hover:bg-[#009fd1] disabled:opacity-50 transition-colors"
                      >
                        Añadir
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Card List */}
              <div className="space-y-2 overflow-y-auto flex-1 pr-0.5">
                {colCards.map((card) => (
                  <div
                    key={card.id}
                    onClick={() => handleOpenEditModal(card)}
                    className="bg-white dark:bg-[#1a202c] p-3 rounded-lg border border-[#1F232914] dark:border-[#384967] shadow-xs hover:shadow-md hover:border-[#00bcf0]/40 transition-all group cursor-pointer"
                  >
                    {/* Tags & Priority Header */}
                    <div className="flex items-center justify-between gap-1 mb-1.5">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {card.tag && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded font-medium bg-[#e0f8ff] text-[#0092d6] dark:bg-[#005174]/40 dark:text-[#52d1f4]">
                            {card.tag}
                          </span>
                        )}
                        <button
                          onClick={(e) => handleTogglePriority(card.id, e)}
                          className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded hover:opacity-80 transition-opacity ${
                            card.priority === 'high'
                              ? 'bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400'
                              : card.priority === 'medium'
                              ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400'
                              : 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400'
                          }`}
                          title="Clic para cambiar prioridad"
                        >
                          {card.priority === 'high' ? 'Alta' : card.priority === 'medium' ? 'Media' : 'Baja'}
                        </button>
                      </div>

                      {/* Action buttons on card hover */}
                      <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity">
                        <button
                          onClick={(e) => handleStartInlineEdit(card, e)}
                          className="p-1 text-gray-400 hover:text-[#0092d6] dark:hover:text-[#52d1f4] rounded hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                          title="Editar título rápidamente"
                        >
                          <Edit3 className="w-3 h-3" />
                        </button>
                        <button
                          onClick={(e) => handleRequestDeleteCard(card, e)}
                          className="p-1 text-gray-400 hover:text-red-500 rounded hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                          title="Eliminar tarjeta"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    {/* Card Title (with Inline Edit support) */}
                    {inlineEditId === card.id ? (
                      <div className="my-1" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="text"
                          value={inlineTitleValue}
                          onChange={(e) => setInlineTitleValue(e.target.value)}
                          onBlur={() => handleSaveInlineEdit(card.id)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSaveInlineEdit(card.id);
                            if (e.key === 'Escape') setInlineEditId(null);
                          }}
                          autoFocus
                          className="w-full text-xs font-semibold px-2 py-1 bg-white dark:bg-[#232b38] border border-[#00bcf0] rounded outline-none text-gray-900 dark:text-gray-100 shadow-xs"
                        />
                      </div>
                    ) : (
                      <h4
                        onDoubleClick={(e) => handleStartInlineEdit(card, e)}
                        className="text-xs font-semibold text-gray-900 dark:text-gray-100 leading-snug break-words"
                        title="Doble clic para editar título rápido, o un clic para ver todos los detalles"
                      >
                        {card.title}
                      </h4>
                    )}

                    {/* Description preview if exists */}
                    {card.description && (
                      <p className="text-[11px] text-gray-500 dark:text-gray-400 line-clamp-2 mt-1 leading-relaxed">
                        {card.description}
                      </p>
                    )}

                    {/* Footer: Metadata & Quick Move */}
                    <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-gray-100 dark:border-gray-800 text-[10px] text-gray-400">
                      <div className="flex items-center gap-2 overflow-hidden">
                        {card.assignee && (
                          <span className="flex items-center gap-1 font-medium text-gray-600 dark:text-gray-300">
                            <User className="w-3 h-3 text-gray-400" />
                            <span className="truncate max-w-[80px]">{card.assignee}</span>
                          </span>
                        )}
                        {card.dueDate && (
                          <span className="flex items-center gap-1 font-mono text-gray-500">
                            <Calendar className="w-3 h-3 text-gray-400" />
                            <span>{card.dueDate}</span>
                          </span>
                        )}
                        {card.description && !card.assignee && (
                          <span className="flex items-center gap-0.5 text-gray-400" title="Contiene descripción">
                            <AlignLeft className="w-3 h-3" />
                          </span>
                        )}
                      </div>

                      {/* Quick Move Columns */}
                      <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity">
                        {col.id !== 'todo' && (
                          <button
                            onClick={(e) =>
                              handleMoveCard(
                                card.id,
                                col.id === 'done' ? 'in_progress' : 'todo',
                                e,
                              )
                            }
                            className="p-1 rounded bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 font-bold"
                            title="Mover a columna anterior"
                          >
                            <ArrowLeft className="w-3 h-3" />
                          </button>
                        )}
                        {col.id !== 'done' && (
                          <button
                            onClick={(e) =>
                              handleMoveCard(
                                card.id,
                                col.id === 'todo' ? 'in_progress' : 'done',
                                e,
                              )
                            }
                            className="p-1 rounded bg-[#e0f8ff] dark:bg-[#005174]/40 hover:bg-[#c2efff] text-[#0092d6] font-bold"
                            title="Mover a siguiente columna"
                          >
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}

                {colCards.length === 0 && (
                  <div className="py-8 text-center text-xs text-gray-400 border border-dashed border-gray-200 dark:border-gray-800 rounded-lg">
                    Sin tarjetas en esta columna
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* ===================== MODAL DE EDICIÓN DE TARJETA ===================== */}
      <Modal
        isOpen={Boolean(selectedCard)}
        onClose={handleCloseEditModal}
        title="Editar tarjeta de Kanban"
        description="Modifica los campos y detalles de la tarea. Se guardarán de manera sincronizada."
        maxWidth="lg"
      >
        <div className="space-y-4">
          {/* Campo Título */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Título de la tarea <span className="text-red-500">*</span>
            </label>
            <Input
              id="edit-card-title"
              value={editFormData.title || ''}
              onChange={(e) => setEditFormData({ ...editFormData, title: e.target.value })}
              placeholder="Ej: Implementar Clean Architecture"
              autoFocus
            />
          </div>

          {/* Fila de Columnas y Prioridad */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Columna / Estado
              </label>
              <select
                value={editFormData.columnId || 'todo'}
                onChange={(e) =>
                  setEditFormData({
                    ...editFormData,
                    columnId: e.target.value as 'todo' | 'in_progress' | 'done',
                  })
                }
                className="w-full text-xs font-medium px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#1a202c] text-gray-900 dark:text-gray-100 outline-none focus:ring-2 focus:ring-[#00bcf0]"
              >
                <option value="todo">Por hacer</option>
                <option value="in_progress">En progreso</option>
                <option value="done">Completado</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Prioridad
              </label>
              <select
                value={editFormData.priority || 'medium'}
                onChange={(e) =>
                  setEditFormData({
                    ...editFormData,
                    priority: e.target.value as 'low' | 'medium' | 'high',
                  })
                }
                className="w-full text-xs font-medium px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#1a202c] text-gray-900 dark:text-gray-100 outline-none focus:ring-2 focus:ring-[#00bcf0]"
              >
                <option value="low">Baja</option>
                <option value="medium">Media</option>
                <option value="high">Alta</option>
              </select>
            </div>
          </div>

          {/* Fila de Responsable, Etiqueta y Fecha */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Responsable
              </label>
              <Input
                id="edit-card-assignee"
                value={editFormData.assignee || ''}
                onChange={(e) => setEditFormData({ ...editFormData, assignee: e.target.value })}
                placeholder="Ej: Rodrigo"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Etiqueta / Tag
              </label>
              <Input
                id="edit-card-tag"
                value={editFormData.tag || ''}
                onChange={(e) => setEditFormData({ ...editFormData, tag: e.target.value })}
                placeholder="Ej: Frontend"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Fecha límite
              </label>
              <input
                type="date"
                value={editFormData.dueDate || ''}
                onChange={(e) => setEditFormData({ ...editFormData, dueDate: e.target.value })}
                className="w-full text-xs font-medium px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#1a202c] text-gray-900 dark:text-gray-100 outline-none focus:ring-2 focus:ring-[#00bcf0]"
              />
            </div>
          </div>

          {/* Descripción / Notas */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Descripción o notas detalladas
            </label>
            <textarea
              rows={4}
              value={editFormData.description || ''}
              onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
              placeholder="Añade contexto adicional, requerimientos técnicos o pasos para completar esta tarea..."
              className="w-full text-xs font-normal p-3 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#1a202c] text-gray-900 dark:text-gray-100 outline-none focus:ring-2 focus:ring-[#00bcf0] resize-y"
            />
          </div>

          {/* Botones del Modal */}
          <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-gray-800">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                if (selectedCard) handleRequestDeleteCard(selectedCard);
              }}
              className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
            >
              <Trash2 className="w-3.5 h-3.5 mr-1" />
              Eliminar tarjeta
            </Button>

            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={handleCloseEditModal}>
                Cancelar
              </Button>
              <Button variant="primary" size="sm" onClick={handleSaveEditModal}>
                Guardar cambios
              </Button>
            </div>
          </div>
        </div>
      </Modal>

      {/* ===================== CONFIRMACIÓN DE ELIMINACIÓN ===================== */}
      <ConfirmDialog
        isOpen={Boolean(cardToDelete)}
        title="¿Eliminar tarjeta?"
        message={`¿Estás seguro de que deseas eliminar la tarjeta «${cardToDelete?.title || ''}»? Esta acción no se puede deshacer.`}
        confirmText="Eliminar"
        cancelText="Cancelar"
        variant="danger"
        onConfirm={handleConfirmDeleteCard}
        onCancel={() => setCardToDelete(null)}
      />

      {/* ===================== CONFIRMACIÓN DE SALIR SIN GUARDAR (MODAL) ===================== */}
      <ConfirmDialog
        isOpen={showExitConfirmModal}
        title="¿Deseas salir sin guardar?"
        message="Tienes cambios o campos modificados que aún no has guardado. Si sales ahora, se perderán las modificaciones."
        confirmText="Descartar y salir"
        cancelText="Seguir editando"
        variant="warning"
        onConfirm={confirmDiscardModalChanges}
        onCancel={() => setShowExitConfirmModal(false)}
      />

      {/* ===================== CONFIRMACIÓN DE DESCARTAR NUEVA TARJETA ===================== */}
      <ConfirmDialog
        isOpen={showDiscardAddConfirm}
        title="¿Descartar tarjeta en borrador?"
        message={`Has escrito «${newCardTitle}» pero no la has añadido. ¿Estás seguro de salir y descartarla?`}
        confirmText="Descartar"
        cancelText="Continuar escribiendo"
        variant="warning"
        onConfirm={confirmDiscardAddCard}
        onCancel={() => setShowDiscardAddConfirm(false)}
      />
    </div>
  );
}
