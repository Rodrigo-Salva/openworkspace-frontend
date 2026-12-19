'use client';

import React, { useState } from 'react';
import Link from 'next/navigation';
import { useRouter, useParams } from 'next/navigation';
import {
  ChevronDown,
  Plus,
  Search,
  Sparkles,
  StickyNote,
  Trash2,
  FolderOpen,
  Star,
  Settings,
  LogOut,
  Layers,
  ChevronLeft,
  Menu,
  Shield,
  Upload,
} from 'lucide-react';
import clsx from 'clsx';
import { useAuthStore } from '@/presentation/stores/auth.store';
import { useWorkspaceStore } from '@/presentation/stores/workspace.store';
import { useViewStore } from '@/presentation/stores/view.store';
import { useUiStore } from '@/presentation/stores/ui.store';
import { ViewLayout } from '@/domain/value-objects/view-layout.vo';
import { container } from '@/infrastructure/container';
import { PageTreeItem } from './PageTreeItem';
import { Avatar } from '../ui/avatar';
import { Modal } from '../ui/modal';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { toast } from 'sonner';

export function Sidebar() {
  const router = useRouter();
  const params = useParams();
  const activeViewId = params?.viewId as string | undefined;

  const { user, signOut } = useAuthStore();
  const { workspaces, activeWorkspace, setActiveWorkspace, createWorkspace } = useWorkspaceStore();
  const { views, favorites, createPage, loadFolderTree } = useViewStore();
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [isImporting, setIsImporting] = useState(false);
  const {
    isSidebarOpen,
    toggleSidebar,
    setSearchModalOpen,
    toggleAiChat,
    toggleQuickNotes,
  } = useUiStore();

  const [isWorkspaceDropdownOpen, setWorkspaceDropdownOpen] = useState(false);
  const [isNewWorkspaceModalOpen, setNewWorkspaceModalOpen] = useState(false);
  const [newWorkspaceName, setNewWorkspaceName] = useState('');
  const [isCreatingWorkspace, setCreatingWorkspace] = useState(false);

  const currentWorkspaceId = activeWorkspace?.workspaceId || (params?.workspaceId as string) || '';

  const handleCreateNewPage = async () => {
    if (!currentWorkspaceId) return;
    try {
      const newPage = await createPage(currentWorkspaceId, 'Página sin título', ViewLayout.Document);
      router.push(`/app/${currentWorkspaceId}/${newPage.viewId}`);
      toast.success('Página creada con éxito');
    } catch {
      toast.error('Error al crear la página');
    }
  };

  const handleCreateWorkspace = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWorkspaceName.trim()) return;

    setCreatingWorkspace(true);
    try {
      const created = await createWorkspace(newWorkspaceName.trim());
      setNewWorkspaceModalOpen(false);
      setNewWorkspaceName('');
      setWorkspaceDropdownOpen(false);
      router.push(`/app/${created.workspaceId}`);
      toast.success('Espacio de trabajo creado');
    } catch {
      toast.error('Error al crear el espacio');
    } finally {
      setCreatingWorkspace(false);
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !currentWorkspaceId) return;

    const isCsv = file.name.toLowerCase().endsWith('.csv');
    const isMarkdown = /\.(md|markdown)$/i.test(file.name);
    if (!isCsv && !isMarkdown) {
      toast.error('Solo se admiten archivos .md, .markdown o .csv');
      return;
    }

    setIsImporting(true);
    try {
      const content = await file.text();
      const result = await container.workspace.importFile(
        currentWorkspaceId,
        file.name,
        isCsv ? 'csv' : 'markdown',
        content,
      );
      await loadFolderTree(currentWorkspaceId);
      toast.success(`"${result.name}" importado correctamente`);
      if (result.layout === 'document') {
        router.push(`/app/${currentWorkspaceId}/${result.viewId}`);
      }
    } catch (err: any) {
      toast.error(err?.message || 'No se pudo importar el archivo');
    } finally {
      setIsImporting(false);
    }
  };

  const handleSelectWorkspace = (ws: any) => {
    setActiveWorkspace(ws);
    setWorkspaceDropdownOpen(false);
    router.push(`/app/${ws.workspaceId}`);
  };

  if (!isSidebarOpen) {
    return (
      <button
        onClick={toggleSidebar}
        className="fixed top-3 left-3 z-30 p-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm text-gray-600 hover:text-gray-900"
        title="Abrir barra lateral"
      >
        <Menu className="w-5 h-5" />
      </button>
    );
  }

  return (
    <>
      <aside className="w-64 h-screen bg-[#F7F8FC] dark:bg-[#232b38] border-r border-[#1F232918] dark:border-[#384967] flex flex-col shrink-0 select-none z-20">
        {/* Workspace Switcher Header */}
        <div className="p-3 border-b border-[#1F232914] dark:border-[#384967] relative">
          <div
            onClick={() => setWorkspaceDropdownOpen(!isWorkspaceDropdownOpen)}
            className="flex items-center justify-between p-2 rounded-lg hover:bg-[#1F23290D] dark:hover:bg-[#2b394c] cursor-pointer transition-colors"
          >
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="w-7 h-7 rounded-lg bg-[#00bcf0] text-white flex items-center justify-center font-bold text-xs shadow-sm overflow-hidden shrink-0">
                <img src="/openworkspace.svg" alt="OpenWorkspace" className="w-5 h-5 object-contain" />
              </div>
              <div className="overflow-hidden">
                <h2 className="text-xs font-bold text-[#333333] dark:text-[#e2e9f2] truncate">
                  {activeWorkspace?.workspaceName || 'Mi Espacio'}
                </h2>
                <p className="text-[10px] text-[#828282] dark:text-[#87a0bf] truncate">
                  {user?.email || 'OpenWorkspace Cloud'}
                </p>
              </div>
            </div>
            <ChevronDown className="w-4 h-4 text-[#828282] shrink-0" />
          </div>

          {/* Workspace Dropdown */}
          {isWorkspaceDropdownOpen && (
            <div className="absolute top-full left-3 right-3 mt-1 bg-white dark:bg-[#1a202c] rounded-xl shadow-xl border border-[#1F232918] dark:border-[#384967] py-1.5 z-40">
              <div className="px-3 py-1.5 text-[10px] font-semibold text-[#828282] uppercase tracking-wider">
                Mis Espacios de Trabajo
              </div>
              <div className="max-h-48 overflow-y-auto space-y-0.5 px-1">
                {workspaces.map((ws) => (
                  <div
                    key={ws.workspaceId}
                    onClick={() => handleSelectWorkspace(ws)}
                    className={clsx(
                      'px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer flex items-center justify-between transition-colors',
                      ws.workspaceId === currentWorkspaceId
                        ? 'bg-[#e0f8ff] text-[#0092d6] dark:bg-[#3c4557] dark:text-[#52d1f4]'
                        : 'text-[#333333] dark:text-[#e2e9f2] hover:bg-[#1F23290D] dark:hover:bg-[#2b394c]',
                    )}
                  >
                    <span className="truncate">{ws.workspaceName}</span>
                    {ws.workspaceId === currentWorkspaceId && (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#00bcf0]" />
                    )}
                  </div>
                ))}
              </div>
              <div className="border-t border-[#1F232914] dark:border-[#384967] mt-1 pt-1 px-1">
                <button
                  onClick={() => {
                    setWorkspaceDropdownOpen(false);
                    setNewWorkspaceModalOpen(true);
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs text-[#0092d6] dark:text-[#52d1f4] hover:bg-[#e0f8ff]/50 dark:hover:bg-[#2b394c] rounded-lg transition-colors font-medium"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Crear nuevo espacio</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Action Tools Section */}
        <div className="p-2 space-y-0.5 border-b border-[#1F232914] dark:border-[#384967]">
          <button
            onClick={() => setSearchModalOpen(true)}
            className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#59647a] dark:text-[#87a0bf] hover:bg-[#1F23290D] dark:hover:bg-[#2b394c] transition-colors"
          >
            <div className="flex items-center gap-2">
              <Search className="w-3.5 h-3.5 text-[#828282]" />
              <span>Buscar documentos</span>
            </div>
            <kbd className="text-[10px] bg-[#1F23290D] dark:bg-[#384967] text-[#828282] dark:text-[#87a0bf] px-1.5 py-0.5 rounded font-mono">
              ⌘K
            </kbd>
          </button>

          <button
            onClick={toggleAiChat}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#0092d6] dark:text-[#52d1f4] hover:bg-[#e0f8ff]/60 dark:hover:bg-[#2b394c] transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#00bcf0]" />
            <span>Asistente con IA</span>
          </button>

          <button
            onClick={toggleQuickNotes}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium text-amber-600 dark:text-amber-400 hover:bg-amber-50/70 dark:hover:bg-amber-900/20 transition-colors"
          >
            <StickyNote className="w-3.5 h-3.5" />
            <span>Notas Rápidas</span>
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isImporting}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#59647a] dark:text-[#87a0bf] hover:bg-[#1F23290D] dark:hover:bg-[#2b394c] transition-colors disabled:opacity-50"
          >
            <Upload className="w-3.5 h-3.5 text-[#828282]" />
            <span>{isImporting ? 'Importando...' : 'Importar Markdown / CSV'}</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".md,.markdown,.csv"
            className="hidden"
            onChange={handleImportFile}
          />
        </div>

        {/* Tree & Pages Section */}
        <div className="flex-1 overflow-y-auto px-2 py-3 space-y-4">
          {/* Favorites (if any) */}
          {favorites.length > 0 && (
            <div>
              <div className="flex items-center justify-between px-2.5 py-1 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                <span>Favoritos</span>
                <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
              </div>
              <div className="space-y-0.5 mt-0.5">
                {favorites.map((fav) => (
                  <PageTreeItem
                    key={`fav-${fav.viewId}`}
                    view={fav}
                    workspaceId={currentWorkspaceId}
                    activeViewId={activeViewId}
                  />
                ))}
              </div>
            </div>
          )}

          {/* All Workspace Pages */}
          <div>
            <div className="flex items-center justify-between px-2.5 py-1 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
              <span>Páginas</span>
              <button
                onClick={handleCreateNewPage}
                title="Nueva página raíz"
                className="p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-800 text-gray-500 hover:text-gray-900 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-0.5 mt-1">
              {views.length === 0 ? (
                <div className="px-3 py-4 text-center">
                  <FolderOpen className="w-6 h-6 text-gray-300 mx-auto mb-1" />
                  <p className="text-xs text-gray-400">Sin páginas aún</p>
                  <Button
                    onClick={handleCreateNewPage}
                    variant="ghost"
                    size="sm"
                    className="mt-2 text-xs text-brand-600"
                  >
                    + Crear primera página
                  </Button>
                </div>
              ) : (
                views.map((v) => (
                  <PageTreeItem
                    key={v.viewId}
                    view={v}
                    workspaceId={currentWorkspaceId}
                    activeViewId={activeViewId}
                  />
                ))
              )}
            </div>
          </div>
        </div>

        {/* Trash & Admin Links */}
        <div className="p-2 border-t border-[#1F232914] dark:border-[#384967] space-y-0.5">
          <button
            onClick={() => router.push(`/app/${currentWorkspaceId}/trash`)}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#59647a] dark:text-[#87a0bf] hover:bg-[#1F23290D] dark:hover:bg-[#2b394c] transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5 text-[#828282]" />
            <span>Papelera</span>
          </button>
          <button
            onClick={() => router.push('/admin')}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#0092d6] dark:text-[#52d1f4] hover:bg-[#e0f8ff]/50 dark:hover:bg-[#2b394c] transition-colors"
          >
            <Shield className="w-3.5 h-3.5 text-[#00bcf0]" />
            <span>Consola Admin</span>
          </button>
        </div>

        {/* User Profile & Logout Bottom Bar */}
        <div className="p-3 border-t border-[#1F232914] dark:border-[#384967] flex items-center justify-between bg-[#F7F8FC] dark:bg-[#232b38]">
          <div className="flex items-center gap-2 overflow-hidden">
            <Avatar name={user?.name || user?.email || 'U'} size="sm" />
            <div className="overflow-hidden">
              <p className="text-xs font-semibold text-[#333333] dark:text-[#e2e9f2] truncate">
                {user?.name || 'Usuario'}
              </p>
              <p className="text-[10px] text-[#828282] dark:text-[#87a0bf] truncate">{user?.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={toggleSidebar}
              title="Ocultar barra lateral"
              className="p-1.5 rounded-lg hover:bg-[#1F23290D] dark:hover:bg-[#2b394c] text-[#828282] hover:text-[#333333] dark:hover:text-[#e2e9f2] transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={signOut}
              title="Cerrar sesión"
              className="p-1.5 rounded-lg hover:bg-[#fb006d]/10 text-[#828282] hover:text-[#fb006d] transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Modal: Crear Workspace */}
      <Modal
        isOpen={isNewWorkspaceModalOpen}
        onClose={() => setNewWorkspaceModalOpen(false)}
        title="Crear nuevo espacio de trabajo"
        description="Organiza tus proyectos, páginas y bases de datos en un espacio separado."
      >
        <form onSubmit={handleCreateWorkspace} className="space-y-4">
          <Input
            label="Nombre del espacio"
            placeholder="Ej: Marketing, Producto, Personal..."
            value={newWorkspaceName}
            onChange={(e) => setNewWorkspaceName(e.target.value)}
            required
            autoFocus
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setNewWorkspaceModalOpen(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" isLoading={isCreatingWorkspace}>
              Crear Espacio
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
