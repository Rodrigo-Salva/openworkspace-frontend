import { Workspace, WorkspaceMember } from '@/domain/entities/workspace.entity';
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
    };
  }

  async getMembers(workspaceId: string): Promise<WorkspaceMember[]> {
    const list: any = await apiClient.get(`/api/workspace/${workspaceId}/member`);
    return (list || []).map((m: any) => ({
      uid: String(m.uid),
      workspaceId: m.workspace_id || workspaceId,
      role: m.role || 'member',
      name: m.name,
      email: m.email,
      avatarUrl: m.avatar_url,
    }));
  }

  async deleteWorkspace(workspaceId: string): Promise<void> {
    await apiClient.delete(`/api/workspace/${workspaceId}`);
  }
}
