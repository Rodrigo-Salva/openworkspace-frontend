'use client';

import React, { useEffect, useState } from 'react';
import { AdminHeader } from '@/presentation/components/admin/AdminHeader';
import { AdminSsoPanel } from '@/presentation/components/admin/AdminSsoPanel';
import { AdminSSOProvider } from '@/domain/entities/admin.entity';
import { container } from '@/infrastructure/container';
import { Spinner } from '@/presentation/components/ui/avatar';

export default function AdminSsoPage() {
  const [providers, setProviders] = useState<AdminSSOProvider[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    container.admin
      .listSsoProviders()
      .then(setProviders)
      .catch(() => setProviders([]))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <>
      <AdminHeader
        title="Autenticación Única (SSO / SAML)"
        description="Gestiona los proveedores de identidad federada para permitir login corporativo."
      />

      <main className="flex-1 overflow-y-auto p-6">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Spinner className="w-8 h-8 text-[#00bcf0]" />
          </div>
        ) : (
          <AdminSsoPanel initialProviders={providers} />
        )}
      </main>
    </>
  );
}
