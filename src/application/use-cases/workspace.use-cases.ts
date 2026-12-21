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

  async removeMember(workspaceId: string, memberUuid: string) {
    return this.workspaceRepo.removeMember(workspaceId, memberUuid);
  }

  async deleteWorkspace(workspaceId: string) {
    return this.workspaceRepo.deleteWorkspace(workspaceId);
  }

  async inviteMember(workspaceId: string, email: string, roleId?: number) {
    return this.workspaceRepo.inviteMember(workspaceId, email, roleId);
  }

  async listInvites(workspaceId: string) {
    return this.workspaceRepo.listInvites(workspaceId);
  }

  async revokeInvite(workspaceId: string, inviteId: string) {
    return this.workspaceRepo.revokeInvite(workspaceId, inviteId);
  }

  async getInviteInfo(token: string) {
    return this.workspaceRepo.getInviteInfo(token);
  }

  async acceptInvite(token: string) {
    return this.workspaceRepo.acceptInvite(token);
  }

  async importFile(workspaceId: string, fileName: string, fileType: 'markdown' | 'csv', content: string) {
    return this.workspaceRepo.importFile(workspaceId, fileName, fileType, content);
  }

  async notifyAssignee(workspaceId: string, email: string, taskTitle: string, viewName: string) {
    return this.workspaceRepo.notifyAssignee(workspaceId, email, taskTitle, viewName);
  }

  async getMyTasks() {
    return this.workspaceRepo.getMyTasks();
  }

  async updateMyTaskStatus(viewId: string, itemId: string, value: string) {
    return this.workspaceRepo.updateMyTaskStatus(viewId, itemId, value);
  }
}
