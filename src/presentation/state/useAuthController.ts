import { AppContainer } from '../../core/di/container';
import { UserProfile, WalletTransaction } from '../../domain/entities/commerce';
import { LoginInput, SignUpInput } from '../../domain/repositories/AuthRepository';

export function useAuthController(params: {
  container: AppContainer;
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
  referralClaimed: boolean;
  setReferralClaimed: (val: boolean) => void;
  appendWalletTransaction: (tx: WalletTransaction) => void;
  setVegOnly: (veg: boolean) => void;
  selectAddressByHub: (hub: string) => void;
  onLogoutCleanup: () => void;
  showToast: (msg: string) => void;
}) {
  const {
    container,
    user,
    setUser,
    referralClaimed,
    setReferralClaimed,
    appendWalletTransaction,
    setVegOnly,
    selectAddressByHub,
    onLogoutCleanup,
    showToast,
  } = params;

  const updateUserProfile = (patch: Partial<UserProfile>) => {
    setUser(prev => container.authUseCases.updateProfile(prev, patch));
  };

  const loginUser = (input: LoginInput) => {
    const nextUser = container.authUseCases.login(user, input);
    setUser(nextUser);
    showToast(`Welcome back, ${nextUser.fullName.split(' ')[0]}!`);
  };

  const signUpUser = (input: SignUpInput) => {
    const result = container.authUseCases.signUp(user, input, referralClaimed);
    setUser(result.user);

    if (result.referralApplied) {
      const code = input.referralCode?.trim().toUpperCase() ?? 'QUICKREF50';
      setReferralClaimed(true);
      appendWalletTransaction({
        id: `wtx-signup-${Date.now()}`,
        title: `Sign Up Bonus · ${code}`,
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
    setUser(prev => container.authUseCases.logout(prev));
    onLogoutCleanup();
    showToast('Signed out');
  };

  return {
    user,
    setUser,
    updateUserProfile,
    loginUser,
    signUpUser,
    logout,
  };
}
