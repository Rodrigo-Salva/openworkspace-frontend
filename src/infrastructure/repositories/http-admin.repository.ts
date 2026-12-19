import {
  IAdminRepository,
  CreateAdminUserDTO,
  UpdateAdminUserDTO,
  CreateAdminSSOProviderDTO,
} from '@/domain/repositories/admin.repository';
import { AdminStats, AdminUser, AdminWorkspace, AdminSSOProvider } from '@/domain/entities/admin.entity';
import { apiClient } from '../http/api-client';

export class HttpAdminRepository implements IAdminRepository {
  async getStats(): Promise<AdminStats> {
    const res: any = await apiClient.get('/api/admin/stats');
    return res;
  }

  async listUsers(): Promise<AdminUser[]> {
    const res: any = await apiClient.get('/api/admin/users');
    return res || [];
  }

  async getUser(userId: string): Promise<AdminUser> {
    const res: any = await apiClient.get(`/api/admin/users/${userId}`);
    return res;
  }

  async createUser(dto: CreateAdminUserDTO): Promise<AdminUser> {
    const res: any = await apiClient.post('/api/admin/users', dto);
    return res;
  }

  async updateUser(userId: string, dto: UpdateAdminUserDTO): Promise<void> {
    await apiClient.put(`/api/admin/users/${userId}`, dto);
  }

  async deleteUser(userId: string): Promise<void> {
    await apiClient.delete(`/api/admin/users/${userId}`);
  }

  async listWorkspaces(): Promise<AdminWorkspace[]> {
    const res: any = await apiClient.get('/api/admin/workspaces');
    return res || [];
  }

  async generateMagicLink(email: string): Promise<{ link: string }> {
    const res: any = await apiClient.post(`/api/admin/users/${encodeURIComponent(email)}/generate-link`, {});
    return res;
  }

  async listSsoProviders(): Promise<AdminSSOProvider[]> {
    const res: any = await apiClient.get('/api/admin/sso');
    if (Array.isArray(res)) return res;
    if (res?.providers && Array.isArray(res.providers)) return res.providers;
    return [];
  }

  async createSsoProvider(dto: CreateAdminSSOProviderDTO): Promise<AdminSSOProvider> {
    const res: any = await apiClient.post('/api/admin/sso', dto);
    return res;
  }

  async deleteSsoProvider(providerId: string): Promise<void> {
    await apiClient.delete(`/api/admin/sso/${providerId}`);
  }
}
