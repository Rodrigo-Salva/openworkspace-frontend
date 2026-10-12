import { Workspace, WorkspaceMember } from '../entities/workspace.entity';

export interface IWorkspaceRepository {
  listWorkspaces(): Promise<Workspace[]>;
  createWorkspace(name: string): Promise<Workspace>;
  getMembers(workspaceId: string): Promise<WorkspaceMember[]>;
  deleteWorkspace(workspaceId: string): Promise<void>;
}
