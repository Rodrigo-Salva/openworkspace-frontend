export interface Workspace {
  workspaceId: string;
  workspaceName: string;
  workspaceType: number; // 0: Personal, 1: Team
  ownerUid?: string;
  memberCount?: number;
  icon?: string;
  createdAt?: string;
  roleId?: number; // 1: Owner, 2: Admin, 3: Member, 4: Guest
}

export interface MyTask {
  workspaceId: string;
  workspaceName: string;
  viewId: string;
  viewName: string;
  layout: number; // 1: Grid, 2: Board/Kanban
  itemId: string;
  title: string;
  statusValue: string;
  dueDate?: string;
  tag?: string;
  description?: string;
}

export interface WorkspaceMember {
  uid: string;
  uuid?: string;
  workspaceId: string;
  role: 'owner' | 'admin' | 'member' | 'guest';
  name?: string;
  email?: string;
  avatarUrl?: string;
}

export interface WorkspaceInvite {
  inviteId: string;
  email: string;
  roleId: number;
  status: string;
  createdAt: string;
  expiresAt: string;
  acceptUrl?: string;
}
