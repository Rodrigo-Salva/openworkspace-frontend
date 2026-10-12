import { create } from 'zustand';
import { User } from '@/domain/entities/user.entity';
import { container } from '@/infrastructure/container';
import { tokenStorage } from '@/infrastructure/storage/token-storage';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  initialize: () => Promise<void>;
  signIn: (email: string, pass: string) => Promise<void>;
  signUp: (email: string, pass: string, name: string) => Promise<void>;
  signOut: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  initialize: async () => {
    const token = tokenStorage.getAccessToken();
    if (!token) {
      set({ user: null, isAuthenticated: false, isLoading: false });
      return;
    }

    try {
      const user = await container.auth.getCurrentUser();
      set({ user, isAuthenticated: true, isLoading: false });
    } catch {
      tokenStorage.clear();
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },

  signIn: async (email, password) => {
    set({ isLoading: true });
    try {
      const tokens = await container.auth.signIn(email, password);
      set({ user: tokens.user, isAuthenticated: true, isLoading: false });
    } catch (err) {
      set({ isLoading: false });
      throw err;
    }
  },

  signUp: async (email, password, name) => {
    set({ isLoading: true });
    try {
      const tokens = await container.auth.signUp(email, password, name);
      set({ user: tokens.user, isAuthenticated: true, isLoading: false });
    } catch (err) {
      set({ isLoading: false });
      throw err;
    }
  },

  signOut: async () => {
    await container.auth.signOut();
    set({ user: null, isAuthenticated: false });
  },
}));
