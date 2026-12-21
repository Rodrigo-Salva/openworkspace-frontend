import { View } from '../entities/view.entity';
import { ViewLayout } from '../value-objects/view-layout.vo';

export interface CreateViewParams {
  workspaceId: string;
  parentViewId?: string | null;
  name: string;
  layout: ViewLayout;
}

export interface UpdateViewParams {
  name?: string;
  layout?: ViewLayout;
  icon?: { type: 'emoji' | 'url'; value: string } | null;
  extra?: Record<string, any>;
}

export interface IViewRepository {
  getFolderTree(workspaceId: string): Promise<View[]>;
  getView(workspaceId: string, viewId: string): Promise<View>;
  createView(params: CreateViewParams): Promise<View>;
  updateView(workspaceId: string, viewId: string, params: UpdateViewParams): Promise<View>;
  toggleFavorite(workspaceId: string, viewId: string): Promise<View>;
  moveToTrash(workspaceId: string, viewId: string): Promise<void>;
  restoreFromTrash(workspaceId: string, viewId: string): Promise<void>;
  getTrash(workspaceId: string): Promise<View[]>;
  permanentlyDelete(workspaceId: string, viewIds: string[]): Promise<void>;
  getFavorites(workspaceId: string): Promise<View[]>;
}
