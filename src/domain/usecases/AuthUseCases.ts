import { UserProfile } from '../entities/commerce';
import {
  AuthRepository,
  LoginInput,
  SignUpInput,
} from '../repositories/AuthRepository';

export class AuthUseCases {
  constructor(private readonly authRepo: AuthRepository) {}

  getSession() {
    return this.authRepo.getSession();
  }

  getInitialUser() {
    return this.authRepo.getInitialUser();
  }

  login(currentUser: UserProfile, input: LoginInput) {
    return this.authRepo.login(currentUser, input);
  }

  signUp(
    currentUser: UserProfile,
    input: SignUpInput,
    referralAlreadyClaimed: boolean,
  ) {
    return this.authRepo.signUp(currentUser, input, referralAlreadyClaimed);
  }

  updateProfile(currentUser: UserProfile, patch: Partial<UserProfile>) {
    return this.authRepo.updateProfile(currentUser, patch);
  }

  logout(currentUser: UserProfile) {
    return this.authRepo.logout(currentUser);
  }

  formatIndianPhone(raw: string) {
    return this.authRepo.formatIndianPhone(raw);
  }
}
