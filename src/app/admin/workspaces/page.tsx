'use client';

import React, { useEffect, useState } from 'react';
import { AdminHeader } from '@/presentation/components/admin/AdminHeader';
import { AdminWorkspacesTable } from '@/presentation/components/admin/AdminWorkspacesTable';
import { AdminWorkspace } from '@/domain/entities/admin.entity';
import { container } from '@/infrastructure/container';
import { Spinner } from '@/presentation/components/ui/avatar';

export default function AdminWorkspacesPage() {
  const [workspaces, setWorkspaces] = useState<AdminWorkspace[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    container.admin
      .listWorkspaces()
      .then(setWorkspaces)
      .catch(() => setWorkspaces([]))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <>
      <AdminHeader
        title="Espacios de Trabajo Globales"
        description="Listado de todos los workspaces creados en la base de datos de OpenWorkspace."
      />

      <main className="flex-1 overflow-y-auto p-6">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Spinner className="w-8 h-8 text-[#00bcf0]" />
          </div>
        ) : (
          <AdminWorkspacesTable initialWorkspaces={workspaces} />
        )}
      </main>
    </>
  );
}
