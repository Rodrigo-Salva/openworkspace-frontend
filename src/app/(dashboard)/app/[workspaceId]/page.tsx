'use client';

import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  FileText,
  Plus,
  LayoutGrid,
  Kanban,
  Calendar,
  FolderOpen,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { useWorkspaceStore } from '@/presentation/stores/workspace.store';
import { useViewStore } from '@/presentation/stores/view.store';
import { useUiStore } from '@/presentation/stores/ui.store';
import { ViewLayout } from '@/domain/value-objects/view-layout.vo';
import { Button } from '@/presentation/components/ui/button';
import { toast } from 'sonner';

export default function WorkspaceHomePage() {
  const params = useParams();
  const router = useRouter();
  const workspaceId = params.workspaceId as string;

  const { activeWorkspace } = useWorkspaceStore();
  const { views, createPage } = useViewStore();
  const { toggleAiChat } = useUiStore();

  const handleCreate = async (layout: ViewLayout, defaultName: string) => {
    try {
      const page = await createPage(workspaceId, defaultName, layout);
      router.push(`/app/${workspaceId}/${page.viewId}`);
      toast.success('Página creada exitosamente');
    } catch {
      toast.error('Error al crear la página');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-8 py-12">
      {/* Welcome Hero Banner */}
      <div className="bg-gradient-to-r from-brand-600 via-indigo-600 to-purple-600 rounded-3xl p-8 text-white shadow-xl shadow-brand-500/10 mb-10 relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 opacity-10 pointer-events-none flex items-center pr-10 text-9xl">
          🚀
        </div>

        <div className="relative z-10 max-w-xl">
          <span className="text-[11px] font-bold uppercase tracking-wider bg-white/20 px-2.5 py-1 rounded-full backdrop-blur-sm">
            Espacio de Trabajo
          </span>
          <h1 className="text-3xl font-extrabold mt-3 tracking-tight">
            {activeWorkspace?.workspaceName || 'Bienvenido a tu Espacio'}
          </h1>
          <p className="text-sm text-brand-100 mt-2 leading-relaxed">
            Centraliza tus documentos, notas, bases de datos y colabora en tiempo real con total privacidad.
          </p>

          <div className="flex items-center gap-3 mt-6">
            <Button
              onClick={() => handleCreate(ViewLayout.Document, 'Documento sin título')}
              className="bg-white text-brand-600 hover:bg-gray-100 border-none shadow-sm text-xs font-semibold"
            >
              <Plus className="w-4 h-4 mr-1.5" />
              Nuevo Documento
            </Button>
            <Button
              onClick={toggleAiChat}
              variant="outline"
              className="border-white/30 text-white hover:bg-white/10 text-xs"
            >
              <Sparkles className="w-4 h-4 mr-1.5" />
              Preguntar a la IA
            </Button>
          </div>
        </div>
      </div>

      {/* Quick Create Cards */}
      <div className="mb-10">
        <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">
          Crear rápidamente
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div
            onClick={() => handleCreate(ViewLayout.Document, 'Documento')}
            className="p-5 rounded-2xl border border-gray-200/80 dark:border-gray-800 bg-white dark:bg-gray-900 hover:border-brand-500 hover:shadow-md transition-all cursor-pointer group"
          >
            <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 flex items-center justify-center mb-3">
              <FileText className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-gray-900 dark:text-gray-100 group-hover:text-brand-600 transition-colors">
              Documento en Blanco
            </h4>
            <p className="text-xs text-gray-500 mt-1">
              Notas, ideas, actas de reuniones y documentación con Yjs CRDT.
            </p>
          </div>

          <div
            onClick={() => handleCreate(ViewLayout.Board, 'Tablero Kanban')}
            className="p-5 rounded-2xl border border-gray-200/80 dark:border-gray-800 bg-white dark:bg-gray-900 hover:border-brand-500 hover:shadow-md transition-all cursor-pointer group"
          >
            <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 flex items-center justify-center mb-3">
              <Kanban className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-gray-900 dark:text-gray-100 group-hover:text-brand-600 transition-colors">
              Tablero Kanban
            </h4>
            <p className="text-xs text-gray-500 mt-1">
              Gestiona tareas mediante columnas ágiles de estado.
            </p>
          </div>

          <div
            onClick={() => handleCreate(ViewLayout.Grid, 'Tabla de Tareas')}
            className="p-5 rounded-2xl border border-gray-200/80 dark:border-gray-800 bg-white dark:bg-gray-900 hover:border-brand-500 hover:shadow-md transition-all cursor-pointer group"
          >
            <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 flex items-center justify-center mb-3">
              <LayoutGrid className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-gray-900 dark:text-gray-100 group-hover:text-brand-600 transition-colors">
              Tabla / Spreadsheet
            </h4>
            <p className="text-xs text-gray-500 mt-1">
              Organiza información con columnas estructuradas y etiquetas.
            </p>
          </div>
        </div>
      </div>

      {/* Recent Workspace Pages */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">
          Páginas del espacio ({views.length})
        </h3>

        {views.length === 0 ? (
          <div className="p-8 text-center bg-gray-50 dark:bg-gray-900/50 rounded-2xl border border-dashed border-gray-200 dark:border-gray-800">
            <FolderOpen className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <p className="text-xs text-gray-500 font-medium">
              No tienes páginas creadas en este espacio todavía.
            </p>
            <Button
              onClick={() => handleCreate(ViewLayout.Document, 'Mi Primera Página')}
              size="sm"
              className="mt-3 text-xs"
            >
              + Crear primera página
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {views.map((v) => (
              <div
                key={v.viewId}
                onClick={() => router.push(`/app/${workspaceId}/${v.viewId}`)}
                className="p-4 rounded-xl border border-gray-200/70 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-900/60 transition-all cursor-pointer flex items-center justify-between group"
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300">
                    {v.layout === ViewLayout.Board ? (
                      <Kanban className="w-4 h-4 text-blue-500" />
                    ) : v.layout === ViewLayout.Grid ? (
                      <LayoutGrid className="w-4 h-4 text-emerald-500" />
                    ) : (
                      <FileText className="w-4 h-4 text-amber-500" />
                    )}
                  </div>
                  <div className="overflow-hidden">
                    <h4 className="text-xs font-semibold text-gray-900 dark:text-gray-100 truncate group-hover:text-brand-600 transition-colors">
                      {v.name}
                    </h4>
                    <p className="text-[10px] text-gray-400">
                      Actualizado recientemente
                    </p>
                  </div>
                </div>

                <ArrowRight className="w-4 h-4 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
