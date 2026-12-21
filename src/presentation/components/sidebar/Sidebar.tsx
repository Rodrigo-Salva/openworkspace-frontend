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
  FileText,
  Table2,
  KanbanSquare,
  ListChecks,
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
  const [isNewPageTypeModalOpen, setNewPageTypeModalOpen] = useState(false);

  const currentWorkspaceId = activeWorkspace?.workspaceId || (params?.workspaceId as string) || '';

  const PAGE_TYPE_OPTIONS = [
    {
      layout: ViewLayout.Document,
      name: 'Página sin título',
      label: 'Documento',
      description: 'Notas, actas de reuniones y texto libre.',
      icon: FileText,
    },
    {
      layout: ViewLayout.Grid,
      name: 'Tabla sin título',
      label: 'Tabla',
      description: 'Filas y columnas, como una hoja de cálculo.',
      icon: Table2,
    },
    {
      layout: ViewLayout.Board,
      name: 'Tablero sin título',
      label: 'Tablero Kanban',
      description: 'Tarjetas organizadas en columnas de estado.',
      icon: KanbanSquare,
    },
  ];

  const handleCreatePageOfType = async (layout: ViewLayout, name: string) => {
    if (!currentWorkspaceId) return;
    setNewPageTypeModalOpen(false);
    try {
      const newPage = await createPage(currentWorkspaceId, name, layout);
      router.push(`/app/${currentWorkspaceId}/${newPage.viewId}`);
      toast.success('Página creada con éxito');
    } catch {
      toast.error('Error al crear la página');
    }
  };

  const handleCreateNewPage = () => setNewPageTypeModalOpen(true);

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
    const isExcel = /\.(xlsx|xls)$/i.test(file.name);
    if (!isCsv && !isMarkdown && !isExcel) {
      toast.error('Solo se admiten archivos .md, .markdown, .csv, .xlsx o .xls');
      return;
    }

    setIsImporting(true);
    try {
      let content: string;
      if (isExcel) {
        const XLSX = await import('xlsx');
        const buffer = await file.arrayBuffer();
        const workbook = XLSX.read(buffer, { type: 'array' });
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        content = XLSX.utils.sheet_to_csv(firstSheet);
      } else {
        content = await file.text();
      }

      const result = await container.workspace.importFile(
        currentWorkspaceId,
        file.name,
        isMarkdown ? 'markdown' : 'csv',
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
      <aside className="w-64 h-screen bg-[#F7F8FC] dark:bg-[#202020] border-r border-[#1F232918] dark:border-[#373737] flex flex-col shrink-0 select-none z-20">
        {/* Workspace Switcher Header */}
        <div className="p-3 border-b border-[#1F232914] dark:border-[#373737] relative">
          <div
            onClick={() => setWorkspaceDropdownOpen(!isWorkspaceDropdownOpen)}
            className="flex items-center justify-between p-2 rounded-lg hover:bg-[#1F23290D] dark:hover:bg-[#2f2f2f] cursor-pointer transition-colors"
          >
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="w-7 h-7 rounded-lg bg-[#144ac7] text-white flex items-center justify-center font-bold text-xs shadow-sm overflow-hidden shrink-0">
                <img src="/worksabero-icon.png" alt="WorkSabero" className="w-5 h-5 object-contain" />
              </div>
              <div className="overflow-hidden">
                <h2 className="text-xs font-bold text-[#333333] dark:text-[#e9e9e7] truncate">
                  {activeWorkspace?.workspaceName || 'Mi Espacio'}
                </h2>
                <p className="text-[10px] text-[#828282] dark:text-[#9b9b9b] truncate">
                  {user?.email || 'WorkSabero Cloud'}
                </p>
              </div>
            </div>
            <ChevronDown className="w-4 h-4 text-[#828282] shrink-0" />
          </div>

          {/* Workspace Dropdown */}
          {isWorkspaceDropdownOpen && (
            <div className="absolute top-full left-3 right-3 mt-1 bg-white dark:bg-[#191919] rounded-xl shadow-xl border border-[#1F232918] dark:border-[#373737] py-1.5 z-40">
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
                        ? 'bg-[#e0e7f8] text-[#113fa9] dark:bg-[#373737] dark:text-[#5179d6]'
                        : 'text-[#333333] dark:text-[#e9e9e7] hover:bg-[#1F23290D] dark:hover:bg-[#2f2f2f]',
                    )}
                  >
                    <span className="truncate">{ws.workspaceName}</span>
                    {ws.workspaceId === currentWorkspaceId && (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#144ac7]" />
                    )}
                  </div>
                ))}
              </div>
              <div className="border-t border-[#1F232914] dark:border-[#373737] mt-1 pt-1 px-1">
                <button
                  onClick={() => {
                    setWorkspaceDropdownOpen(false);
                    setNewWorkspaceModalOpen(true);
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs text-[#113fa9] dark:text-[#5179d6] hover:bg-[#e0e7f8]/50 dark:hover:bg-[#2f2f2f] rounded-lg transition-colors font-medium"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Crear nuevo espacio</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Action Tools Section */}
        <div className="p-2 space-y-0.5 border-b border-[#1F232914] dark:border-[#373737]">
          <button
            onClick={() => setSearchModalOpen(true)}
            className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#4d4d4d] dark:text-[#9b9b9b] hover:bg-[#1F23290D] dark:hover:bg-[#2f2f2f] transition-colors"
          >
            <div className="flex items-center gap-2">
              <Search className="w-3.5 h-3.5 text-[#828282]" />
              <span>Buscar documentos</span>
            </div>
            <kbd className="text-[10px] bg-[#1F23290D] dark:bg-[#373737] text-[#828282] dark:text-[#9b9b9b] px-1.5 py-0.5 rounded font-mono">
              ⌘K
            </kbd>
          </button>

          <button
            onClick={toggleAiChat}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#113fa9] dark:text-[#5179d6] hover:bg-[#e0e7f8]/60 dark:hover:bg-[#2f2f2f] transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#144ac7]" />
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
            onClick={() => router.push('/my-tasks')}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#4d4d4d] dark:text-[#9b9b9b] hover:bg-[#1F23290D] dark:hover:bg-[#2f2f2f] transition-colors"
          >
            <ListChecks className="w-3.5 h-3.5 text-[#828282]" />
            <span>Mis Tareas</span>
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isImporting}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#4d4d4d] dark:text-[#9b9b9b] hover:bg-[#1F23290D] dark:hover:bg-[#2f2f2f] transition-colors disabled:opacity-50"
          >
            <Upload className="w-3.5 h-3.5 text-[#828282]" />
            <span>{isImporting ? 'Importando...' : 'Importar Markdown / Excel / CSV'}</span>
          </button>
          <a
            href="/plantilla-importar.xlsx"
            download
            className="w-full flex items-center gap-2 px-2.5 py-1 pl-[26px] rounded-lg text-[11px] text-[#144ac7] dark:text-[#5179d6] hover:underline transition-colors"
          >
            Descargar plantilla de ejemplo
          </a>
          <input
            ref={fileInputRef}
            type="file"
            accept=".md,.markdown,.csv,.xlsx,.xls"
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
        <div className="p-2 border-t border-[#1F232914] dark:border-[#373737] space-y-0.5">
          <button
            onClick={() => router.push(`/app/${currentWorkspaceId}/trash`)}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#4d4d4d] dark:text-[#9b9b9b] hover:bg-[#1F23290D] dark:hover:bg-[#2f2f2f] transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5 text-[#828282]" />
            <span>Papelera</span>
          </button>
          {user?.isAdmin && (
            <button
              onClick={() => router.push('/admin')}
              className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#113fa9] dark:text-[#5179d6] hover:bg-[#e0e7f8]/50 dark:hover:bg-[#2f2f2f] transition-colors"
            >
              <Shield className="w-3.5 h-3.5 text-[#144ac7]" />
              <span>Consola Admin</span>
            </button>
          )}
        </div>

        {/* User Profile & Logout Bottom Bar */}
        <div className="p-3 border-t border-[#1F232914] dark:border-[#373737] flex items-center justify-between bg-[#F7F8FC] dark:bg-[#202020]">
          <div className="flex items-center gap-2 overflow-hidden">
            <Avatar name={user?.name || user?.email || 'U'} size="sm" />
            <div className="overflow-hidden">
              <p className="text-xs font-semibold text-[#333333] dark:text-[#e9e9e7] truncate">
                {user?.name || 'Usuario'}
              </p>
              <p className="text-[10px] text-[#828282] dark:text-[#9b9b9b] truncate">{user?.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={toggleSidebar}
              title="Ocultar barra lateral"
              className="p-1.5 rounded-lg hover:bg-[#1F23290D] dark:hover:bg-[#2f2f2f] text-[#828282] hover:text-[#333333] dark:hover:text-[#e9e9e7] transition-colors"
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

      {/* Modal: Elegir tipo de página nueva */}
      <Modal
        isOpen={isNewPageTypeModalOpen}
        onClose={() => setNewPageTypeModalOpen(false)}
        title="Nueva página"
        description="Elige qué tipo de página quieres crear."
      >
        <div className="space-y-2">
          {PAGE_TYPE_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            return (
              <button
                key={opt.label}
                onClick={() => handleCreatePageOfType(opt.layout, opt.name)}
                className="w-full flex items-start gap-3 p-3 rounded-lg border border-[#1F232914] dark:border-[#373737] hover:border-[#144ac7] hover:bg-[#e0e7f8]/40 dark:hover:bg-[#0a2667]/20 transition-colors text-left"
              >
                <div className="p-2 rounded-lg bg-[#e0e7f8] text-[#113fa9] dark:bg-[#0a2667]/40 dark:text-[#5179d6] shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{opt.label}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{opt.description}</p>
                </div>
              </button>
            );
          })}
        </div>
      </Modal>
    </>
  );
}
