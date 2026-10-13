'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/presentation/stores/auth.store';
import { useWorkspaceStore } from '@/presentation/stores/workspace.store';
import { useViewStore } from '@/presentation/stores/view.store';
import { Sidebar } from '@/presentation/components/sidebar/Sidebar';
import { Header } from '@/presentation/components/header/Header';
import { SearchModal } from '@/presentation/components/search/SearchModal';
import { AiChatPanel } from '@/presentation/components/chat-ai/AiChatPanel';
import { QuickNotesModal } from '@/presentation/components/quick-notes/QuickNotesModal';
import { Spinner } from '@/presentation/components/ui/avatar';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { isAuthenticated, isLoading, initialize } = useAuthStore();
  const { loadWorkspaces, activeWorkspace } = useWorkspaceStore();
  const { loadFolderTree } = useViewStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace('/login');
    }
  }, [isLoading, isAuthenticated, router]);

  useEffect(() => {
    if (isAuthenticated) {
      loadWorkspaces();
    }
  }, [isAuthenticated, loadWorkspaces]);

  useEffect(() => {
    if (activeWorkspace) {
      loadFolderTree(activeWorkspace.workspaceId);
    }
  }, [activeWorkspace, loadFolderTree]);

  if (isLoading || !isAuthenticated) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-[#F7F8FC] dark:bg-[#1a202c]">
        <Spinner className="w-8 h-8 text-[#00bcf0]" />
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full bg-[var(--bg-body,#ffffff)] dark:bg-[#1a202c] overflow-hidden">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen min-w-0 overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto bg-[var(--bg-body,#ffffff)] dark:bg-[#1a202c]">
          {children}
        </main>
      </div>

      {/* Slide-over AI Chat Panel */}
      <AiChatPanel />

      {/* Modals */}
      <SearchModal />
      <QuickNotesModal />
    </div>
  );
}
