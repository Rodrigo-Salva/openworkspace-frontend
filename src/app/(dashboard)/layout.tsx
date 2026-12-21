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
  const { workspaces, loadWorkspaces, activeWorkspace } = useWorkspaceStore();
  const { loadFolderTree } = useViewStore();
  const [workspacesChecked, setWorkspacesChecked] = React.useState(false);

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
      loadWorkspaces().finally(() => setWorkspacesChecked(true));
    }
  }, [isAuthenticated, loadWorkspaces]);

  // Un usuario "Invitado" (roleId 4) en todos sus workspaces no tiene acceso a la
  // navegación normal: solo puede ver y marcar sus tareas asignadas.
  const isPureGuest =
    workspacesChecked && workspaces.length > 0 && workspaces.every((w) => w.roleId === 4);

  useEffect(() => {
    if (isPureGuest) {
      router.replace('/my-tasks');
    }
  }, [isPureGuest, router]);

  useEffect(() => {
    if (activeWorkspace) {
      loadFolderTree(activeWorkspace.workspaceId);
    }
  }, [activeWorkspace, loadFolderTree]);

  if (isLoading || !isAuthenticated || !workspacesChecked || isPureGuest) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-[#F7F8FC] dark:bg-[#191919]">
        <Spinner className="w-8 h-8 text-[#144ac7]" />
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full bg-[var(--bg-body,#ffffff)] dark:bg-[#191919] overflow-hidden">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen min-w-0 overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto bg-[var(--bg-body,#ffffff)] dark:bg-[#191919]">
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
