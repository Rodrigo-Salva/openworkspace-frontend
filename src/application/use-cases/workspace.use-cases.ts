import { IWorkspaceRepository } from '@/domain/repositories/workspace.repository';

export class WorkspaceUseCases {
  constructor(private readonly workspaceRepo: IWorkspaceRepository) {}

  async listWorkspaces() {
    return this.workspaceRepo.listWorkspaces();
  }

  async createWorkspace(name: string) {
    return this.workspaceRepo.createWorkspace(name);
  }

  async getMembers(workspaceId: string) {
    return this.workspaceRepo.getMembers(workspaceId);
  }

  async deleteWorkspace(workspaceId: string) {
    return this.workspaceRepo.deleteWorkspace(workspaceId);
  }
}
