export interface AdminStats {
  total_users: number;
  total_workspaces: number;
  total_views: number;
  total_collabs: number;
  total_storage_bytes: string;
  total_files: number;
}

export interface AdminUserWorkspace {
  workspace_id: string;
  name: string;
  role_id?: string;
}

export interface AdminUser {
  uid: string;
  id: string;
  email: string;
  name?: string;
  created_at: string;
  workspaces_count?: number;
  workspaces?: AdminUserWorkspace[];
}

export interface AdminWorkspace {
  workspace_id: string;
  name: string;
  owner_id?: string;
  created_at: string;
  member_count?: number;
}

export interface AdminSSOProvider {
  provider_id: string;
  provider_type: string;
  name: string;
  domain?: string;
  created_at: string;
}
