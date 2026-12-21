'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Trash2, RotateCcw, AlertCircle, FileText } from 'lucide-react';
import { useViewStore } from '@/presentation/stores/view.store';
import { Button } from '@/presentation/components/ui/button';
import { Spinner } from '@/presentation/components/ui/avatar';
import { ConfirmDialog } from '@/presentation/components/ui/confirm-dialog';
import { toast } from 'sonner';

export default function TrashPage() {
  const params = useParams();
  const workspaceId = params.workspaceId as string;

  const { trash, loadTrash, restoreFromTrash, permanentlyDelete } = useViewStore();
  const [isLoading, setIsLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);

  useEffect(() => {
    if (workspaceId) {
      loadTrash(workspaceId).finally(() => setIsLoading(false));
    }
  }, [workspaceId, loadTrash]);

  useEffect(() => {
    // Si una página seleccionada ya no está en la papelera (restaurada o borrada), se deselecciona
    setSelectedIds((prev) => prev.filter((id) => trash.some((t) => t.viewId === id)));
  }, [trash]);

  const handleRestore = async (viewId: string) => {
    try {
      await restoreFromTrash(workspaceId, viewId);
      toast.success('Página restaurada exitosamente');
    } catch {
      toast.error('Error al restaurar la página');
    }
  };

  const allSelected = trash.length > 0 && selectedIds.length === trash.length;

  const toggleSelectAll = () => {
    setSelectedIds(allSelected ? [] : trash.map((t) => t.viewId));
  };

  const toggleSelectOne = (viewId: string) => {
    setSelectedIds((prev) =>
      prev.includes(viewId) ? prev.filter((id) => id !== viewId) : [...prev, viewId],
    );
  };

  const handleConfirmDeleteForever = async () => {
    setShowConfirmDelete(false);
    setIsDeleting(true);
    try {
      await permanentlyDelete(workspaceId, selectedIds);
      setSelectedIds([]);
      toast.success('Páginas borradas para siempre');
    } catch {
      toast.error('No se pudieron borrar las páginas seleccionadas');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-8 py-10">
      <div className="flex items-center justify-between gap-3 mb-6 pb-4 border-b border-gray-100 dark:border-gray-800">
        <div className="flex items-center gap-3">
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

        {selectedIds.length > 0 && (
          <Button
            onClick={() => setShowConfirmDelete(true)}
            variant="outline"
            size="sm"
            isLoading={isDeleting}
            className="text-xs gap-1.5 text-red-600 border-red-200 hover:bg-red-50 dark:border-red-900/40 dark:hover:bg-red-950/40 shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Borrar para siempre ({selectedIds.length})</span>
          </Button>
        )}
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
                <th className="py-2.5 px-4 w-8">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={toggleSelectAll}
                    title="Seleccionar todo"
                    className="rounded border-gray-300 dark:border-gray-700"
                  />
                </th>
                <th className="py-2.5 px-4">Página eliminada</th>
                <th className="py-2.5 px-4 w-40">Fecha de eliminación</th>
                <th className="py-2.5 px-4 w-32 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {trash.map((item) => (
                <tr key={item.viewId} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/50">
                  <td className="py-3 px-4">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(item.viewId)}
                      onChange={() => toggleSelectOne(item.viewId)}
                      className="rounded border-gray-300 dark:border-gray-700"
                    />
                  </td>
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

      <ConfirmDialog
        isOpen={showConfirmDelete}
        title="¿Borrar para siempre?"
        message={`Vas a borrar ${selectedIds.length} página(s) de forma permanente, junto con sus sub-páginas. Esta acción no se puede deshacer.`}
        confirmText="Borrar para siempre"
        cancelText="Cancelar"
        variant="danger"
        onConfirm={handleConfirmDeleteForever}
        onCancel={() => setShowConfirmDelete(false)}
      />
    </div>
  );
}
