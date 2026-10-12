'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Trash2, RotateCcw, AlertCircle, FileText } from 'lucide-react';
import { useViewStore } from '@/presentation/stores/view.store';
import { Button } from '@/presentation/components/ui/button';
import { Spinner } from '@/presentation/components/ui/avatar';
import { toast } from 'sonner';

export default function TrashPage() {
  const params = useParams();
  const workspaceId = params.workspaceId as string;

  const { trash, loadTrash, restoreFromTrash } = useViewStore();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (workspaceId) {
      loadTrash(workspaceId).finally(() => setIsLoading(false));
    }
  }, [workspaceId, loadTrash]);

  const handleRestore = async (viewId: string) => {
    try {
      await restoreFromTrash(workspaceId, viewId);
      toast.success('Página restaurada exitosamente');
    } catch {
      toast.error('Error al restaurar la página');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-8 py-10">
      <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100 dark:border-gray-800">
        <div className="p-2.5 rounded-xl bg-red-50 dark:bg-red-950/40 text-red-600">
          <Trash2 className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">
            Papelera de Reciclaje
          </h1>
          <p className="text-xs text-gray-500">
            Los elementos en la papelera pueden restaurarse a tu espacio de trabajo en cualquier momento.
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="p-12 text-center">
          <Spinner className="w-6 h-6 mx-auto" />
        </div>
      ) : trash.length === 0 ? (
        <div className="p-12 text-center bg-gray-50 dark:bg-gray-900/50 rounded-2xl border border-dashed border-gray-200 dark:border-gray-800">
          <AlertCircle className="w-8 h-8 text-gray-400 mx-auto mb-2" />
          <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300">
            La papelera está vacía
          </h4>
          <p className="text-xs text-gray-500 mt-0.5">
            No tienes páginas ni documentos eliminados en este espacio.
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 overflow-hidden shadow-sm">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-800/80 border-b border-gray-200 dark:border-gray-800 text-gray-500 font-semibold">
                <th className="py-2.5 px-4">Página eliminada</th>
                <th className="py-2.5 px-4 w-40">Fecha de eliminación</th>
                <th className="py-2.5 px-4 w-32 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {trash.map((item) => (
                <tr key={item.viewId} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/50">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-gray-400 shrink-0" />
                      <span className="font-medium text-gray-900 dark:text-gray-100">
                        {item.name}
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-gray-400 font-mono text-[11px]">
                    {item.deletedAt ? new Date(item.deletedAt).toLocaleDateString() : 'Reciente'}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <Button
                      onClick={() => handleRestore(item.viewId)}
                      variant="outline"
                      size="sm"
                      className="text-xs gap-1"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Restaurar</span>
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
