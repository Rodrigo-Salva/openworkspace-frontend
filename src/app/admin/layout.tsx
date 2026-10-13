'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/presentation/stores/auth.store';
import { AdminSidebar } from '@/presentation/components/admin/AdminSidebar';
import { Spinner } from '@/presentation/components/ui/avatar';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { isAuthenticated, isLoading, initialize } = useAuthStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace('/login');
    }
  }, [isLoading, isAuthenticated, router]);

  if (isLoading || !isAuthenticated) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-[#F7F8FC] dark:bg-[#1a202c]">
        <Spinner className="w-8 h-8 text-[#00bcf0]" />
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full bg-[var(--bg-body,#ffffff)] dark:bg-[#1a202c] overflow-hidden">
      {/* Admin Sidebar */}
      <AdminSidebar />

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-screen min-w-0 overflow-hidden">
        {children}
      </div>
    </div>
  );
}
