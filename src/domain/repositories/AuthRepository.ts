import { AsyncResult } from '../../core/types/Result';
import { UserProfile } from '../entities/commerce';

export interface LoginInput {
  fullName?: string;
  phone?: string;
  email?: string;
  provider?: 'mobile' | 'email' | 'google';
}

export interface SignUpInput {
  fullName: string;
  phone: string;
  email?: string;
  preferredHub?: string;
  referralCode?: string;
  pureVeg?: boolean;
}

export interface AuthRepository {
  getSession(userId?: string): AsyncResult<UserProfile>;
  getGuestUser(): UserProfile;
  login(currentUser: UserProfile, input: LoginInput): UserProfile;
  signUp(
    currentUser: UserProfile,
    input: SignUpInput,
    referralAlreadyClaimed: boolean,
  ): { user: UserProfile; referralApplied: boolean };
  updateProfile(currentUser: UserProfile, patch: Partial<UserProfile>): UserProfile;
  logout(currentUser: UserProfile): UserProfile;
  formatIndianPhone(raw: string): string;
}
