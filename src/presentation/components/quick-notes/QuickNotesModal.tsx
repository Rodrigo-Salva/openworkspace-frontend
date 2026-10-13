'use client';

import React, { useState, useEffect } from 'react';
import { StickyNote, Plus, Trash2, X } from 'lucide-react';
import { useUiStore } from '@/presentation/stores/ui.store';
import { useWorkspaceStore } from '@/presentation/stores/workspace.store';
import { container } from '@/infrastructure/container';
import { QuickNote } from '@/domain/entities/quick-note.entity';
import { Button } from '../ui/button';
import { toast } from 'sonner';

export function QuickNotesModal() {
  const { isQuickNotesOpen, toggleQuickNotes } = useUiStore();
  const { activeWorkspace } = useWorkspaceStore();

  const [notes, setNotes] = useState<QuickNote[]>([]);
  const [newNoteText, setNewNoteText] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isQuickNotesOpen && activeWorkspace) {
      container.quickNote
        .list(activeWorkspace.workspaceId)
        .then(setNotes)
        .catch(() => {});
    }
  }, [isQuickNotesOpen, activeWorkspace]);

  if (!isQuickNotesOpen) return null;

  const handleCreateNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteText.trim() || !activeWorkspace) return;

    setIsLoading(true);
    try {
      const created = await container.quickNote.create(
        activeWorkspace.workspaceId,
        newNoteText.trim(),
      );
      setNotes([created, ...notes]);
      setNewNoteText('');
      toast.success('Nota rápida guardada');
    } catch {
      toast.error('Error al guardar la nota');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteNote = async (id: string) => {
    if (!activeWorkspace) return;
    try {
      await container.quickNote.delete(activeWorkspace.workspaceId, id);
      setNotes(notes.filter((n) => n.quickNoteId !== id));
      toast.success('Nota eliminada');
    } catch {
      toast.error('Error al eliminar');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={toggleQuickNotes} />

      <div className="relative w-full max-w-lg bg-white dark:bg-[#232b38] rounded-2xl shadow-2xl border border-[#1F232918] dark:border-[#384967] p-6 z-10">
        <div className="flex items-center justify-between pb-3 border-b border-[#1F232914] dark:border-[#384967]">
          <div className="flex items-center gap-2">
            <StickyNote className="w-5 h-5 text-amber-500" />
            <h3 className="text-base font-bold text-[#333333] dark:text-[#e2e9f2]">
              Notas Rápidas
            </h3>
          </div>
          <button onClick={toggleQuickNotes} className="p-1 rounded-lg text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Create Note Input */}
        <form onSubmit={handleCreateNote} className="mt-4 flex gap-2">
          <input
            type="text"
            value={newNoteText}
            onChange={(e) => setNewNoteText(e.target.value)}
            placeholder="Escribe una idea o recordatorio rápido..."
            className="flex-1 text-xs bg-gray-50 dark:bg-[#1a202c] border border-[#1F232918] dark:border-[#384967] rounded-lg px-3.5 py-2 outline-none focus:ring-1 focus:ring-[#00bcf0] text-[#333333] dark:text-[#e2e9f2]"
            autoFocus
          />
          <Button type="submit" size="sm" isLoading={isLoading} disabled={!newNoteText.trim()}>
            <Plus className="w-4 h-4 mr-1" />
            Añadir
          </Button>
        </form>

        {/* Notes List */}
        <div className="mt-4 max-h-72 overflow-y-auto space-y-2">
          {notes.length === 0 ? (
            <div className="p-6 text-center text-xs text-gray-400">
              No tienes notas rápidas en este espacio.
            </div>
          ) : (
            notes.map((n) => (
              <div
                key={n.quickNoteId}
                className="bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-900/40 p-3 rounded-xl flex items-start justify-between gap-3 group"
              >
                <p className="text-xs text-gray-800 dark:text-gray-200 whitespace-pre-wrap leading-relaxed flex-1">
                  {n.data?.text || ''}
                </p>
                <button
                  onClick={() => handleDeleteNote(n.quickNoteId)}
                  className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-600 p-1 rounded transition-opacity"
                  title="Eliminar nota"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
