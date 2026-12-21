'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/presentation/stores/auth.store';
import { Spinner } from '@/presentation/components/ui/avatar';

export default function MyTasksLayout({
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
      <div className="h-screen w-full flex items-center justify-center bg-[#F7F8FC] dark:bg-[#191919]">
        <Spinner className="w-8 h-8 text-[#144ac7]" />
      </div>
    );
  }

  return (
    <div className="h-screen w-full flex flex-col bg-[#F7F8FC] dark:bg-[#191919] overflow-hidden">
      {children}
    </div>
  );
}
