import { formatIndianPhone } from '../../core/utils';
import { NetworkError } from '../../core/errors/AppError';
import { AsyncResult, errResult, okResult } from '../../core/types/Result';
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

  async getSession(userId?: string): AsyncResult<UserProfile> {
    try {
      const model = await this.remoteDataSource.fetchCurrentSession(userId);
      return okResult(AccountMapper.toUserEntity(model), 'backend_api');
    } catch (err) {
      return errResult(
        new NetworkError(
          err instanceof Error ? err.message : 'Failed to fetch user session',
        ),
        'backend_api',
      );
    }
  }

  getGuestUser(): UserProfile {
    return {
      fullName: 'Guest Shopper',
      phone: '',
      email: '',
      walletBalance: 0,
      loyaltyCoins: 0,
      isPassMember: false,
      isLoggedIn: false,
      preferredHub: '',
      authProvider: 'mobile',
    };
  }

  login(currentUser: UserProfile, input: LoginInput): UserProfile {
    const cleanPhone = input.phone?.replace(/\D/g, '') || currentUser.phone;
    const cleanEmail = input.email?.trim() || currentUser.email;
    const derivedFromEmail = cleanEmail
      ? cleanEmail
          .split('@')[0]
          .split(/[._-]+/)
          .filter(Boolean)
          .map(s => s.charAt(0).toUpperCase() + s.slice(1))
          .join(' ')
      : '';
    const cleanName =
      input.fullName?.trim() ||
      (currentUser.fullName && currentUser.fullName !== 'Guest Shopper'
        ? currentUser.fullName
        : derivedFromEmail || 'QuickDrop Member');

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

  logout(_currentUser: UserProfile): UserProfile {
    return this.getGuestUser();
  }

  formatIndianPhone(raw: string): string {
    return formatIndianPhone(raw);
  }
}
