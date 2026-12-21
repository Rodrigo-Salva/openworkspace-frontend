import { View } from '@/domain/entities/view.entity';
import {
  CreateViewParams,
  IViewRepository,
  UpdateViewParams,
} from '@/domain/repositories/view.repository';
import { apiClient } from '../http/api-client';

export class HttpViewRepository implements IViewRepository {
  async getFolderTree(workspaceId: string): Promise<View[]> {
    const list: any = await apiClient.get(`/api/workspace/${workspaceId}/folder`);
    return this.mapViews(list || []);
  }

  async getView(workspaceId: string, viewId: string): Promise<View> {
    const data: any = await apiClient.get(`/api/workspace/${workspaceId}/page-view/${viewId}`);
    return this.mapView(data);
  }

  async createView(params: CreateViewParams): Promise<View> {
    const data: any = await apiClient.post(`/api/workspace/${params.workspaceId}/page-view`, {
      name: params.name,
      layout: params.layout,
      parent_view_id: params.parentViewId || null,
    });
    return this.mapView({
      ...data,
      workspace_id: data.workspace_id || params.workspaceId,
      name: data.name || params.name,
      layout: data.layout !== undefined ? data.layout : params.layout,
      parent_view_id: data.parent_view_id !== undefined ? data.parent_view_id : params.parentViewId,
    });
  }

  async updateView(workspaceId: string, viewId: string, params: UpdateViewParams): Promise<View> {
    const data: any = await apiClient.patch(
      `/api/workspace/${workspaceId}/page-view/${viewId}`,
      {
        name: params.name,
        layout: params.layout,
        icon: params.icon,
        extra: params.extra,
      },
    );
    return this.mapView({
      ...data,
      view_id: data.view_id || viewId,
      workspace_id: data.workspace_id || workspaceId,
      name: data.name !== undefined ? data.name : params.name,
      layout: data.layout !== undefined ? data.layout : params.layout,
    });
  }

  async toggleFavorite(workspaceId: string, viewId: string): Promise<View> {
    const data: any = await apiClient.post(
      `/api/workspace/${workspaceId}/page-view/${viewId}/favorite`,
    );
    return this.mapView(data);
  }

  async moveToTrash(workspaceId: string, viewId: string): Promise<void> {
    await apiClient.post(`/api/workspace/${workspaceId}/page-view/${viewId}/move-to-trash`);
  }

  async restoreFromTrash(workspaceId: string, viewId: string): Promise<void> {
    await apiClient.post(`/api/workspace/${workspaceId}/page-view/${viewId}/restore-from-trash`);
  }

  async getTrash(workspaceId: string): Promise<View[]> {
    const list: any = await apiClient.get(`/api/workspace/${workspaceId}/trash`);
    return this.mapViews(list || []);
  }

  async permanentlyDelete(workspaceId: string, viewIds: string[]): Promise<void> {
    await apiClient.post(`/api/workspace/${workspaceId}/trash/delete-permanent`, {
      view_ids: viewIds,
    });
  }

  async getFavorites(workspaceId: string): Promise<View[]> {
    const list: any = await apiClient.get(`/api/workspace/${workspaceId}/favorite`);
    return this.mapViews(list || []);
  }

  private mapViews(items: any[]): View[] {
    return items.map((item) => this.mapView(item));
  }

  private mapView(item: any): View {
    return {
      viewId: item.view_id || item.viewId || item.id,
      workspaceId: item.workspace_id || item.workspaceId,
      parentViewId: item.parent_view_id ?? item.parentViewId ?? null,
      name: item.name || 'Untitled',
      layout: item.layout ?? 0,
      icon: item.icon ?? null,
      extra: item.extra ?? null,
      isFavorite: Boolean(item.is_favorite ?? item.isFavorite),
      isPinned: Boolean(item.is_pinned ?? item.isPinned),
      order: item.order ?? 0,
      createdAt: item.created_at || item.createdAt || new Date().toISOString(),
      updatedAt: item.updated_at || item.updatedAt || new Date().toISOString(),
      deletedAt: item.deleted_at ?? item.deletedAt ?? null,
      children: item.children ? this.mapViews(item.children) : [],
    };
  }
}
