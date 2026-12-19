'use client';

import React, { useEffect, useState, useRef, useCallback } from 'react';
import * as Y from 'yjs';
import {
  FileText,
  Cloud,
  CheckCircle2,
  Clock,
  AlertCircle,
  Sparkles,
  Heading1,
  Heading2,
  List,
  CheckSquare,
  Code,
  Quote,
  Smile,
  LayoutGrid,
  Kanban,
  Trash2,
  Plus,
} from 'lucide-react';
import { View } from '@/domain/entities/view.entity';
import { ViewLayout } from '@/domain/value-objects/view-layout.vo';
import { useViewStore } from '@/presentation/stores/view.store';
import { container } from '@/infrastructure/container';
import { toast } from 'sonner';
import { ConfirmDialog } from '../ui/confirm-dialog';

interface DocumentEditorProps {
  view: View;
  workspaceId: string;
}

interface BlockItem {
  id: string;
  type: 'p' | 'h1' | 'h2' | 'todo' | 'quote' | 'code' | 'bullet';
  content: string;
  checked?: boolean;
}

export function DocumentEditor({ view, workspaceId }: DocumentEditorProps) {
  const { updateViewTitle } = useViewStore();

  const [title, setTitle] = useState(view.name || '');
  const [blocks, setBlocks] = useState<BlockItem[]>([
    { id: '1', type: 'h1', content: view.name || 'Título de la página' },
  ]);

  const [saveStatus, setSaveStatus] = useState<'synced' | 'saving' | 'error'>('synced');
  const [blockToDelete, setBlockToDelete] = useState<BlockItem | null>(null);
  const ydocRef = useRef<Y.Doc | null>(null);
  const syncTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const titleTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const latestBlocksRef = useRef<BlockItem[]>(blocks);

  // Sincronizar bloques en Yjs y enviar actualización al backend
  const syncBlocksToYjs = useCallback((newBlocks: BlockItem[]) => {
    latestBlocksRef.current = newBlocks;
    if (!ydocRef.current) return;
    setSaveStatus('saving');

    if (syncTimeoutRef.current) {
      clearTimeout(syncTimeoutRef.current);
    }

    syncTimeoutRef.current = setTimeout(async () => {
      try {
        const ydoc = ydocRef.current;
        if (!ydoc) return;

        // Guardar estructura completa de bloques
        const ymap = ydoc.getMap('meta');
        ymap.set('blocks', JSON.stringify(newBlocks));

        // Actualizar texto plano para búsqueda e indexador
        const ytext = ydoc.getText('content');
        ytext.delete(0, ytext.length);
        ytext.insert(0, newBlocks.map((b) => b.content).join('\n'));

        const update = Y.encodeStateAsUpdate(ydoc);
        await container.collab.sendUpdate({
          objectId: view.viewId,
          workspaceId,
          docState: Array.from(update),
        });

        setSaveStatus('synced');
      } catch (err) {
        console.error('Error al guardar documento:', err);
        setSaveStatus('error');
      }
    }, 300);
  }, [view.viewId, workspaceId]);

  // Inicializar documento Yjs y cargar contenido persistente
  useEffect(() => {
    const ydoc = new Y.Doc();
    ydocRef.current = ydoc;

    const flushPendingSave = () => {
      if (syncTimeoutRef.current && ydocRef.current && latestBlocksRef.current) {
        clearTimeout(syncTimeoutRef.current);
        syncTimeoutRef.current = null;
        try {
          const doc = ydocRef.current;
          const ymap = doc.getMap('meta');
          ymap.set('blocks', JSON.stringify(latestBlocksRef.current));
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

    // Cargar estado guardado desde el backend
    container.collab
      .loadDocument(workspaceId, view.viewId)
      .then((collabDoc) => {
        if (collabDoc.docState && collabDoc.docState.length > 0) {
          try {
            Y.applyUpdate(ydoc, new Uint8Array(collabDoc.docState));
            const ymap = ydoc.getMap('meta');
            const savedBlocksStr = ymap.get('blocks') as string;
            if (savedBlocksStr) {
              const parsed = JSON.parse(savedBlocksStr);
              if (Array.isArray(parsed) && parsed.length > 0) {
                setBlocks(parsed);
                latestBlocksRef.current = parsed;
                setSaveStatus('synced');
                return;
              }
            }
            const text = ydoc.getText('content').toString();
            if (text && text.trim().length > 0) {
              const lines = text.split('\n');
              const reconstructed = lines.map((line, idx) => ({
                id: String(idx + 1),
                type: idx === 0 ? ('h1' as const) : ('p' as const),
                content: line,
              }));
              setBlocks(reconstructed);
              latestBlocksRef.current = reconstructed;
              setSaveStatus('synced');
              return;
            }
          } catch (e) {
            console.warn('Error al restaurar estado de documento Yjs:', e);
          }
        }

        // Si es un documento nuevo sin bloques guardados, inicializar y persistir
        const initialBlocks: BlockItem[] = [
          { id: '1', type: 'h1', content: view.name || 'Título de la página' },
          {
            id: '2',
            type: 'p',
            content:
              '¡Bienvenido a OpenWorkspace! Esta página está sincronizada en tiempo real con el backend en NestJS y PostgreSQL.',
          },
          {
            id: '3',
            type: 'todo',
            content: 'Probar sincronización colaborativa CRDT con Yjs',
            checked: false,
          },
          {
            id: '4',
            type: 'quote',
            content:
              'OpenWorkspace te da el control total sobre tus datos, documentos y notas con máxima privacidad.',
          },
        ];
        setBlocks(initialBlocks);
        latestBlocksRef.current = initialBlocks;
        const ymap = ydoc.getMap('meta');
        ymap.set('blocks', JSON.stringify(initialBlocks));
        const update = Y.encodeStateAsUpdate(ydoc);
        container.collab
          .sendUpdate({
            objectId: view.viewId,
            workspaceId,
            docState: Array.from(update),
          })
          .catch(() => {});
        setSaveStatus('synced');
      })
      .catch(() => {
        // Fallback
      });

    // Conectar WebSocket para cambios en vivo de otros clientes
    const unsubscribeWs = container.collab.connectRealtime(
      view.viewId,
      workspaceId,
      (update) => {
        try {
          Y.applyUpdate(ydoc, update);
          const ymap = ydoc.getMap('meta');
          const savedBlocksStr = ymap.get('blocks') as string;
          if (savedBlocksStr) {
            const parsed = JSON.parse(savedBlocksStr);
            if (Array.isArray(parsed) && parsed.length > 0) {
              setBlocks(parsed);
              latestBlocksRef.current = parsed;
            }
          }
          setSaveStatus('synced');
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
      if (titleTimeoutRef.current) {
        clearTimeout(titleTimeoutRef.current);
      }
      unsubscribeWs();
      ydoc.destroy();
    };
  }, [view.viewId, workspaceId]);

  // Sincronizar título
  useEffect(() => {
    setTitle(view.name || '');
  }, [view.name]);

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTitle = e.target.value;
    setTitle(newTitle);
    setSaveStatus('saving');

    if (titleTimeoutRef.current) {
      clearTimeout(titleTimeoutRef.current);
    }

    titleTimeoutRef.current = setTimeout(async () => {
      try {
        await updateViewTitle(workspaceId, view.viewId, newTitle);
        setSaveStatus('synced');
      } catch {
        setSaveStatus('error');
      }
    }, 400);
  };

  const handleBlockChange = (id: string, newContent: string) => {
    setBlocks((prev) => {
      const updated = prev.map((b) => (b.id === id ? { ...b, content: newContent } : b));
      syncBlocksToYjs(updated);
      return updated;
    });
  };

  const handleToggleTodo = (id: string) => {
    setBlocks((prev) => {
      const updated = prev.map((b) => (b.id === id ? { ...b, checked: !b.checked } : b));
      syncBlocksToYjs(updated);
      return updated;
    });
  };

  const handleAddBlock = (afterId: string, type: BlockItem['type'] = 'p') => {
    setBlocks((prev) => {
      const newBlock: BlockItem = {
        id: String(Date.now()),
        type,
        content: '',
        checked: false,
      };
      const index = prev.findIndex((b) => b.id === afterId);
      const updated = [...prev];
      updated.splice(index + 1, 0, newBlock);
      syncBlocksToYjs(updated);
      return updated;
    });
  };

  const handleDeleteBlock = (id: string) => {
    setBlocks((prev) => {
      if (prev.length <= 1) {
        const resetBlock: BlockItem[] = [{ id: String(Date.now()), type: 'p', content: '' }];
        syncBlocksToYjs(resetBlock);
        return resetBlock;
      }
      const updated = prev.filter((b) => b.id !== id);
      syncBlocksToYjs(updated);
      return updated;
    });
  };

  const handleRequestDeleteBlock = (block: BlockItem) => {
    if (!block.content || !block.content.trim()) {
      handleDeleteBlock(block.id);
      return;
    }
    setBlockToDelete(block);
  };

  const handleConfirmDeleteBlock = () => {
    if (!blockToDelete) return;
    handleDeleteBlock(blockToDelete.id);
    setBlockToDelete(null);
    toast.success('Bloque eliminado');
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-10 w-full select-text">
      {/* Editor Header: Emoji, Status & Controls */}
      <div className="flex items-center justify-between mb-6 pb-2 border-b border-gray-100 dark:border-gray-800/80">
        <div className="flex items-center gap-2">
          <span className="text-3xl p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer transition-colors">
            📝
          </span>
          <div className="flex items-center gap-1.5 text-xs text-gray-400">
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
        </div>

        {/* Quick Block Toolbar */}
        <div className="flex items-center gap-1 bg-gray-100/70 dark:bg-gray-800/60 p-1 rounded-lg border border-gray-200/50 dark:border-gray-700/50">
          <button
            onClick={() => handleAddBlock(blocks[blocks.length - 1]?.id || '1', 'h2')}
            title="Añadir subtítulo"
            className="p-1 rounded hover:bg-white dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 transition-colors"
          >
            <Heading2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleAddBlock(blocks[blocks.length - 1]?.id || '1', 'todo')}
            title="Añadir tarea"
            className="p-1 rounded hover:bg-white dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 transition-colors"
          >
            <CheckSquare className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleAddBlock(blocks[blocks.length - 1]?.id || '1', 'quote')}
            title="Añadir cita"
            className="p-1 rounded hover:bg-white dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 transition-colors"
          >
            <Quote className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleAddBlock(blocks[blocks.length - 1]?.id || '1', 'code')}
            title="Añadir bloque de código"
            className="p-1 rounded hover:bg-white dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 transition-colors"
          >
            <Code className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Page Title */}
      <div className="mb-6">
        <input
          type="text"
          value={title}
          onChange={handleTitleChange}
          placeholder="Sin título"
          className="w-full text-3xl font-extrabold text-gray-900 dark:text-gray-100 bg-transparent border-none outline-none placeholder:text-gray-300 dark:placeholder:text-gray-700 tracking-tight"
        />
      </div>

      {/* Document Blocks */}
      <div className="space-y-3">
        {blocks.map((block) => {
          let blockContent = null;

          if (block.type === 'h1') {
            blockContent = (
              <input
                type="text"
                value={block.content}
                onChange={(e) => handleBlockChange(block.id, e.target.value)}
                placeholder="Título principal..."
                className="w-full text-2xl font-bold text-gray-900 dark:text-gray-100 bg-transparent border-none outline-none placeholder:text-gray-300"
              />
            );
          } else if (block.type === 'h2') {
            blockContent = (
              <input
                type="text"
                value={block.content}
                onChange={(e) => handleBlockChange(block.id, e.target.value)}
                placeholder="Subtítulo..."
                className="w-full text-xl font-semibold text-gray-800 dark:text-gray-200 bg-transparent border-none outline-none mt-2 placeholder:text-gray-300"
              />
            );
          } else if (block.type === 'todo') {
            blockContent = (
              <div className="flex items-start gap-2.5 flex-1">
                <input
                  type="checkbox"
                  checked={block.checked}
                  onChange={() => handleToggleTodo(block.id)}
                  className="mt-1 h-4 w-4 rounded border-gray-300 text-[#00bcf0] accent-[#00bcf0] focus:ring-[#00bcf0] cursor-pointer"
                />
                <input
                  type="text"
                  value={block.content}
                  onChange={(e) => handleBlockChange(block.id, e.target.value)}
                  placeholder="Tarea pendiente..."
                  className={`flex-1 text-sm bg-transparent border-none outline-none ${
                    block.checked
                      ? 'line-through text-gray-400 dark:text-gray-500'
                      : 'text-gray-800 dark:text-gray-200'
                  }`}
                />
              </div>
            );
          } else if (block.type === 'quote') {
            blockContent = (
              <div className="border-l-4 border-[#00bcf0] pl-4 py-1.5 my-1 bg-[#e0f8ff]/30 dark:bg-[#005174]/20 rounded-r-lg flex-1">
                <textarea
                  value={block.content}
                  onChange={(e) => handleBlockChange(block.id, e.target.value)}
                  placeholder="Escribe una cita o nota destacada..."
                  rows={2}
                  className="w-full text-sm italic text-gray-700 dark:text-gray-300 bg-transparent border-none outline-none resize-none"
                />
              </div>
            );
          } else if (block.type === 'code') {
            blockContent = (
              <div className="bg-[#1a202c] dark:bg-[#0f111c] text-gray-100 p-4 rounded-xl font-mono text-xs my-2 border border-[#384967] flex-1">
                <textarea
                  value={block.content}
                  onChange={(e) => handleBlockChange(block.id, e.target.value)}
                  placeholder="// Escribe código aquí..."
                  rows={3}
                  className="w-full bg-transparent border-none outline-none resize-none text-[#52d1f4]"
                />
              </div>
            );
          } else {
            // Default: Paragraph
            blockContent = (
              <textarea
                value={block.content}
                onChange={(e) => handleBlockChange(block.id, e.target.value)}
                placeholder="Escribe algo o añade nuevos bloques..."
                rows={2}
                className="w-full text-sm text-gray-700 dark:text-gray-300 bg-transparent border-none outline-none resize-none leading-relaxed placeholder:text-gray-300 dark:placeholder:text-gray-700"
              />
            );
          }

          return (
            <div key={block.id} className="group relative flex items-start gap-2">
              <div className="flex-1">{blockContent}</div>
              <button
                onClick={() => handleRequestDeleteBlock(block)}
                className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition-opacity p-1 rounded mt-1 shrink-0"
                title="Eliminar bloque"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Add new paragraph at the end */}
      <div className="pt-6">
        <button
          onClick={() => handleAddBlock(blocks[blocks.length - 1]?.id || '1', 'p')}
          className="text-xs text-gray-400 hover:text-[#0092d6] transition-colors flex items-center gap-1.5 py-2 font-medium"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Añadir nuevo bloque de texto</span>
        </button>
      </div>

      {/* Confirmación para eliminar bloque con contenido */}
      <ConfirmDialog
        isOpen={Boolean(blockToDelete)}
        title="¿Eliminar bloque de contenido?"
        message="Este bloque contiene texto. ¿Estás seguro de que deseas eliminarlo?"
        confirmText="Eliminar bloque"
        cancelText="Cancelar"
        variant="danger"
        onConfirm={handleConfirmDeleteBlock}
        onCancel={() => setBlockToDelete(null)}
      />
    </div>
  );
}
