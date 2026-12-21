'use client';

import React, { useEffect, useState } from 'react';
import { AdminHeader } from '@/presentation/components/admin/AdminHeader';
import { AdminUsersTable } from '@/presentation/components/admin/AdminUsersTable';
import { AdminUser } from '@/domain/entities/admin.entity';
import { container } from '@/infrastructure/container';
import { Spinner } from '@/presentation/components/ui/avatar';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    container.admin
      .listUsers()
      .then(setUsers)
      .catch(() => setUsers([]))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <>
      <AdminHeader
        title="Gestión de Usuarios del Sistema"
        description="Administra todas las cuentas registradas en PostgreSQL, genera enlaces de acceso o añade nuevos miembros."
      />

      <main className="flex-1 overflow-y-auto p-6">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Spinner className="w-8 h-8 text-[#144ac7]" />
          </div>
        ) : (
          <AdminUsersTable initialUsers={users} />
        )}
      </main>
    </>
  );
}
