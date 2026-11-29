import { useRef } from 'react';
import { AppContainer } from '../../core/di/container';
import { appStorage } from '../../core/storage/appStorage';
import { setApiAuthToken } from '../../data/datasources/httpClient';
import { UserProfile, WalletTransaction } from '../../domain/entities/commerce';
import { LoginInput, SignUpInput } from '../../domain/repositories/AuthRepository';

const TOKEN_KEY = 'qd_customer_token';
const USER_ID_KEY = 'qd_customer_user_id';
export const LOGGED_OUT_KEY = 'qd_logged_out';

export function useAuthController(params: {
  container: AppContainer;
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
  isRemoteMode: boolean;
  referralClaimed: boolean;
  setReferralClaimed: (val: boolean) => void;
  appendWalletTransaction: (tx: WalletTransaction) => void;
  setVegOnly: (veg: boolean) => void;
  selectAddressByHub: (hub: string) => void;
  onLoginHydrate?: (userId: string) => void;
  onLogoutCleanup: () => void;
  showToast: (msg: string) => void;
}) {
  const {
    container,
    user,
    setUser,
    isRemoteMode,
    referralClaimed,
    setReferralClaimed,
    appendWalletTransaction,
    setVegOnly,
    selectAddressByHub,
    onLoginHydrate,
    onLogoutCleanup,
    showToast,
  } = params;

  const isInitiallyLoggedOut = appStorage.getString(LOGGED_OUT_KEY) === '1';
  const backendUserIdRef = useRef<string>(
    isInitiallyLoggedOut ? '' : appStorage.getString(USER_ID_KEY) || 'usr-rohan',
  );

  const syncRemoteOtp = (
    payload: {
      phone: string;
      fullName?: string;
      email?: string;
      preferredHub?: string;
      authProvider?: string;
    },
    options?: {
      referralBonusCode?: string;
      hydrateAccount?: boolean;
    },
  ) => {
    if (!isRemoteMode || !payload.phone.trim()) {
      return;
    }
    container.api
      .verifyOtpLogin({ ...payload, otp: '1234' })
      .then(async res => {
        if (res.token) {
          setApiAuthToken(res.token);
          appStorage.setString(TOKEN_KEY, res.token);
        }
        if (res.user?.id) {
          backendUserIdRef.current = res.user.id;
          appStorage.setString(USER_ID_KEY, res.user.id);
          if (options?.referralBonusCode) {
            await container.api
              .topUpWallet({
                userId: res.user.id,
                amount: 50,
                title: `Sign Up Bonus · ${options.referralBonusCode}`,
                subtitle: 'Welcome wallet credit + 25 QuickCoins',
              })
              .catch(() => {});
          }
          setUser(prev => ({
            ...prev,
            fullName: res.user.fullName || prev.fullName,
            email: res.user.email || prev.email,
            walletBalance: Math.max(
              prev.walletBalance,
              res.user.walletBalance ?? 0,
            ),
            loyaltyCoins: Math.max(
              prev.loyaltyCoins,
              res.user.loyaltyCoins ?? 0,
            ),
            isPassMember:
              typeof res.user.isPassMember === 'boolean'
                ? res.user.isPassMember
                : prev.isPassMember,
          }));
          if (options?.hydrateAccount) {
            onLoginHydrate?.(res.user.id);
          }
        }
      })
      .catch(() => {});
  };

  const updateUserProfile = (patch: Partial<UserProfile>) => {
    setUser(prev => container.authUseCases.updateProfile(prev, patch));
    if (isRemoteMode && backendUserIdRef.current) {
      container.api
        .updateAuthProfile(backendUserIdRef.current, {
          fullName: patch.fullName,
          email: patch.email,
          preferredHub: patch.preferredHub,
          isPassMember: patch.isPassMember,
        })
        .catch(() => {});
    }
  };

  const loginUser = (input: LoginInput) => {
    appStorage.remove(LOGGED_OUT_KEY);
    const nextUser = container.authUseCases.login(user, input);
    setUser(nextUser);
    syncRemoteOtp(
      {
        phone: nextUser.phone,
        fullName: nextUser.fullName,
        email: nextUser.email,
        preferredHub: nextUser.preferredHub,
        authProvider: input.provider ?? 'mobile',
      },
      { hydrateAccount: true },
    );
    showToast(`Welcome back, ${nextUser.fullName.split(' ')[0]}!`);
  };

  const signUpUser = (input: SignUpInput) => {
    appStorage.remove(LOGGED_OUT_KEY);
    const result = container.authUseCases.signUp(user, input, referralClaimed);
    setUser(result.user);
    const referralCode = result.referralApplied
      ? input.referralCode?.trim().toUpperCase() ?? 'QUICKREF50'
      : undefined;
    syncRemoteOtp(
      {
        phone: result.user.phone,
        fullName: result.user.fullName,
        email: result.user.email,
        preferredHub: result.user.preferredHub,
        authProvider: 'mobile',
      },
      { referralBonusCode: referralCode, hydrateAccount: false },
    );

    if (result.referralApplied && referralCode) {
      setReferralClaimed(true);
      appendWalletTransaction({
        id: `wtx-signup-${Date.now()}`,
        title: `Sign Up Bonus · ${referralCode}`,
        subtitle: 'Welcome wallet credit + 25 QuickCoins',
        amount: 50,
        type: 'credit',
        date: 'Just now',
      });
    }

    if (typeof input.pureVeg === 'boolean') {
      setVegOnly(input.pureVeg);
    }
    if (input.preferredHub) {
      selectAddressByHub(input.preferredHub);
    }

    const firstName = result.user.fullName.split(' ')[0];
    showToast(
      result.referralApplied
        ? `Account created! ₹50 bonus added for ${firstName}`
        : `Welcome to QuickDrop, ${firstName}!`,
    );
    return { referralApplied: result.referralApplied };
  };

  const logout = () => {
    setApiAuthToken(null);
    appStorage.remove(TOKEN_KEY);
    appStorage.remove(USER_ID_KEY);
    appStorage.setString(LOGGED_OUT_KEY, '1');
    backendUserIdRef.current = '';
    setUser(prev => container.authUseCases.logout(prev));
    onLogoutCleanup();
    showToast('Signed out · Reloaded fresh guest storefront');
  };

  return {
    user,
    setUser,
    backendUserIdRef,
    updateUserProfile,
    loginUser,
    signUpUser,
    logout,
  };
}
