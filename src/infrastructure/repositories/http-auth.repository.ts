import { AuthTokens, User } from '@/domain/entities/user.entity';
import { IAuthRepository } from '@/domain/repositories/auth.repository';
import { apiClient } from '../http/api-client';
import { tokenStorage } from '../storage/token-storage';

export class HttpAuthRepository implements IAuthRepository {
  async signIn(email: string, password: string): Promise<AuthTokens> {
    const data: any = await apiClient.post('/gotrue/token', {
      email,
      password,
    });

    const tokens: AuthTokens = {
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      expiresIn: data.expires_in,
      user: {
        id: data.user.id,
        email: data.user.email,
        name: data.user.user_metadata?.name || data.user.email.split('@')[0],
        avatarUrl: data.user.user_metadata?.avatar_url,
        createdAt: data.user.created_at,
        isAdmin: !!data.user.app_metadata?.is_admin,
      },
    };

    tokenStorage.setAccessToken(tokens.accessToken);
    tokenStorage.setRefreshToken(tokens.refreshToken);
    tokenStorage.setUser(tokens.user);

    return tokens;
  }

  async signUp(email: string, password: string, name: string): Promise<AuthTokens> {
    const data: any = await apiClient.post('/gotrue/signup', {
      email,
      password,
      data: { name },
    });

    const tokens: AuthTokens = {
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      expiresIn: data.expires_in,
      user: {
        id: data.user.id,
        email: data.user.email,
        name: data.user.user_metadata?.name || name,
        avatarUrl: data.user.user_metadata?.avatar_url,
        createdAt: data.user.created_at,
        isAdmin: !!data.user.app_metadata?.is_admin,
      },
    };

    tokenStorage.setAccessToken(tokens.accessToken);
    tokenStorage.setRefreshToken(tokens.refreshToken);
    tokenStorage.setUser(tokens.user);

    return tokens;
  }

  async signOut(): Promise<void> {
    try {
      await apiClient.post('/gotrue/logout');
    } catch {
      // Ignore
    } finally {
      tokenStorage.clear();
    }
  }

  async getCurrentUser(): Promise<User> {
    const data: any = await apiClient.get('/gotrue/user');
    const user: User = {
      id: data.id,
      email: data.email,
      name: data.user_metadata?.name || data.email.split('@')[0],
      avatarUrl: data.user_metadata?.avatar_url,
      createdAt: data.created_at,
      isAdmin: !!data.app_metadata?.is_admin,
    };
    tokenStorage.setUser(user);
    return user;
  }

  async requestRecoveryLink(email: string): Promise<{ message: string }> {
    const data: any = await apiClient.post('/gotrue/recover', { email });
    return data;
  }
}
