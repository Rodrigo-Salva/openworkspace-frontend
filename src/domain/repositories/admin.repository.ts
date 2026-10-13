import { AdminStats, AdminUser, AdminWorkspace, AdminSSOProvider } from '../entities/admin.entity';

export interface CreateAdminUserDTO {
  email: string;
  password?: string;
  name?: string;
}

export interface UpdateAdminUserDTO {
  name?: string;
  email?: string;
}

export interface CreateAdminSSOProviderDTO {
  provider_type: string;
  name: string;
  domain?: string;
  client_id?: string;
  client_secret?: string;
  issuer_url?: string;
}

export interface IAdminRepository {
  getStats(): Promise<AdminStats>;
  listUsers(): Promise<AdminUser[]>;
  getUser(userId: string): Promise<AdminUser>;
  createUser(dto: CreateAdminUserDTO): Promise<AdminUser>;
  updateUser(userId: string, dto: UpdateAdminUserDTO): Promise<void>;
  deleteUser(userId: string): Promise<void>;
  listWorkspaces(): Promise<AdminWorkspace[]>;
  generateMagicLink(email: string): Promise<{ link: string }>;
  listSsoProviders(): Promise<AdminSSOProvider[]>;
  createSsoProvider(dto: CreateAdminSSOProviderDTO): Promise<AdminSSOProvider>;
  deleteSsoProvider(providerId: string): Promise<void>;
}
