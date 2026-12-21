export interface User {
  id: string; // UUID
  email: string;
  name: string;
  avatarUrl?: string;
  createdAt: string;
  isAdmin: boolean;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: User;
}
