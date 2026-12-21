import { Workspace, WorkspaceInvite, WorkspaceMember, MyTask } from '@/domain/entities/workspace.entity';
import { IWorkspaceRepository } from '@/domain/repositories/workspace.repository';
import { apiClient } from '../http/api-client';

export class HttpWorkspaceRepository implements IWorkspaceRepository {
  async listWorkspaces(): Promise<Workspace[]> {
    const list: any = await apiClient.get('/api/workspace');
    return (list || []).map((w: any) => ({
      workspaceId: w.workspace_id || w.workspaceId,
      workspaceName: w.workspace_name || w.workspaceName,
      workspaceType: w.workspace_type ?? w.workspaceType ?? 0,
      ownerUid: String(w.owner_uid || w.ownerUid || ''),
      memberCount: w.member_count ?? 1,
      createdAt: w.created_at || w.createdAt,
      roleId: w.role_id ?? w.roleId,
    }));
  }

  async createWorkspace(name: string): Promise<Workspace> {
    const w: any = await apiClient.post('/api/workspace', {
      workspace_name: name,
    });
    return {
      workspaceId: w.workspace_id || w.workspaceId,
      workspaceName: w.workspace_name || w.workspaceName,
      workspaceType: w.workspace_type ?? w.workspaceType ?? 0,
      ownerUid: String(w.owner_uid || w.ownerUid || ''),
      memberCount: 1,
      createdAt: w.created_at || w.createdAt,
      roleId: w.role_id ?? w.roleId ?? 1,
    };
  }

  async getMembers(workspaceId: string): Promise<WorkspaceMember[]> {
    const list: any = await apiClient.get(`/api/workspace/${workspaceId}/member`);
    const roleLabel = (roleId: number): WorkspaceMember['role'] =>
      roleId === 1 ? 'owner' : roleId === 2 ? 'admin' : roleId === 4 ? 'guest' : 'member';
    return (list || []).map((m: any) => ({
      uid: String(m.uid),
      uuid: m.uuid,
      workspaceId: m.workspace_id || workspaceId,
      role: roleLabel(m.role),
      name: m.name,
      email: m.email,
      avatarUrl: m.avatar_url,
    }));
  }

  async removeMember(workspaceId: string, memberUuid: string): Promise<void> {
    await apiClient.delete(`/api/workspace/${workspaceId}/member/${memberUuid}`);
  }

  async deleteWorkspace(workspaceId: string): Promise<void> {
    await apiClient.delete(`/api/workspace/${workspaceId}`);
  }

  async inviteMember(workspaceId: string, email: string, roleId?: number): Promise<WorkspaceInvite> {
    const data: any = await apiClient.post(`/api/workspace/${workspaceId}/invite`, {
      email,
      role_id: roleId,
    });
    return {
      inviteId: data.invite_id,
      email: data.email,
      roleId: data.role_id,
      status: data.status,
      createdAt: data.created_at,
      expiresAt: data.expires_at,
      acceptUrl: data.accept_url,
    };
  }

  async listInvites(workspaceId: string): Promise<WorkspaceInvite[]> {
    const list: any = await apiClient.get(`/api/workspace/${workspaceId}/invite`);
    return (list || []).map((i: any) => ({
      inviteId: i.invite_id,
      email: i.email,
      roleId: i.role_id,
      status: i.status,
      createdAt: i.created_at,
      expiresAt: i.expires_at,
    }));
  }

  async revokeInvite(workspaceId: string, inviteId: string): Promise<void> {
    await apiClient.delete(`/api/workspace/${workspaceId}/invite/${inviteId}`);
  }

  async getInviteInfo(token: string) {
    const data: any = await apiClient.get(`/api/invite/${token}`);
    return {
      email: data.email,
      status: data.status,
      workspaceId: data.workspace_id,
      workspaceName: data.workspace_name,
      inviterName: data.inviter_name,
      expiresAt: data.expires_at,
    };
  }

  async acceptInvite(token: string) {
    const data: any = await apiClient.post(`/api/invite/${token}/accept`);
    return { workspaceId: data.workspace_id, workspaceName: data.workspace_name };
  }

  async importFile(workspaceId: string, fileName: string, fileType: 'markdown' | 'csv', content: string) {
    const data: any = await apiClient.post(`/api/workspace/${workspaceId}/import`, {
      file_name: fileName,
      file_type: fileType,
      content,
    });
    return { viewId: data.view_id, layout: data.layout, name: data.name };
  }

  async notifyAssignee(
    workspaceId: string,
    email: string,
    taskTitle: string,
    viewName: string,
  ): Promise<{ sent: boolean }> {
    const data: any = await apiClient.post(`/api/workspace/${workspaceId}/notify-assignee`, {
      email,
      taskTitle,
      viewName,
    });
    return { sent: !!data.sent };
  }

  async getMyTasks(): Promise<MyTask[]> {
    const list: any = await apiClient.get('/api/user/my-tasks');
    return (list || []).map((t: any) => ({
      workspaceId: t.workspaceId,
      workspaceName: t.workspaceName,
      viewId: t.viewId,
      viewName: t.viewName,
      layout: t.layout,
      itemId: t.itemId,
      title: t.title,
      statusValue: t.statusValue,
      dueDate: t.dueDate,
      tag: t.tag,
      description: t.description,
    }));
  }

  async updateMyTaskStatus(viewId: string, itemId: string, value: string): Promise<MyTask> {
    const t: any = await apiClient.patch(`/api/user/my-tasks/${viewId}/${itemId}`, { value });
    return {
      workspaceId: t.workspaceId,
      workspaceName: t.workspaceName,
      viewId: t.viewId,
      viewName: t.viewName,
      layout: t.layout,
      itemId: t.itemId,
      title: t.title,
      statusValue: t.statusValue,
      dueDate: t.dueDate,
      tag: t.tag,
      description: t.description,
    };
  }
}
