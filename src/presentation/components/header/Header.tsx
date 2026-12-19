'use client';

import React, { useState } from 'react';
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
import { InviteModal } from '../workspace/InviteModal';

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
  const [isInviteOpen, setIsInviteOpen] = useState(false);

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

        {/* Share / Invite */}
        {activeWorkspace && (
          <button
            onClick={() => setIsInviteOpen(true)}
            className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-900 dark:hover:text-gray-200 bg-gray-100 dark:bg-gray-800 px-2.5 py-1.5 rounded-lg transition-colors"
            title="Compartir / invitar colaboradores"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Compartir</span>
          </button>
        )}

        {/* AI Assistant */}
        <Button
          onClick={toggleAiChat}
          size="sm"
          variant="outline"
          className="text-xs text-[#0092d6] border-[#00bcf0]/30 hover:bg-[#e0f8ff]/50 gap-1.5"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#00bcf0]" />
          <span className="hidden sm:inline">Chat IA</span>
        </Button>

        {/* Theme Toggle */}
        <button
          onClick={() => {
            const isDark = document.documentElement.classList.toggle('dark');
            if (isDark) {
              document.documentElement.setAttribute('data-dark-mode', 'true');
              localStorage.setItem('theme', 'dark');
            } else {
              document.documentElement.removeAttribute('data-dark-mode');
              localStorage.setItem('theme', 'light');
            }
          }}
          className="p-1.5 rounded-lg text-[#828282] hover:text-[#333333] dark:hover:text-[#e2e9f2] hover:bg-[#1F23290D] dark:hover:bg-[#2b394c] transition-colors"
          title="Cambiar tema claro/oscuro"
        >
          <svg className="w-4 h-4 dark:hidden" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
          </svg>
          <svg className="w-4 h-4 hidden dark:block" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 9H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
        </button>
      </div>

      {activeWorkspace && (
        <InviteModal
          isOpen={isInviteOpen}
          onClose={() => setIsInviteOpen(false)}
          workspaceId={activeWorkspace.workspaceId}
          workspaceName={activeWorkspace.workspaceName}
        />
      )}
    </header>
  );
}
