'use client';

import React, { useState } from 'react';
import { Plus, MoreHorizontal, CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import { View } from '@/domain/entities/view.entity';
import { Button } from '../ui/button';

interface KanbanBoardProps {
  view: View;
  workspaceId: string;
}

interface CardItem {
  id: string;
  title: string;
  columnId: 'todo' | 'in_progress' | 'done';
  priority?: 'low' | 'medium' | 'high';
}

export function KanbanBoard({ view, workspaceId }: KanbanBoardProps) {
  const [cards, setCards] = useState<CardItem[]>([
    {
      id: 'c1',
      title: 'Configurar base de datos PostgreSQL con pgvector',
      columnId: 'done',
      priority: 'high',
    },
    {
      id: 'c2',
      title: 'Implementar Clean Architecture en Next.js',
      columnId: 'in_progress',
      priority: 'high',
    },
    {
      id: 'c3',
      title: 'Conectar sincronización en tiempo real WebSocket',
      columnId: 'todo',
      priority: 'medium',
    },
    {
      id: 'c4',
      title: 'Probar envío de invitaciones y magic links',
      columnId: 'todo',
      priority: 'low',
    },
  ]);

  const [newCardTitle, setNewCardTitle] = useState('');
  const [activeColumnForNewCard, setActiveColumnForNewCard] = useState<string | null>(null);

  const columns = [
    {
      id: 'todo',
      name: 'Por hacer',
      color: 'bg-gray-100 text-[#333333] dark:bg-[#2b394c] dark:text-[#e2e9f2]',
      icon: AlertCircle,
    },
    {
      id: 'in_progress',
      name: 'En progreso',
      color: 'bg-[#e0f8ff] text-[#0092d6] dark:bg-[#005174]/40 dark:text-[#52d1f4]',
      icon: Clock,
    },
    {
      id: 'done',
      name: 'Completado',
      color: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300',
      icon: CheckCircle2,
    },
  ];

  const handleAddCard = (columnId: 'todo' | 'in_progress' | 'done') => {
    if (!newCardTitle.trim()) return;
    const newCard: CardItem = {
      id: String(Date.now()),
      title: newCardTitle.trim(),
      columnId,
      priority: 'medium',
    };
    setCards([...cards, newCard]);
    setNewCardTitle('');
    setActiveColumnForNewCard(null);
  };

  const handleMoveCard = (cardId: string, targetColumn: 'todo' | 'in_progress' | 'done') => {
    setCards(
      cards.map((c) => (c.id === cardId ? { ...c, columnId: targetColumn } : c)),
    );
  };

  return (
    <div className="h-full flex flex-col p-6 overflow-x-auto">
      {/* Board Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            {view.name || 'Tablero Kanban'}
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            Visualiza y organiza tus tareas en columnas dinámicas.
          </p>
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
              className="w-72 bg-[#F7F8FC] dark:bg-[#232b38] rounded-xl border border-[#1F232914] dark:border-[#384967] p-3 flex flex-col max-h-full shrink-0"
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
                  onClick={() =>
                    setActiveColumnForNewCard(
                      activeColumnForNewCard === col.id ? null : col.id,
                    )
                  }
                  className="p-1 rounded hover:bg-[#1F23290D] dark:hover:bg-[#2b394c] text-gray-400 hover:text-gray-700"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Add Card Form */}
              {activeColumnForNewCard === col.id && (
                <div className="mb-3 bg-white dark:bg-[#1a202c] p-2.5 rounded-lg border border-[#1F232918] dark:border-[#384967] shadow-sm space-y-2">
                  <input
                    type="text"
                    value={newCardTitle}
                    onChange={(e) => setNewCardTitle(e.target.value)}
                    placeholder="Título de la tarjeta..."
                    className="w-full text-xs bg-transparent border-none outline-none text-gray-900 dark:text-gray-100"
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAddCard(col.id as any);
                    }}
                  />
                  <div className="flex justify-end gap-1.5">
                    <button
                      onClick={() => setActiveColumnForNewCard(null)}
                      className="px-2 py-1 text-[11px] text-gray-500 hover:bg-gray-100 rounded"
                    >
                      Cancelar
                    </button>
                    <button
                      onClick={() => handleAddCard(col.id as any)}
                      className="px-2.5 py-1 text-[11px] bg-[#00bcf0] text-white rounded font-medium hover:bg-[#009fd1]"
                    >
                      Añadir
                    </button>
                  </div>
                </div>
              )}

              {/* Card List */}
              <div className="space-y-2 overflow-y-auto flex-1">
                {colCards.map((card) => (
                  <div
                    key={card.id}
                    className="bg-white dark:bg-[#1a202c] p-3 rounded-lg border border-[#1F232914] dark:border-[#384967] shadow-xs hover:shadow-sm transition-shadow group select-none"
                  >
                    <h4 className="text-xs font-medium text-gray-900 dark:text-gray-100 leading-snug">
                      {card.title}
                    </h4>

                    <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-gray-100 dark:border-gray-700/60 text-[10px]">
                      <span
                        className={`font-semibold uppercase tracking-wider ${
                          card.priority === 'high'
                            ? 'text-red-600'
                            : card.priority === 'medium'
                            ? 'text-amber-600'
                            : 'text-gray-400'
                        }`}
                      >
                        {card.priority}
                      </span>

                      {/* Move to next column quick trigger */}
                      <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity">
                        {col.id !== 'todo' && (
                          <button
                            onClick={() => handleMoveCard(card.id, 'todo')}
                            className="px-1.5 py-0.5 rounded bg-gray-100 hover:bg-gray-200 text-gray-600"
                            title="Mover a Por hacer"
                          >
                            ←
                          </button>
                        )}
                        {col.id !== 'done' && (
                          <button
                            onClick={() =>
                              handleMoveCard(
                                card.id,
                                col.id === 'todo' ? 'in_progress' : 'done',
                              )
                            }
                            className="px-1.5 py-0.5 rounded bg-brand-50 hover:bg-brand-100 text-brand-600 font-bold"
                            title="Mover adelante"
                          >
                            →
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
