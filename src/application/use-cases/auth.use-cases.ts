import { IAuthRepository } from '@/domain/repositories/auth.repository';

export class AuthUseCases {
  constructor(private readonly authRepo: IAuthRepository) {}

  async signIn(email: string, password: string) {
    return this.authRepo.signIn(email, password);
  }

  async signUp(email: string, password: string, name: string) {
    return this.authRepo.signUp(email, password, name);
  }

  async signOut() {
    return this.authRepo.signOut();
  }

  async getCurrentUser() {
    return this.authRepo.getCurrentUser();
  }

  async requestRecoveryLink(email: string) {
    return this.authRepo.requestRecoveryLink(email);
  }
}
