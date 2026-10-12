export interface Workspace {
  workspaceId: string;
  workspaceName: string;
  workspaceType: number; // 0: Personal, 1: Team
  ownerUid?: string;
  memberCount?: number;
  icon?: string;
  createdAt?: string;
}

export interface WorkspaceMember {
  uid: string;
  workspaceId: string;
  role: 'owner' | 'admin' | 'member' | 'guest';
  name?: string;
  email?: string;
  avatarUrl?: string;
}
