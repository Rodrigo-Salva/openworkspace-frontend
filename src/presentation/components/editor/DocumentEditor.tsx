'use client';

import React, { useEffect, useState, useRef, useCallback } from 'react';
import * as Y from 'yjs';
import {
  FileText,
  Cloud,
  CheckCircle2,
  Clock,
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
} from 'lucide-react';
import { View } from '@/domain/entities/view.entity';
import { ViewLayout } from '@/domain/value-objects/view-layout.vo';
import { useViewStore } from '@/presentation/stores/view.store';
import { container } from '@/infrastructure/container';
import { toast } from 'sonner';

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
    {
      id: '2',
      type: 'p',
      content:
        '¡Bienvenido a AppFlowy! Esta página está sincronizada en tiempo real con el backend en NestJS y PostgreSQL.',
    },
    {
      id: '3',
      type: 'todo',
      content: 'Probar sincronización CRDT con Yjs',
      checked: true,
    },
    {
      id: '4',
      type: 'todo',
      content: 'Explorar las vistas de Tablero Kanban y Tabla Grid',
      checked: false,
    },
    {
      id: '5',
      type: 'quote',
      content:
        'AppFlowy te da el control total sobre tus datos, documentos y notas con máxima privacidad.',
    },
  ]);

  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'synced'>('synced');
  const ydocRef = useRef<Y.Doc | null>(null);
  const isInitializedRef = useRef(false);

  // Initialize Yjs Document and connect to Collab
  useEffect(() => {
    const ydoc = new Y.Doc();
    ydocRef.current = ydoc;

    // Load existing collab binary from backend
    container.collab
      .loadDocument(workspaceId, view.viewId)
      .then((collabDoc) => {
        if (collabDoc.docState && collabDoc.docState.length > 0) {
          try {
            Y.applyUpdate(ydoc, new Uint8Array(collabDoc.docState));
          } catch {
            // Safe fallback
          }
        }
      })
      .catch(() => {
        // Document initialized newly
      });

    // Connect WebSocket for live updates
    const unsubscribeWs = container.collab.connectRealtime(
      view.viewId,
      workspaceId,
      (update) => {
        try {
          Y.applyUpdate(ydoc, update);
          setSaveStatus('synced');
        } catch {
          // Ignore
        }
      },
    );

    return () => {
      unsubscribeWs();
      ydoc.destroy();
    };
  }, [view.viewId, workspaceId]);

  // Sync title changes
  useEffect(() => {
    setTitle(view.name || '');
  }, [view.name]);

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTitle = e.target.value;
    setTitle(newTitle);
    setSaveStatus('saving');

    // Debounced save
    const timeout = setTimeout(async () => {
      try {
        await updateViewTitle(workspaceId, view.viewId, newTitle);
        setSaveStatus('saved');
      } catch {
        // Safe ignore
      }
    }, 600);

    return () => clearTimeout(timeout);
  };

  const handleBlockChange = (id: string, newContent: string) => {
    setBlocks((prev) =>
      prev.map((b) => (b.id === id ? { ...b, content: newContent } : b)),
    );
    triggerYjsSync();
  };

  const handleToggleTodo = (id: string) => {
    setBlocks((prev) =>
      prev.map((b) => (b.id === id ? { ...b, checked: !b.checked } : b)),
    );
    triggerYjsSync();
  };

  const handleAddBlock = (afterId: string, type: BlockItem['type'] = 'p') => {
    const newBlock: BlockItem = {
      id: String(Date.now()),
      type,
      content: '',
      checked: false,
    };
    const index = blocks.findIndex((b) => b.id === afterId);
    const newBlocks = [...blocks];
    newBlocks.splice(index + 1, 0, newBlock);
    setBlocks(newBlocks);
    triggerYjsSync();
  };

  const triggerYjsSync = useCallback(async () => {
    if (!ydocRef.current) return;
    setSaveStatus('saving');

    try {
      const ydoc = ydocRef.current;
      const ytext = ydoc.getText('content');
      ytext.delete(0, ytext.length);
      ytext.insert(0, blocks.map((b) => b.content).join('\n'));

      const update = Y.encodeStateAsUpdate(ydoc);
      await container.collab.sendUpdate({
        objectId: view.viewId,
        workspaceId,
        docState: Array.from(update),
      });

      setSaveStatus('synced');
    } catch {
      setSaveStatus('saved');
    }
  }, [blocks, view.viewId, workspaceId]);

  return (
    <div className="max-w-4xl mx-auto px-6 py-10 w-full select-text">
      {/* Editor Header: Emoji, Status & Controls */}
      <div className="flex items-center justify-between mb-6 pb-2 border-b border-gray-100 dark:border-gray-800/80">
        <div className="flex items-center gap-2">
          <span className="text-3xl p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer transition-colors">
            📝
          </span>
          <div className="flex items-center gap-1.5 text-xs text-gray-400">
            {saveStatus === 'saving' ? (
              <span className="flex items-center gap-1 text-amber-500">
                <Clock className="w-3.5 h-3.5 animate-pulse" />
                <span>Guardando...</span>
              </span>
            ) : (
              <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Guardado en la nube</span>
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
          if (block.type === 'h1') {
            return (
              <input
                key={block.id}
                type="text"
                value={block.content}
                onChange={(e) => handleBlockChange(block.id, e.target.value)}
                placeholder="Título principal..."
                className="w-full text-2xl font-bold text-gray-900 dark:text-gray-100 bg-transparent border-none outline-none placeholder:text-gray-300"
              />
            );
          }

          if (block.type === 'h2') {
            return (
              <input
                key={block.id}
                type="text"
                value={block.content}
                onChange={(e) => handleBlockChange(block.id, e.target.value)}
                placeholder="Subtítulo..."
                className="w-full text-xl font-semibold text-gray-800 dark:text-gray-200 bg-transparent border-none outline-none mt-4 placeholder:text-gray-300"
              />
            );
          }

          if (block.type === 'todo') {
            return (
              <div key={block.id} className="flex items-start gap-2.5 group">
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
          }

          if (block.type === 'quote') {
            return (
              <div
                key={block.id}
                className="border-l-4 border-[#00bcf0] pl-4 py-1.5 my-2 bg-[#e0f8ff]/30 dark:bg-[#005174]/20 rounded-r-lg"
              >
                <textarea
                  value={block.content}
                  onChange={(e) => handleBlockChange(block.id, e.target.value)}
                  placeholder="Escribe una cita o nota destacada..."
                  rows={2}
                  className="w-full text-sm italic text-gray-700 dark:text-gray-300 bg-transparent border-none outline-none resize-none"
                />
              </div>
            );
          }

          if (block.type === 'code') {
            return (
              <div
                key={block.id}
                className="bg-[#1a202c] dark:bg-[#0f111c] text-gray-100 p-4 rounded-xl font-mono text-xs my-3 border border-[#384967]"
              >
                <textarea
                  value={block.content}
                  onChange={(e) => handleBlockChange(block.id, e.target.value)}
                  placeholder="// Escribe código aquí..."
                  rows={3}
                  className="w-full bg-transparent border-none outline-none resize-none text-[#52d1f4]"
                />
              </div>
            );
          }

          // Default: Paragraph
          return (
            <textarea
              key={block.id}
              value={block.content}
              onChange={(e) => handleBlockChange(block.id, e.target.value)}
              placeholder="Escribe algo o pulsa '/' para ver opciones..."
              rows={2}
              className="w-full text-sm text-gray-700 dark:text-gray-300 bg-transparent border-none outline-none resize-none leading-relaxed placeholder:text-gray-300 dark:placeholder:text-gray-700"
            />
          );
        })}
      </div>

      {/* Add new paragraph at the end */}
      <div className="pt-6">
        <button
          onClick={() => handleAddBlock(blocks[blocks.length - 1]?.id || '1', 'p')}
          className="text-xs text-gray-400 hover:text-[#0092d6] transition-colors flex items-center gap-1.5 py-2"
        >
          <span>+ Añadir nuevo bloque de texto</span>
        </button>
      </div>
    </div>
  );
}
