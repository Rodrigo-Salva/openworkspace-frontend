'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useViewStore } from '@/presentation/stores/view.store';
import { ViewLayout } from '@/domain/value-objects/view-layout.vo';
import { DocumentEditor } from '@/presentation/components/editor/DocumentEditor';
import { KanbanBoard } from '@/presentation/components/database/KanbanBoard';
import { GridTable } from '@/presentation/components/database/GridTable';
import { Spinner } from '@/presentation/components/ui/avatar';

export default function DocumentViewPage() {
  const params = useParams();
  const workspaceId = params.workspaceId as string;
  const viewId = params.viewId as string;

  const { activeView, loadActiveView } = useViewStore();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (workspaceId && viewId) {
      setIsLoading(true);
      setError(null);
      loadActiveView(workspaceId, viewId)
        .catch((err) => setError(err.message || 'Error al cargar la página'))
        .finally(() => setIsLoading(false));
    }
  }, [workspaceId, viewId, loadActiveView]);

  if (isLoading) {
    return (
      <div className="h-full w-full flex items-center justify-center">
        <Spinner className="w-6 h-6 text-brand-600" />
      </div>
    );
  }

  if (error || !activeView) {
    return (
      <div className="h-full w-full flex flex-col items-center justify-center p-6 text-center">
        <h3 className="text-base font-bold text-gray-900 dark:text-gray-100">
          No se pudo encontrar la página
        </h3>
        <p className="text-xs text-gray-500 mt-1 max-w-sm">
          {error || 'Es posible que el documento haya sido movido a la papelera o eliminado.'}
        </p>
      </div>
    );
  }

  // Render view by layout
  switch (activeView.layout) {
    case ViewLayout.Board:
      return <KanbanBoard key={activeView.viewId} view={activeView} workspaceId={workspaceId} />;
    case ViewLayout.Grid:
    case ViewLayout.Calendar:
      return <GridTable key={activeView.viewId} view={activeView} workspaceId={workspaceId} />;
    case ViewLayout.Document:
    default:
      return <DocumentEditor key={activeView.viewId} view={activeView} workspaceId={workspaceId} />;
  }
}
