import {
  IAdminRepository,
  CreateAdminUserDTO,
  UpdateAdminUserDTO,
  CreateAdminSSOProviderDTO,
} from '@/domain/repositories/admin.repository';
import { AdminStats, AdminUser, AdminWorkspace, AdminSSOProvider } from '@/domain/entities/admin.entity';

export class AdminUseCases {
  constructor(private readonly adminRepository: IAdminRepository) {}

  async getStats(): Promise<AdminStats> {
    return this.adminRepository.getStats();
  }

  async listUsers(): Promise<AdminUser[]> {
    return this.adminRepository.listUsers();
  }

  async getUser(userId: string): Promise<AdminUser> {
    return this.adminRepository.getUser(userId);
  }

  async createUser(dto: CreateAdminUserDTO): Promise<AdminUser> {
    return this.adminRepository.createUser(dto);
  }

  async updateUser(userId: string, dto: UpdateAdminUserDTO): Promise<void> {
    return this.adminRepository.updateUser(userId, dto);
  }

  async deleteUser(userId: string): Promise<void> {
    return this.adminRepository.deleteUser(userId);
  }

  async listWorkspaces(): Promise<AdminWorkspace[]> {
    return this.adminRepository.listWorkspaces();
  }

  async generateMagicLink(email: string): Promise<{ link: string }> {
    return this.adminRepository.generateMagicLink(email);
  }

  async listSsoProviders(): Promise<AdminSSOProvider[]> {
    return this.adminRepository.listSsoProviders();
  }

  async createSsoProvider(dto: CreateAdminSSOProviderDTO): Promise<AdminSSOProvider> {
    return this.adminRepository.createSsoProvider(dto);
  }

  async deleteSsoProvider(providerId: string): Promise<void> {
    return this.adminRepository.deleteSsoProvider(providerId);
  }
}
