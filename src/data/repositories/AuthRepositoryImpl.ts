import { formatIndianPhone } from '../../core/utils';
import { AsyncResult, okResult } from '../../core/types/Result';
import { UserProfile } from '../../domain/entities/commerce';
import {
  AuthRepository,
  LoginInput,
  SignUpInput,
} from '../../domain/repositories/AuthRepository';
import { AuthRemoteDataSource } from '../datasources/RemoteDataSources';
import { AccountMapper } from '../models/AccountModel';

export class AuthRepositoryImpl implements AuthRepository {
  constructor(private readonly remoteDataSource: AuthRemoteDataSource) {}

  async getSession(): AsyncResult<UserProfile> {
    const model = await this.remoteDataSource.fetchCurrentSession();
    return okResult(AccountMapper.toUserEntity(model));
  }

  getInitialUser(): UserProfile {
    return AccountMapper.toUserEntity(this.remoteDataSource.getSeedUser());
  }

  login(currentUser: UserProfile, input: LoginInput): UserProfile {
    const cleanPhone = input.phone?.replace(/\D/g, '') || currentUser.phone;
    const cleanEmail = input.email?.trim() || currentUser.email;
    const cleanName =
      input.fullName?.trim() ||
      (currentUser.fullName && currentUser.fullName !== 'Guest Shopper'
        ? currentUser.fullName
        : 'Rohan Verma');

    return {
      ...currentUser,
      fullName: cleanName,
      phone: cleanPhone,
      email: cleanEmail,
      authProvider: input.provider ?? 'mobile',
      isLoggedIn: true,
    };
  }

  signUp(
    currentUser: UserProfile,
    input: SignUpInput,
    referralAlreadyClaimed: boolean,
  ): { user: UserProfile; referralApplied: boolean } {
    const normalizedCode = input.referralCode?.trim().toUpperCase() ?? '';
    const isValidReferral =
      normalizedCode === 'QUICKREF50' || normalizedCode === 'WELCOME50';
    const shouldAwardBonus = isValidReferral && !referralAlreadyClaimed;
    const cleanName = input.fullName.trim();
    const cleanPhone = input.phone.replace(/\D/g, '');
    const cleanEmail =
      input.email?.trim() ||
      `${cleanName.toLowerCase().replace(/\s+/g, '.')}@quickdrop.in`;

    return {
      user: {
        ...currentUser,
        fullName: cleanName,
        phone: cleanPhone,
        email: cleanEmail,
        preferredHub: input.preferredHub ?? currentUser.preferredHub,
        authProvider: 'mobile',
        joinedDate: 'Just now',
        isLoggedIn: true,
        walletBalance: shouldAwardBonus
          ? currentUser.walletBalance + 50
          : currentUser.walletBalance,
        loyaltyCoins:
          currentUser.loyaltyCoins + (shouldAwardBonus ? 25 : 10),
      },
      referralApplied: shouldAwardBonus,
    };
  }

  updateProfile(
    currentUser: UserProfile,
    patch: Partial<UserProfile>,
  ): UserProfile {
    return {
      ...currentUser,
      ...patch,
    };
  }

  logout(currentUser: UserProfile): UserProfile {
    return {
      ...currentUser,
      isLoggedIn: false,
    };
  }

  formatIndianPhone(raw: string): string {
    return formatIndianPhone(raw);
  }
}
