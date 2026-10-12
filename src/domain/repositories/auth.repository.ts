import { AuthTokens, User } from '../entities/user.entity';

export interface IAuthRepository {
  signIn(email: string, password: string): Promise<AuthTokens>;
  signUp(email: string, password: string, name: string): Promise<AuthTokens>;
  signOut(): Promise<void>;
  getCurrentUser(): Promise<User>;
  requestRecoveryLink(email: string): Promise<{ message: string }>;
}
