'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { tokenStorage } from '@/infrastructure/storage/token-storage';
import { Spinner } from '@/presentation/components/ui/avatar';

export default function RootPage() {
  const router = useRouter();

  useEffect(() => {
    const token = tokenStorage.getAccessToken();
    if (token) {
      router.replace('/app');
    } else {
      router.replace('/login');
    }
  }, [router]);

  return (
    <div className="h-screen w-full flex items-center justify-center bg-gray-50 dark:bg-gray-900">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-brand-600 text-white flex items-center justify-center font-bold text-lg shadow-md animate-pulse">
          AF
        </div>
        <Spinner />
      </div>
    </div>
  );
}
