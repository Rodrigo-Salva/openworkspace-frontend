import { create } from 'zustand';
import { Workspace } from '@/domain/entities/workspace.entity';
import { container } from '@/infrastructure/container';

interface WorkspaceState {
  workspaces: Workspace[];
  activeWorkspace: Workspace | null;
  isLoading: boolean;
  loadWorkspaces: () => Promise<Workspace[]>;
  setActiveWorkspace: (workspace: Workspace) => void;
  createWorkspace: (name: string) => Promise<Workspace>;
}

export const useWorkspaceStore = create<WorkspaceState>((set, get) => ({
  workspaces: [],
  activeWorkspace: null,
  isLoading: false,

  loadWorkspaces: async () => {
    set({ isLoading: true });
    try {
      const list = await container.workspace.listWorkspaces();
      const currentActive = get().activeWorkspace;
      const active =
        currentActive && list.some((w) => w.workspaceId === currentActive.workspaceId)
          ? currentActive
          : list[0] || null;

      set({ workspaces: list, activeWorkspace: active, isLoading: false });
      return list;
    } catch (err) {
      set({ isLoading: false });
      throw err;
    }
  },

  setActiveWorkspace: (workspace) => {
    set({ activeWorkspace: workspace });
  },

  createWorkspace: async (name) => {
    const created = await container.workspace.createWorkspace(name);
    set((state) => ({
      workspaces: [...state.workspaces, created],
      activeWorkspace: created,
    }));
    return created;
  },
}));
