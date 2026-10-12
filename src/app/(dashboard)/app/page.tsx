'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useWorkspaceStore } from '@/presentation/stores/workspace.store';
import { Spinner } from '@/presentation/components/ui/avatar';

export default function AppPage() {
  const router = useRouter();
  const { activeWorkspace, workspaces } = useWorkspaceStore();

  useEffect(() => {
    if (activeWorkspace) {
      router.replace(`/app/${activeWorkspace.workspaceId}`);
    } else if (workspaces.length > 0) {
      router.replace(`/app/${workspaces[0].workspaceId}`);
    }
  }, [activeWorkspace, workspaces, router]);

  return (
    <div className="h-full w-full flex items-center justify-center">
      <Spinner className="w-6 h-6 text-brand-600" />
    </div>
  );
}
