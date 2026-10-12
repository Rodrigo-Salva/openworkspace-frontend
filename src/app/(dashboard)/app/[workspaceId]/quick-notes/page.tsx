'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { StickyNote, Plus, Trash2 } from 'lucide-react';
import { container } from '@/infrastructure/container';
import { QuickNote } from '@/domain/entities/quick-note.entity';
import { Button } from '@/presentation/components/ui/button';
import { Spinner } from '@/presentation/components/ui/avatar';
import { toast } from 'sonner';

export default function QuickNotesPage() {
  const params = useParams();
  const workspaceId = params.workspaceId as string;

  const [notes, setNotes] = useState<QuickNote[]>([]);
  const [newNoteText, setNewNoteText] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    if (workspaceId) {
      container.quickNote
        .list(workspaceId)
        .then(setNotes)
        .finally(() => setIsLoading(false));
    }
  }, [workspaceId]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteText.trim()) return;

    setIsCreating(true);
    try {
      const created = await container.quickNote.create(workspaceId, newNoteText.trim());
      setNotes([created, ...notes]);
      setNewNoteText('');
      toast.success('Nota creada');
    } catch {
      toast.error('Error al guardar la nota');
    } finally {
      setIsCreating(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await container.quickNote.delete(workspaceId, id);
      setNotes(notes.filter((n) => n.quickNoteId !== id));
      toast.success('Nota eliminada');
    } catch {
      toast.error('Error al eliminar');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-8 py-10">
      <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100 dark:border-gray-800">
        <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600">
          <StickyNote className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">
            Notas Rápidas
          </h1>
          <p className="text-xs text-gray-500">
            Anota pensamientos, enlaces e ideas al instante. Se sincronizan en la nube en tu espacio.
          </p>
        </div>
      </div>

      {/* Create note box */}
      <form
        onSubmit={handleCreate}
        className="mb-8 p-4 bg-amber-50/50 dark:bg-amber-950/20 rounded-2xl border border-amber-200/60 dark:border-amber-900/40 space-y-3"
      >
        <textarea
          rows={3}
          value={newNoteText}
          onChange={(e) => setNewNoteText(e.target.value)}
          placeholder="Escribe una nota rápida aquí..."
          className="w-full text-xs bg-transparent border-none outline-none resize-none placeholder:text-amber-800/40 dark:placeholder:text-amber-200/40 text-gray-900 dark:text-gray-100 leading-relaxed"
        />
        <div className="flex justify-end">
          <Button type="submit" size="sm" isLoading={isCreating} disabled={!newNoteText.trim()}>
            <Plus className="w-4 h-4 mr-1" />
            Guardar Nota
          </Button>
        </div>
      </form>

      {/* Notes Grid */}
      {isLoading ? (
        <div className="p-12 text-center">
          <Spinner className="w-6 h-6 mx-auto" />
        </div>
      ) : notes.length === 0 ? (
        <div className="p-12 text-center text-xs text-gray-400">
          No tienes notas rápidas guardadas aún.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {notes.map((note) => (
            <div
              key={note.quickNoteId}
              className="p-4 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm flex flex-col justify-between group hover:border-amber-400 transition-colors"
            >
              <p className="text-xs text-gray-800 dark:text-gray-200 whitespace-pre-wrap leading-relaxed">
                {note.data?.text}
              </p>
              <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100 dark:border-gray-800 text-[10px] text-gray-400">
                <span>{new Date(note.createdAt).toLocaleDateString()}</span>
                <button
                  onClick={() => handleDelete(note.quickNoteId)}
                  className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-600 transition-opacity p-1 rounded"
                  title="Eliminar nota"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
