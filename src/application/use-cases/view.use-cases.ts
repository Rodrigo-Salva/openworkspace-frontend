import {
  CreateViewParams,
  IViewRepository,
  UpdateViewParams,
} from '@/domain/repositories/view.repository';

export class ViewUseCases {
  constructor(private readonly viewRepo: IViewRepository) {}

  async getFolderTree(workspaceId: string) {
    return this.viewRepo.getFolderTree(workspaceId);
  }

  async getView(workspaceId: string, viewId: string) {
    return this.viewRepo.getView(workspaceId, viewId);
  }

  async createPage(params: CreateViewParams) {
    return this.viewRepo.createView(params);
  }

  async updateView(workspaceId: string, viewId: string, params: UpdateViewParams) {
    return this.viewRepo.updateView(workspaceId, viewId, params);
  }

  async toggleFavorite(workspaceId: string, viewId: string) {
    return this.viewRepo.toggleFavorite(workspaceId, viewId);
  }

  async moveToTrash(workspaceId: string, viewId: string) {
    return this.viewRepo.moveToTrash(workspaceId, viewId);
  }

  async restoreFromTrash(workspaceId: string, viewId: string) {
    return this.viewRepo.restoreFromTrash(workspaceId, viewId);
  }

  async getTrash(workspaceId: string) {
    return this.viewRepo.getTrash(workspaceId);
  }

  async permanentlyDelete(workspaceId: string, viewIds: string[]) {
    return this.viewRepo.permanentlyDelete(workspaceId, viewIds);
  }

  async getFavorites(workspaceId: string) {
    return this.viewRepo.getFavorites(workspaceId);
  }
}
