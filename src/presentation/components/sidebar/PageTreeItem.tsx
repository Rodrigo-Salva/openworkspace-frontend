'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ChevronDown,
  ChevronRight,
  FileText,
  Folder,
  LayoutGrid,
  Kanban,
  Calendar,
  Plus,
  Star,
  Trash2,
} from 'lucide-react';
import clsx from 'clsx';
import { View } from '@/domain/entities/view.entity';
import { ViewLayout } from '@/domain/value-objects/view-layout.vo';
import { useViewStore } from '@/presentation/stores/view.store';
import { toast } from 'sonner';
import { ConfirmDialog } from '@/presentation/components/ui/confirm-dialog';

interface PageTreeItemProps {
  view: View;
  workspaceId: string;
  activeViewId?: string;
  depth?: number;
}

export function PageTreeItem({
  view,
  workspaceId,
  activeViewId,
  depth = 0,
}: PageTreeItemProps) {
  const router = useRouter();
  const [isExpanded, setIsExpanded] = useState(true);
  const { toggleFavorite, moveToTrash, createPage } = useViewStore();

  const isActive = activeViewId === view.viewId;
  const hasChildren = Boolean(view.children && view.children.length > 0);

  const getLayoutIcon = () => {
    switch (view.layout) {
      case ViewLayout.Grid:
        return <LayoutGrid className="w-4 h-4 text-emerald-500" />;
      case ViewLayout.Board:
        return <Kanban className="w-4 h-4 text-blue-500" />;
      case ViewLayout.Calendar:
        return <Calendar className="w-4 h-4 text-purple-500" />;
      case ViewLayout.Document:
      default:
        return hasChildren ? (
          <Folder className="w-4 h-4 text-amber-500" />
        ) : (
          <FileText className="w-4 h-4 text-gray-500" />
        );
    }
  };

  const handleSelect = (e: React.MouseEvent) => {
    e.stopPropagation();
    router.push(`/app/${workspaceId}/${view.viewId}`);
  };

  const handleCreateSubpage = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const created = await createPage(workspaceId, 'Subpágina sin título', ViewLayout.Document, view.viewId);
      setIsExpanded(true);
      router.push(`/app/${workspaceId}/${created.viewId}`);
      toast.success('Subpágina creada');
    } catch {
      toast.error('Error al crear subpágina');
    }
  };

  const handleToggleFavorite = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await toggleFavorite(workspaceId, view.viewId);
      toast.success(view.isFavorite ? 'Eliminado de favoritos' : 'Añadido a favoritos');
    } catch {
      toast.error('Error al actualizar favoritos');
    }
  };

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleRequestMoveToTrash = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowDeleteConfirm(true);
  };

  const handleConfirmMoveToTrash = async () => {
    try {
      await moveToTrash(workspaceId, view.viewId);
      toast.success('Página movida a la papelera');
      if (isActive) {
        router.push(`/app/${workspaceId}`);
      }
    } catch {
      toast.error('Error al mover a papelera');
    } finally {
      setShowDeleteConfirm(false);
    }
  };

  return (
    <div className="select-none">
      <div
        onClick={handleSelect}
        style={{ paddingLeft: `${depth * 14 + 10}px` }}
        className={clsx(
          'group flex items-center justify-between py-1.5 pr-2 rounded-lg text-sm font-medium transition-colors cursor-pointer',
          isActive
            ? 'bg-[#e0e7f8] text-[#113fa9] dark:bg-[#373737] dark:text-[#5179d6] font-semibold shadow-xs'
            : 'text-[#333333] hover:bg-[#1F23290D] dark:text-[#e9e9e7] dark:hover:bg-[#2f2f2f]',
        )}
      >
        <div className="flex items-center gap-1.5 overflow-hidden flex-1 mr-2">
          {hasChildren ? (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsExpanded(!isExpanded);
              }}
              className="p-0.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-400"
            >
              {isExpanded ? (
                <ChevronDown className="w-3.5 h-3.5" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5" />
              )}
            </button>
          ) : (
            <span className="w-4" />
          )}

          <span className="shrink-0">{getLayoutIcon()}</span>
          <span className="truncate text-xs">{view.name || 'Sin título'}</span>
        </div>

        {/* Action icons on hover */}
        <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity">
          <button
            onClick={handleCreateSubpage}
            title="Crear subpágina"
            className="p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleToggleFavorite}
            title={view.isFavorite ? 'Quitar de favoritos' : 'Añadir a favoritos'}
            className={clsx(
              'p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-700',
              view.isFavorite
                ? 'text-amber-500 fill-amber-500'
                : 'text-gray-400 hover:text-amber-500',
            )}
          >
            <Star className={clsx('w-3.5 h-3.5', view.isFavorite && 'fill-current')} />
          </button>
          <button
            onClick={handleRequestMoveToTrash}
            title="Mover a papelera"
            className="p-1 rounded hover:bg-red-100 dark:hover:bg-red-900/40 text-gray-400 hover:text-red-600"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Nested Children */}
      {hasChildren && isExpanded && (
        <div className="mt-0.5 space-y-0.5">
          {view.children!.map((child) => (
            <PageTreeItem
              key={child.viewId}
              view={child}
              workspaceId={workspaceId}
              activeViewId={activeViewId}
              depth={depth + 1}
            />
          ))}
        </div>
      )}

      {/* Diálogo de confirmación para eliminar página */}
      <ConfirmDialog
        isOpen={showDeleteConfirm}
        title="¿Mover a la papelera?"
        message={`¿Estás seguro de que deseas mover «${view.name || 'Sin título'}» a la papelera?`}
        confirmText="Mover a papelera"
        cancelText="Cancelar"
        variant="danger"
        onConfirm={handleConfirmMoveToTrash}
        onCancel={() => setShowDeleteConfirm(false)}
      />
    </div>
  );
}
