'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import {
  Menu,
  Search,
  Sparkles,
  StickyNote,
  ChevronRight,
  Share2,
  MoreHorizontal,
  Cloud,
  CheckCircle2,
  FileText,
} from 'lucide-react';
import { useWorkspaceStore } from '@/presentation/stores/workspace.store';
import { useViewStore } from '@/presentation/stores/view.store';
import { useUiStore } from '@/presentation/stores/ui.store';
import { Button } from '../ui/button';

export function Header() {
  const router = useRouter();
  const { activeWorkspace } = useWorkspaceStore();
  const { activeView } = useViewStore();
  const {
    isSidebarOpen,
    toggleSidebar,
    setSearchModalOpen,
    toggleAiChat,
    toggleQuickNotes,
  } = useUiStore();

  return (
    <header className="h-12 border-b border-gray-200/80 dark:border-gray-800 bg-white/70 dark:bg-gray-900/70 backdrop-blur-md px-4 flex items-center justify-between z-10 shrink-0 select-none">
      {/* Left: Sidebar trigger & Breadcrumbs */}
      <div className="flex items-center gap-2 overflow-hidden">
        {!isSidebarOpen && (
          <button
            onClick={toggleSidebar}
            className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 hover:text-gray-900 transition-colors"
            title="Abrir barra lateral"
          >
            <Menu className="w-4 h-4" />
          </button>
        )}

        <div className="flex items-center gap-1.5 text-xs text-gray-500 overflow-hidden">
          <span className="font-medium text-gray-700 dark:text-gray-300 truncate">
            {activeWorkspace?.workspaceName || 'Espacio'}
          </span>

          {activeView && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-gray-400 shrink-0" />
              <div className="flex items-center gap-1 text-gray-900 dark:text-gray-100 font-semibold truncate">
                <FileText className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                <span className="truncate">{activeView.name || 'Sin título'}</span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2">
        {/* Sync status */}
        <div className="hidden sm:flex items-center gap-1 text-[11px] text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 px-2 py-0.5 rounded-full font-medium">
          <CheckCircle2 className="w-3 h-3" />
          <span>Sincronizado</span>
        </div>

        {/* Global Search trigger */}
        <button
          onClick={() => setSearchModalOpen(true)}
          className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-900 dark:hover:text-gray-200 bg-gray-100 dark:bg-gray-800 px-2.5 py-1.5 rounded-lg transition-colors"
        >
          <Search className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Buscar</span>
          <kbd className="hidden sm:inline text-[9px] bg-gray-200 dark:bg-gray-700 px-1 py-0.5 rounded font-mono">
            ⌘K
          </kbd>
        </button>

        {/* Quick Notes */}
        <button
          onClick={toggleQuickNotes}
          className="p-1.5 rounded-lg text-gray-500 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/20 transition-colors"
          title="Notas Rápidas"
        >
          <StickyNote className="w-4 h-4" />
        </button>

        {/* AI Assistant */}
        <Button
          onClick={toggleAiChat}
          size="sm"
          variant="outline"
          className="text-xs text-brand-600 border-brand-200 dark:border-brand-800 hover:bg-brand-50 gap-1.5"
        >
          <Sparkles className="w-3.5 h-3.5 text-brand-500" />
          <span className="hidden sm:inline">Chat IA</span>
        </Button>
      </div>
    </header>
  );
}
