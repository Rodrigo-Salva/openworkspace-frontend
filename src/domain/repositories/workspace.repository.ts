import { Workspace, WorkspaceInvite, WorkspaceMember, MyTask } from '../entities/workspace.entity';

export interface IWorkspaceRepository {
  listWorkspaces(): Promise<Workspace[]>;
  createWorkspace(name: string): Promise<Workspace>;
  getMembers(workspaceId: string): Promise<WorkspaceMember[]>;
  removeMember(workspaceId: string, memberUuid: string): Promise<void>;
  deleteWorkspace(workspaceId: string): Promise<void>;
  inviteMember(workspaceId: string, email: string, roleId?: number): Promise<WorkspaceInvite>;
  listInvites(workspaceId: string): Promise<WorkspaceInvite[]>;
  revokeInvite(workspaceId: string, inviteId: string): Promise<void>;
  getInviteInfo(token: string): Promise<{
    email: string;
    status: string;
    workspaceId: string;
    workspaceName: string;
    inviterName: string;
    expiresAt: string;
  }>;
  acceptInvite(token: string): Promise<{ workspaceId: string; workspaceName: string }>;
  importFile(
    workspaceId: string,
    fileName: string,
    fileType: 'markdown' | 'csv',
    content: string,
  ): Promise<{ viewId: string; layout: 'document' | 'grid'; name: string }>;
  notifyAssignee(
    workspaceId: string,
    email: string,
    taskTitle: string,
    viewName: string,
  ): Promise<{ sent: boolean }>;
  getMyTasks(): Promise<MyTask[]>;
  updateMyTaskStatus(viewId: string, itemId: string, value: string): Promise<MyTask>;
}
