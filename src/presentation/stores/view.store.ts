import { create } from 'zustand';
import { View } from '@/domain/entities/view.entity';
import { ViewLayout } from '@/domain/value-objects/view-layout.vo';
import { container } from '@/infrastructure/container';

interface ViewState {
  views: View[];
  activeView: View | null;
  favorites: View[];
  trash: View[];
  isLoading: boolean;
  loadFolderTree: (workspaceId: string) => Promise<View[]>;
  loadActiveView: (workspaceId: string, viewId: string) => Promise<View>;
  createPage: (
    workspaceId: string,
    name?: string,
    layout?: ViewLayout,
    parentId?: string,
  ) => Promise<View>;
  updateViewTitle: (workspaceId: string, viewId: string, name: string) => Promise<void>;
  toggleFavorite: (workspaceId: string, viewId: string) => Promise<void>;
  moveToTrash: (workspaceId: string, viewId: string) => Promise<void>;
  restoreFromTrash: (workspaceId: string, viewId: string) => Promise<void>;
  loadTrash: (workspaceId: string) => Promise<View[]>;
  permanentlyDelete: (workspaceId: string, viewIds: string[]) => Promise<void>;
}

export const useViewStore = create<ViewState>((set, get) => ({
  views: [],
  activeView: null,
  favorites: [],
  trash: [],
  isLoading: false,

  loadFolderTree: async (workspaceId) => {
    set({ isLoading: true });
    try {
      const tree = await container.view.getFolderTree(workspaceId);
      const favs = tree.filter((v) => v.isFavorite);
      set({ views: tree, favorites: favs, isLoading: false });
      return tree;
    } catch (err) {
      set({ isLoading: false });
      throw err;
    }
  },

  loadActiveView: async (workspaceId, viewId) => {
    try {
      const view = await container.view.getView(workspaceId, viewId);
      set({ activeView: view });
      return view;
    } catch (err) {
      throw err;
    }
  },

  createPage: async (workspaceId, name = 'Sin título', layout = ViewLayout.Document, parentId) => {
    const created = await container.view.createPage({
      workspaceId,
      name,
      layout,
      parentViewId: parentId,
    });

    await get().loadFolderTree(workspaceId);
    set({ activeView: created });
    return created;
  },

  updateViewTitle: async (workspaceId, viewId, name) => {
    await container.view.updateView(workspaceId, viewId, { name });
    set((state) => {
      const updatedViews = state.views.map((v) => (v.viewId === viewId ? { ...v, name } : v));
      const active = state.activeView?.viewId === viewId ? { ...state.activeView, name } : state.activeView;
      return { views: updatedViews, activeView: active };
    });
  },

  toggleFavorite: async (workspaceId, viewId) => {
    const updated = await container.view.toggleFavorite(workspaceId, viewId);
    await get().loadFolderTree(workspaceId);
    if (get().activeView?.viewId === viewId) {
      set({ activeView: updated });
    }
  },

  moveToTrash: async (workspaceId, viewId) => {
    await container.view.moveToTrash(workspaceId, viewId);
    await get().loadFolderTree(workspaceId);
    if (get().activeView?.viewId === viewId) {
      set({ activeView: null });
    }
  },

  restoreFromTrash: async (workspaceId, viewId) => {
    await container.view.restoreFromTrash(workspaceId, viewId);
    await get().loadFolderTree(workspaceId);
    await get().loadTrash(workspaceId);
  },

  loadTrash: async (workspaceId) => {
    const trashList = await container.view.getTrash(workspaceId);
    set({ trash: trashList });
    return trashList;
  },

  permanentlyDelete: async (workspaceId, viewIds) => {
    await container.view.permanentlyDelete(workspaceId, viewIds);
    await get().loadTrash(workspaceId);
  },
}));
