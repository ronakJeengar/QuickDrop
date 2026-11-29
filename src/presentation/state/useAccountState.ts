import { useCallback, useMemo, useState } from 'react';
import { AppContainer } from '../../core/di/container';
import { mapBackendWalletTxToMobile } from '../../data/mappers/backendMappers';
import {
  Address,
  CartItem,
  DailyReward,
  DeliverySubscription,
  NotificationPrefs,
  Product,
  ShoppingList,
  SubscriptionFrequency,
  SupportTicket,
  UserProfile,
  WalletTransaction,
} from '../../domain/entities/commerce';
import {
  CreateAddressInput,
  CreateSupportTicketInput,
} from '../../domain/repositories/AccountRepository';

export function useAccountState(params: {
  container: AppContainer;
  products: Product[];
  dailyRewards: DailyReward[];
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
  isRemoteMode: boolean;
  backendUserId?: string;
  cartItems: CartItem[];
  setCartItems: React.Dispatch<React.SetStateAction<CartItem[]>>;
  onListAddedToCart?: () => void;
  showToast: (msg: string) => void;
}) {
  const {
    container,
    products,
    dailyRewards,
    user,
    setUser,
    isRemoteMode,
    backendUserId = 'usr-rohan',
    cartItems,
    setCartItems,
    onListAddedToCart,
    showToast,
  } = params;

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>('');
  const [walletTransactions, setWalletTransactions] = useState<
    WalletTransaction[]
  >([]);
  const [referralClaimed, setReferralClaimed] = useState(false);
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>([]);
  const [notificationPrefs, setNotificationPrefs] = useState<NotificationPrefs>(
    {
      orderUpdates: true,
      dealAlerts: true,
      whatsappUpdates: false,
    },
  );
  const [shoppingLists, setShoppingLists] = useState<ShoppingList[]>([]);
  const [subscriptions, setSubscriptions] = useState<DeliverySubscription[]>(
    [],
  );
  const [dailyRewardClaimed, setDailyRewardClaimed] = useState(false);
  const [claimedReward, setClaimedReward] = useState<DailyReward | null>(null);

  const selectedAddress = useMemo(
    () =>
      addresses.find(a => a.id === selectedAddressId) ??
      addresses.find(a => a.isDefault) ??
      addresses[0] ??
      null,
    [addresses, selectedAddressId],
  );

  const selectAddress = (id: string) => {
    setSelectedAddressId(id);
    setAddresses(prev =>
      prev.map(addr => ({ ...addr, isDefault: addr.id === id })),
    );
    const picked = addresses.find(addr => addr.id === id);
    if (picked) {
      showToast(`Delivering to ${picked.label} (${picked.etaMins} mins)`);
    }
  };

  const selectAddressByHub = (hubArea: string) => {
    const areaPrefix = hubArea.split(',')[0].toLowerCase();
    const matched = addresses.find(a =>
      a.area.toLowerCase().includes(areaPrefix),
    );
    if (matched) {
      setSelectedAddressId(matched.id);
    }
  };

  const addAddress = (input: CreateAddressInput) => {
    const newAddr = container.accountUseCases.createAddress(input);
    setAddresses(prev => [
      newAddr,
      ...prev.map(addr => ({ ...addr, isDefault: false })),
    ]);
    setSelectedAddressId(newAddr.id);
    if (isRemoteMode) {
      container.api
        .saveAddress({
          id: newAddr.id,
          userId: backendUserId,
          label: newAddr.label,
          flatDetails: newAddr.flatDetails,
          landmark: newAddr.landmark ?? null,
          area: newAddr.area,
          etaMins: newAddr.etaMins,
          isDefault: true,
        })
        .catch(() => {});
    }
    showToast(`${input.label} address saved`);
  };

  const deleteAddress = (id: string) => {
    if (addresses.length <= 1) {
      showToast('Keep at least one delivery address');
      return;
    }
    const remaining = addresses.filter(addr => addr.id !== id);
    if (remaining.length === addresses.length) {
      return;
    }
    if (selectedAddressId === id) {
      const nextId = remaining[0].id;
      setSelectedAddressId(nextId);
      setAddresses(
        remaining.map(addr => ({ ...addr, isDefault: addr.id === nextId })),
      );
    } else {
      setAddresses(remaining);
    }
    if (isRemoteMode) {
      container.api.deleteAddress(backendUserId, id).catch(() => {});
    }
    showToast('Address removed');
  };

  const appendWalletTransaction = (tx: WalletTransaction) => {
    setWalletTransactions(prev => [tx, ...prev]);
  };

  const topUpWallet = (amount: number) => {
    if (amount <= 0) {
      return;
    }
    setUser(prev => ({ ...prev, walletBalance: prev.walletBalance + amount }));
    appendWalletTransaction({
      id: `wtx-${Date.now()}`,
      title: `Added ₹${amount} to QuickDrop Cash`,
      subtitle: 'Instant UPI top-up',
      amount,
      type: 'credit',
      date: 'Just now',
    });
    if (isRemoteMode) {
      container.api
        .topUpWallet({
          userId: backendUserId,
          amount,
          title: `Added ₹${amount} to QuickDrop Cash`,
          subtitle: 'Verified UPI top-up',
        })
        .catch(() => {});
    }
    showToast(`₹${amount} added to QuickDrop Cash`);
  };

  const claimReferralBonus = () => {
    if (referralClaimed) {
      showToast('Referral code QUICKREF50 already claimed');
      return;
    }
    setReferralClaimed(true);
    setUser(prev => ({ ...prev, walletBalance: prev.walletBalance + 50 }));
    appendWalletTransaction({
      id: `wtx-${Date.now()}`,
      title: 'Referral Bonus · QUICKREF50',
      subtitle: 'Reward credited to QuickDrop Cash',
      amount: 50,
      type: 'credit',
      date: 'Just now',
    });
    if (isRemoteMode) {
      container.api
        .topUpWallet({
          userId: backendUserId,
          amount: 50,
          title: 'Referral Bonus · QUICKREF50',
          subtitle: 'Reward credited to QuickDrop Cash',
        })
        .catch(() => {});
    }
    showToast('₹50 referral bonus credited to Wallet!');
  };

  const togglePassMembership = (passPrice: number) => {
    const enabling = !user.isPassMember;
    setUser(prev => ({ ...prev, isPassMember: enabling }));
    if (enabling) {
      appendWalletTransaction({
        id: `wtx-${Date.now()}`,
        title: 'QuickDrop Pass Activated (1 Month)',
        subtitle: `Plan fee ₹${passPrice} · Free delivery ₹99+`,
        amount: passPrice,
        type: 'debit',
        date: 'Just now',
      });
      showToast('QuickDrop Pass activated! Free delivery ₹99+');
    } else {
      showToast('QuickDrop Pass auto-renewal paused');
    }
    if (isRemoteMode) {
      container.api
        .updateAuthProfile(backendUserId, { isPassMember: enabling })
        .catch(() => {});
    }
  };

  const createSupportTicket = (input: CreateSupportTicketInput) => {
    const ticket = container.accountUseCases.createSupportTicket(input);
    setSupportTickets(prev => [ticket, ...prev]);
    if (isRemoteMode) {
      container.api
        .createSupportTicket({
          orderNumber: input.orderNumber,
          customerName: user.fullName,
          issueType: input.issueType,
          message: input.message,
        })
        .then(serverTicket => {
          setSupportTickets(prev =>
            prev.map(t =>
              t.id === ticket.id
                ? {
                    ...t,
                    id: serverTicket.id,
                    status: serverTicket.status,
                    createdAt: serverTicket.createdAt,
                  }
                : t,
            ),
          );
        })
        .catch(() => {});
    }
    showToast(`Support ticket ${ticket.id} created`);
    return ticket;
  };

  const toggleNotificationPref = (key: keyof NotificationPrefs) => {
    setNotificationPrefs(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const addListToCart = (listId: string) => {
    const list = shoppingLists.find(l => l.id === listId);
    if (!list) {
      return;
    }
    setCartItems(
      prev =>
        container.cartUseCases.addItemsBatchWithStock(
          prev,
          products,
          list.items,
        ).nextItems,
    );
    onListAddedToCart?.();
    showToast(`Added ${list.title} (${list.items.length} items)`);
  };

  const saveCartAsList = (title: string) => {
    if (cartItems.length === 0) {
      return;
    }
    const cleanTitle =
      title.trim() || `My QuickList (${shoppingLists.length + 1})`;
    const newList: ShoppingList = {
      id: `list-${Date.now()}`,
      title: cleanTitle,
      emoji: '📝',
      subtitle: `${cartItems.length} saved items`,
      items: cartItems.map(i => ({ ...i })),
    };
    setShoppingLists(prev => [newList, ...prev]);
    if (isRemoteMode) {
      container.api
        .saveShoppingList({ ...newList, userId: backendUserId })
        .catch(() => {});
    }
    showToast(`Saved "${cleanTitle}"`);
  };

  const subscribeProduct = (
    productId: string,
    variantId: string,
    frequency: SubscriptionFrequency,
  ) => {
    const product = products.find(p => p.id === productId);
    const existing = subscriptions.find(
      s => s.productId === productId && s.variantId === variantId,
    );
    if (existing) {
      const updated = { ...existing, frequency, paused: false };
      setSubscriptions(prev =>
        prev.map(s => (s.id === existing.id ? updated : s)),
      );
      if (isRemoteMode) {
        container.api
          .saveSubscription({ ...updated, userId: backendUserId })
          .catch(() => {});
      }
      showToast(
        `Updated ${product?.name ?? 'item'} subscription (${frequency})`,
      );
      return;
    }
    const sub: DeliverySubscription = {
      id: `sub-${Date.now()}`,
      productId,
      variantId,
      frequency,
      slotLabel: '7:00 AM Morning Drop',
      paused: false,
      nextDelivery: 'Tomorrow, 7:00 AM',
    };
    setSubscriptions(prev => [sub, ...prev]);
    if (isRemoteMode) {
      container.api
        .saveSubscription({ ...sub, userId: backendUserId })
        .catch(() => {});
    }
    showToast(`Subscribed ${product?.name ?? 'item'} (${frequency} · 7 AM)`);
  };

  const toggleSubscriptionPause = (subId: string) => {
    const target = subscriptions.find(s => s.id === subId);
    setSubscriptions(prev =>
      prev.map(s => (s.id === subId ? { ...s, paused: !s.paused } : s)),
    );
    if (isRemoteMode && target) {
      container.api
        .saveSubscription({
          ...target,
          paused: !target.paused,
          userId: backendUserId,
        })
        .catch(() => {});
    }
  };

  const cancelSubscription = (subId: string) => {
    setSubscriptions(prev => prev.filter(s => s.id !== subId));
    if (isRemoteMode) {
      container.api.deleteSubscription(backendUserId, subId).catch(() => {});
    }
    showToast('Subscription cancelled');
  };

  const claimDailyReward = (rewardId?: string) => {
    if (dailyRewardClaimed) {
      showToast('Today’s reward already claimed!');
      return;
    }
    const reward =
      dailyRewards.find(r => r.id === rewardId) ?? dailyRewards[0];
    if (!reward) {
      showToast('Rewards are loading from server, please wait');
      return;
    }
    setDailyRewardClaimed(true);
    setClaimedReward(reward);
    if (reward.type === 'cash') {
      setUser(prev => ({
        ...prev,
        walletBalance: prev.walletBalance + reward.amount,
      }));
      appendWalletTransaction({
        id: `wtx-${Date.now()}`,
        title: `Daily Drop Reward · ${reward.title}`,
        subtitle: 'Scratch & Win credit',
        amount: reward.amount,
        type: 'credit',
        date: 'Just now',
      });
    } else {
      setUser(prev => ({
        ...prev,
        loyaltyCoins: prev.loyaltyCoins + reward.amount,
      }));
    }
    if (isRemoteMode) {
      container.api
        .claimDailyReward(backendUserId, reward.id)
        .then(res => {
          setUser(prev => ({
            ...prev,
            walletBalance: res.walletBalance,
            loyaltyCoins: res.loyaltyCoins,
          }));
          if (res.transaction) {
            const mapped = mapBackendWalletTxToMobile(res.transaction);
            setWalletTransactions(prev => [
              mapped,
              ...prev.filter(
                tx => !tx.id.startsWith('wtx-') || tx.id === mapped.id,
              ),
            ]);
          }
        })
        .catch(() => {});
    }
    showToast(`Won ${reward.title}!`);
  };

  const resetAccountState = useCallback(() => {
    setAddresses([]);
    setSelectedAddressId('');
    setWalletTransactions([]);
    setReferralClaimed(false);
    setSupportTickets([]);
    setNotificationPrefs({
      orderUpdates: true,
      dealAlerts: true,
      whatsappUpdates: false,
    });
    setShoppingLists([]);
    setSubscriptions([]);
    setDailyRewardClaimed(false);
    setClaimedReward(null);
  }, []);

  return {
    addresses,
    setAddresses,
    selectedAddress,
    selectAddress,
    selectAddressByHub,
    addAddress,
    deleteAddress,
    walletTransactions,
    setWalletTransactions,
    appendWalletTransaction,
    topUpWallet,
    referralClaimed,
    setReferralClaimed,
    claimReferralBonus,
    togglePassMembership,
    supportTickets,
    setSupportTickets,
    createSupportTicket,
    notificationPrefs,
    toggleNotificationPref,
    shoppingLists,
    setShoppingLists,
    addListToCart,
    saveCartAsList,
    subscriptions,
    setSubscriptions,
    subscribeProduct,
    toggleSubscriptionPause,
    cancelSubscription,
    dailyRewardClaimed,
    claimedReward,
    claimDailyReward,
    resetAccountState,
  };
}
