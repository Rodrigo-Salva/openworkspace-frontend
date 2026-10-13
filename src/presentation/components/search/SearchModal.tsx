'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Search, FileText, ArrowRight, X } from 'lucide-react';
import { useUiStore } from '@/presentation/stores/ui.store';
import { useWorkspaceStore } from '@/presentation/stores/workspace.store';
import { container } from '@/infrastructure/container';
import { SearchResultItem } from '@/domain/repositories/search.repository';

export function SearchModal() {
  const router = useRouter();
  const { isSearchModalOpen, setSearchModalOpen } = useUiStore();
  const { activeWorkspace } = useWorkspaceStore();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Global keydown listener for Cmd+K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchModalOpen(!isSearchModalOpen);
      }
      if (e.key === 'Escape' && isSearchModalOpen) {
        setSearchModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSearchModalOpen, setSearchModalOpen]);

  // Search debounced
  useEffect(() => {
    if (!query.trim() || !activeWorkspace) {
      setResults([]);
      return;
    }

    setIsLoading(true);
    const timeout = setTimeout(async () => {
      try {
        const items = await container.search.search(
          activeWorkspace.workspaceId,
          query.trim(),
        );
        setResults(items);
      } catch {
        setResults([]);
      } finally {
        setIsLoading(false);
      }
    }, 250);

    return () => clearTimeout(timeout);
  }, [query, activeWorkspace]);

  if (!isSearchModalOpen) return null;

  const handleSelectResult = (viewId: string) => {
    if (!activeWorkspace) return;
    setSearchModalOpen(false);
    setQuery('');
    router.push(`/app/${activeWorkspace.workspaceId}/${viewId}`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm"
        onClick={() => setSearchModalOpen(false)}
      />

      {/* Search Dialog */}
      <div className="relative w-full max-w-xl bg-white dark:bg-[#232b38] rounded-2xl shadow-2xl border border-[#1F232918] dark:border-[#384967] overflow-hidden z-10">
        {/* Search Input Bar */}
        <div className="flex items-center px-4 border-b border-[#1F232914] dark:border-[#384967]">
          <Search className="w-5 h-5 text-gray-400 shrink-0 mr-3" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar páginas, notas o fragmentos..."
            className="w-full py-4 text-sm bg-transparent border-none outline-none text-[#333333] dark:text-[#e2e9f2] placeholder:text-[#828282]"
            autoFocus
          />
          <button
            onClick={() => setSearchModalOpen(false)}
            className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-80 overflow-y-auto p-2">
          {isLoading && (
            <div className="p-6 text-center text-xs text-gray-400">
              Buscando en documentos y embeddings vectoriales...
            </div>
          )}

          {!isLoading && query && results.length === 0 && (
            <div className="p-6 text-center text-xs text-gray-400">
              No se encontraron coincidencias para &ldquo;{query}&rdquo;
            </div>
          )}

          {!isLoading && !query && (
            <div className="p-6 text-center text-xs text-gray-400">
              Escribe una palabra clave para buscar en todo el espacio de trabajo.
            </div>
          )}

          {!isLoading &&
            results.map((item) => (
              <div
                key={item.view_id}
                onClick={() => handleSelectResult(item.view_id)}
                className="flex items-center justify-between p-3 rounded-xl hover:bg-[#1F23290D] dark:hover:bg-[#2b394c] cursor-pointer transition-colors group"
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className="p-2 rounded-lg bg-[#e0f8ff] text-[#0092d6] dark:bg-[#005174]/40 dark:text-[#52d1f4] shrink-0">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div className="overflow-hidden">
                    <h4 className="text-xs font-semibold text-[#333333] dark:text-[#e2e9f2] truncate">
                      {item.name}
                    </h4>
                    <p className="text-[11px] text-[#828282] dark:text-[#87a0bf] truncate mt-0.5">
                      {item.snippet}
                    </p>
                  </div>
                </div>

                <ArrowRight className="w-4 h-4 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity shrink-0 ml-2" />
              </div>
            ))}
        </div>

        {/* Footer shortcuts */}
        <div className="px-4 py-2.5 bg-[#F7F8FC] dark:bg-[#1a202c] border-t border-[#1F232914] dark:border-[#384967] text-[11px] text-[#828282] dark:text-[#87a0bf] flex items-center justify-between">
          <span>Navega con el cursor o pulsa Esc para salir</span>
          <span className="font-mono text-[10px] bg-[#1F23290D] dark:bg-[#384967] px-1.5 py-0.5 rounded">
            ESC
          </span>
        </div>
      </div>
    </div>
  );
}
