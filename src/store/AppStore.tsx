import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  API_RUNTIME_CONFIG,
  ApiDataMode,
  ApiSyncStatus,
  configureApiRuntime,
} from '../core/config/apiConfig';
import { AppContainer, createAppContainer } from '../core/di/container';
import { appStorage } from '../core/storage/appStorage';
import { setApiAuthToken } from '../data/datasources/httpClient';
import { HttpQuickDropApi } from '../data/datasources/HttpQuickDropApi';
import {
  mapBackendAddressToMobile,
  mapBackendBannerToMobile,
  mapBackendCategoryToMobile,
  mapBackendCollectionToMobile,
  mapBackendComboToMobile,
  mapBackendCouponToMobile,
  mapBackendDarkStoreToMobile,
  mapBackendOrderToMobile,
  mapBackendProductToMobile,
  mapBackendShoppingListToMobile,
  mapBackendStorefrontConfigToMobile,
  mapBackendSubscriptionToMobile,
  mapBackendTicketToMobile,
  mapBackendWalletTxToMobile,
} from '../data/mappers/backendMappers';
import {
  Address,
  AddressLabel,
  AuthMode,
  CartItem,
  CartTotals,
  Category,
  ComboBundle,
  Coupon,
  DailyReward,
  DarkStore,
  DeliverySlotOption,
  DeliverySubscription,
  MainTab,
  NotificationPrefs,
  Order,
  PaymentMethodId,
  PaymentOption,
  Product,
  PromoBanner,
  ShoppingList,
  SubscriptionFrequency,
  StoreCollection,
  StorefrontConfig,
  SupportTicket,
  UserProfile,
  WalletTransaction,
} from '../domain/entities/commerce';
import {
  ToastProvider,
  useAccountState,
  useAuthController,
  useCartController,
  useCatalogState,
  useNavigationState,
  useOrdersController,
  useToastDispatch,
} from '../presentation/state';

export interface AppStoreValue {
  activeTab: MainTab;
  setActiveTab: (tab: MainTab) => void;
  selectedCategoryId: string;
  openCategory: (categoryId: string) => void;
  setSelectedCategoryId: (categoryId: string) => void;
  isSearchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  recentSearches: string[];
  addRecentSearch: (term: string) => void;
  clearRecentSearches: () => void;
  isCartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  activeTrackingOrderId: string | null;
  setActiveTrackingOrderId: (id: string | null) => void;
  detailProduct: Product | null;
  setDetailProduct: (product: Product | null) => void;
  isAddressModalOpen: boolean;
  setAddressModalOpen: (open: boolean) => void;
  isCouponModalOpen: boolean;
  setCouponModalOpen: (open: boolean) => void;
  isAuthModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  authModalMode: AuthMode;
  setAuthModalMode: (mode: AuthMode) => void;
  openAuthModal: (mode?: AuthMode) => void;
  isFavoritesModalOpen: boolean;
  setFavoritesModalOpen: (open: boolean) => void;
  isWalletModalOpen: boolean;
  setWalletModalOpen: (open: boolean) => void;
  isPassModalOpen: boolean;
  setPassModalOpen: (open: boolean) => void;
  isSupportModalOpen: boolean;
  setSupportModalOpen: (open: boolean) => void;
  categories: Category[];
  banners: PromoBanner[];
  bundles: ComboBundle[];
  coupons: Coupon[];
  products: Product[];
  darkStores: DarkStore[];
  collections: StoreCollection[];
  storefrontConfig: StorefrontConfig;
  deliverySlots: DeliverySlotOption[];
  paymentOptions: PaymentOption[];
  activeDarkStore: DarkStore | null;
  isCatalogLoading: boolean;
  apiSyncError: string | null;
  apiMode: ApiDataMode;
  setApiMode: (mode: ApiDataMode) => void;
  apiBaseUrl: string;
  setApiBaseUrl: (url: string) => void;
  apiSyncStatus: ApiSyncStatus;
  syncWithBackend: (options?: { silent?: boolean }) => Promise<boolean>;
  api: HttpQuickDropApi;
  cartItems: CartItem[];
  totals: CartTotals;
  getItemQuantity: (productId: string, variantId?: string) => number;
  addToCart: (productId: string, variantId?: string, quantity?: number) => void;
  setCartItemQuantity: (
    productId: string,
    variantId: string,
    quantity: number,
  ) => void;
  decrementFromCart: (productId: string, variantId?: string) => void;
  clearCart: () => void;
  appliedCouponCode: string | null;
  applyCoupon: (code: string) => void;
  removeCoupon: () => void;
  selectedTip: number;
  setSelectedTip: (tip: number) => void;
  deliveryNote: string;
  setDeliveryNote: (note: string) => void;
  selectedSlotId: string;
  setSelectedSlotId: (slotId: string) => void;
  selectedPaymentMethod: PaymentMethodId;
  setSelectedPaymentMethod: (method: PaymentMethodId) => void;
  addresses: Address[];
  selectedAddress: Address | null;
  selectAddress: (id: string) => void;
  addAddress: (input: {
    label: AddressLabel;
    flatDetails: string;
    landmark?: string;
    area: string;
  }) => void;
  deleteAddress: (id: string) => void;
  orders: Order[];
  isPlacingOrder: boolean;
  activeTrackingOrder: Order | null;
  placeOrder: () => Order | null;
  advanceOrderStage: (orderId: string) => void;
  cancelOrder: (orderId: string, reason?: string) => void;
  rateOrder: (orderId: string, stars: number) => void;
  sendRiderMessage: (orderId: string, text: string) => void;
  updateOrderDeliveryNote: (orderId: string, note: string) => void;
  addPostOrderTip: (orderId: string, tipAmount: number) => void;
  reorderOrder: (order: Order) => void;
  user: UserProfile;
  updateUserProfile: (patch: Partial<UserProfile>) => void;
  loginUser: (input: {
    fullName?: string;
    phone?: string;
    email?: string;
    provider?: 'mobile' | 'email' | 'google';
  }) => void;
  signUpUser: (input: {
    fullName: string;
    phone: string;
    email?: string;
    preferredHub?: string;
    referralCode?: string;
    pureVeg?: boolean;
  }) => { referralApplied: boolean };
  logout: () => void;
  vegOnly: boolean;
  setVegOnly: (veg: boolean) => void;
  noCarryBag: boolean;
  setNoCarryBag: (val: boolean) => void;
  favoriteIds: string[];
  toggleFavorite: (productId: string) => void;
  isFavorite: (productId: string) => boolean;
  walletTransactions: WalletTransaction[];
  topUpWallet: (amount: number) => void;
  referralClaimed: boolean;
  claimReferralBonus: () => void;
  togglePassMembership: () => void;
  supportTickets: SupportTicket[];
  createSupportTicket: (input: {
    orderNumber: string;
    issueType: string;
    message: string;
  }) => SupportTicket;
  notificationPrefs: NotificationPrefs;
  toggleNotificationPref: (key: keyof NotificationPrefs) => void;
  showToast: (msg: string) => void;
  addComboToCart: (comboId: string) => void;
  notifyMeIds: string[];
  toggleNotifyMe: (productId: string) => void;
  redeemCoins: boolean;
  setRedeemCoins: (val: boolean) => void;
  isGiftOrder: boolean;
  setIsGiftOrder: (val: boolean) => void;
  giftMessage: string;
  setGiftMessage: (msg: string) => void;
  invoiceOrder: Order | null;
  setInvoiceOrder: (order: Order | null) => void;
  recentlyViewedIds: string[];
  savedForLater: CartItem[];
  saveForLater: (productId: string, variantId: string) => void;
  moveSavedToCart: (productId: string, variantId: string) => void;
  shoppingLists: ShoppingList[];
  addListToCart: (listId: string) => void;
  saveCartAsList: (title: string) => void;
  subscriptions: DeliverySubscription[];
  subscribeProduct: (
    productId: string,
    variantId: string,
    frequency: SubscriptionFrequency,
  ) => void;
  toggleSubscriptionPause: (subId: string) => void;
  cancelSubscription: (subId: string) => void;
  dailyRewardClaimed: boolean;
  claimedReward: DailyReward | null;
  claimDailyReward: (rewardId?: string) => void;
  isListsModalOpen: boolean;
  setListsModalOpen: (open: boolean) => void;
  isSubscriptionsModalOpen: boolean;
  setSubscriptionsModalOpen: (open: boolean) => void;
  isRewardsModalOpen: boolean;
  setRewardsModalOpen: (open: boolean) => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
}

const AppStoreContext = createContext<AppStoreValue | null>(null);

interface AppStoreProviderProps {
  children: React.ReactNode;
  container?: AppContainer;
  initialApiMode?: ApiDataMode;
}

export function AppStoreProvider({
  children,
  container,
  initialApiMode = API_RUNTIME_CONFIG.mode,
}: AppStoreProviderProps) {
  return (
    <ToastProvider>
      <AppStoreInner
        injectedContainer={container}
        initialApiMode={initialApiMode}>
        {children}
      </AppStoreInner>
    </ToastProvider>
  );
}

function AppStoreInner({
  children,
  injectedContainer,
  initialApiMode,
}: {
  children: React.ReactNode;
  injectedContainer?: AppContainer;
  initialApiMode: ApiDataMode;
}) {
  const showToast = useToastDispatch();
  const [apiMode, setApiModeState] = useState<ApiDataMode>(initialApiMode);
  const [apiBaseUrl, setApiBaseUrlState] = useState<string>(
    API_RUNTIME_CONFIG.baseUrl,
  );
  const [apiSyncStatus, setApiSyncStatus] = useState<ApiSyncStatus>('idle');
  const [isCatalogLoading, setIsCatalogLoading] = useState<boolean>(true);
  const [apiSyncError, setApiSyncError] = useState<string | null>(null);

  const container = useMemo(
    () => injectedContainer ?? createAppContainer(apiMode),
    [injectedContainer, apiMode],
  );

  const isRemoteMode = true;

  const setApiMode = useCallback(
    (nextMode: ApiDataMode) => {
      configureApiRuntime({ mode: nextMode });
      setApiModeState(nextMode);
      showToast('Live PostgreSQL API mode active');
    },
    [showToast],
  );

  const setApiBaseUrl = useCallback(
    (url: string) => {
      const clean = url.trim().replace(/\/+$/, '');
      if (!clean) {
        return;
      }
      configureApiRuntime({ baseUrl: clean });
      appStorage.setString('qd_api_base_url', clean);
      setApiBaseUrlState(clean);
      showToast(`Backend URL updated: ${clean}`);
    },
    [showToast],
  );

  useEffect(() => {
    const savedToken = appStorage.getString('qd_customer_token');
    if (savedToken) {
      setApiAuthToken(savedToken);
    }
    const savedUrl = appStorage.getString('qd_api_base_url');
    if (savedUrl) {
      configureApiRuntime({ baseUrl: savedUrl });
      setApiBaseUrlState(savedUrl);
    }
  }, []);

  const catalogState = useCatalogState(container, showToast);
  const navState = useNavigationState('');

  useEffect(() => {
    if (!navState.selectedCategoryId && catalogState.categories[0]?.id) {
      navState.setSelectedCategoryId(catalogState.categories[0].id);
    }
  }, [catalogState.categories, navState]);

  const [user, setUser] = useState<UserProfile>(() =>
    container.authUseCases.getGuestUser(),
  );

  const deliverySlots = catalogState.storefrontConfig.deliverySlots;
  const paymentOptions = catalogState.storefrontConfig.paymentOptions;

  const [hubSurgeFee, setHubSurgeFee] = useState(0);

  const cartState = useCartController({
    container,
    products: catalogState.products,
    coupons: catalogState.coupons,
    bundles: catalogState.bundles,
    pricing: catalogState.storefrontConfig.pricing,
    freeGiftTiers: catalogState.storefrontConfig.freeGiftTiers,
    defaultSlotId: deliverySlots[0]?.id ?? 'slot-express',
    isPassMember: user.isPassMember,
    loyaltyCoins: user.loyaltyCoins,
    surgeFee: hubSurgeFee,
    showToast,
  });

  const accountState = useAccountState({
    container,
    products: catalogState.products,
    dailyRewards: catalogState.storefrontConfig.dailyRewards,
    user,
    setUser,
    isRemoteMode,
    cartItems: cartState.cartItems,
    setCartItems: cartState.setCartItems,
    onListAddedToCart: () => {
      navState.setListsModalOpen(false);
      navState.setCartOpen(true);
    },
    showToast,
  });

  const activeDarkStore = useMemo(() => {
    if (catalogState.darkStores.length === 0) {
      return null;
    }
    const areaFirst = (accountState.selectedAddress?.area ?? '')
      .split(',')[0]
      .trim()
      .toLowerCase();
    if (!areaFirst) {
      return catalogState.darkStores[0];
    }
    return (
      catalogState.darkStores.find(s =>
        s.name.toLowerCase().includes(areaFirst),
      ) ?? catalogState.darkStores[0]
    );
  }, [catalogState.darkStores, accountState.selectedAddress]);

  useEffect(() => {
    const fee =
      activeDarkStore && activeDarkStore.isOpen ? activeDarkStore.surgeFee : 0;
    setHubSurgeFee(fee);
  }, [activeDarkStore]);

  const {
    resetCatalogState,
    replaceCatalogFromApi,
    setVegOnly,
  } = catalogState;
  const {
    resetCartState,
    setCartItems,
    cartItems,
    setRedeemCoins,
  } = cartState;
  const {
    resetAccountState,
    setAddresses,
    setWalletTransactions,
    setShoppingLists,
    setSubscriptions,
    setSupportTickets,
  } = accountState;

  const setOrdersRef = useRef<React.Dispatch<React.SetStateAction<Order[]>> | null>(
    null,
  );
  const cartHydratedRef = useRef(false);
  const syncWithBackendRef = useRef<
    | ((options?: {
        silent?: boolean;
        guestReset?: boolean;
        userIdOverride?: string;
      }) => Promise<boolean>)
    | null
  >(null);

  const authController = useAuthController({
    container,
    user,
    setUser,
    isRemoteMode,
    referralClaimed: accountState.referralClaimed,
    setReferralClaimed: accountState.setReferralClaimed,
    appendWalletTransaction: accountState.appendWalletTransaction,
    setVegOnly,
    selectAddressByHub: accountState.selectAddressByHub,
    onLoginHydrate: userId => {
      syncWithBackendRef.current
        ?.({ silent: true, userIdOverride: userId })
        .catch(() => {});
    },
    onLogoutCleanup: () => {
      cartHydratedRef.current = false;
      setRedeemCoins(false);
      resetCartState();
      resetAccountState();
      setOrdersRef.current?.([]);
      resetCatalogState();
      navState.closeAllOverlays();
      navState.setAuthModalMode('login');
      navState.setSelectedCategoryId('');
      navState.setActiveTab('home');
      navState.setIsDarkMode(false);
      setIsCatalogLoading(true);
      syncWithBackendRef.current
        ?.({ silent: true, guestReset: true })
        .catch(() => {});
    },
    showToast,
  });

  const ordersState = useOrdersController({
    container,
    isRemoteMode,
    backendUserId: authController.backendUserIdRef.current,
    products: catalogState.products,
    deliverySlots,
    cartItems: cartState.cartItems,
    setCartItems: cartState.setCartItems,
    totals: cartState.totals,
    selectedAddress: accountState.selectedAddress,
    selectedSlotId: cartState.selectedSlotId,
    selectedPaymentMethod: cartState.selectedPaymentMethod,
    appliedCouponCode: cartState.appliedCouponCode,
    setAppliedCouponCode: cartState.setAppliedCouponCode,
    deliveryNote: cartState.deliveryNote,
    noCarryBag: cartState.noCarryBag,
    redeemCoins: cartState.redeemCoins,
    isGiftOrder: cartState.isGiftOrder,
    giftMessage: cartState.giftMessage,
    user,
    setUser,
    deductStock: catalogState.deductStock,
    restoreStock: catalogState.restoreStock,
    appendWalletTransaction: accountState.appendWalletTransaction,
    clearCart: cartState.clearCart,
    activeTrackingOrderId: navState.activeTrackingOrderId,
    onSyncTrackingOrderId: (prevId, nextId) => {
      navState.setActiveTrackingOrderId(curr =>
        curr === prevId ? nextId : curr,
      );
    },
    onOrderPlaced: orderId => {
      navState.setCartOpen(false);
      navState.setSearchOpen(false);
      navState.setDetailProductId(null);
      navState.setActiveTrackingOrderId(orderId);
      navState.setActiveTab('orders');
    },
    onReorderOpened: () => {
      navState.setActiveTrackingOrderId(null);
      navState.setInvoiceOrder(null);
      navState.setCartOpen(true);
    },
    showToast,
  });

  const { setOrders, activeTrackingOrder } = ordersState;
  setOrdersRef.current = setOrders;
  const currentBackendUserId = authController.backendUserIdRef.current;

  const syncWithBackend = useCallback(
    async (options?: {
      silent?: boolean;
      guestReset?: boolean;
      userIdOverride?: string;
    }): Promise<boolean> => {
      setApiSyncStatus('syncing');
      setApiSyncError(null);
      const effectiveUserId = options?.guestReset
        ? ''
        : (options?.userIdOverride ?? currentBackendUserId);
      const shouldLoadUserScope = Boolean(effectiveUserId);
      try {
        const [
          homeRes,
          couponsRes,
          ordersRes,
          profileRes,
          addressesRes,
          walletTxRes,
          listsRes,
          subsRes,
          cartRes,
          ticketsRes,
        ] = await Promise.all([
          container.api.getHomeCatalog(),
          container.api.getCoupons().catch(() => []),
          shouldLoadUserScope
            ? container.api.listUserOrders({ userId: effectiveUserId })
            : Promise.resolve([]),
          shouldLoadUserScope
            ? container.api.getAuthProfile(effectiveUserId).catch(() => null)
            : Promise.resolve(null),
          shouldLoadUserScope
            ? container.api.listAddresses(effectiveUserId).catch(() => [])
            : Promise.resolve([]),
          shouldLoadUserScope
            ? container.api
                .listWalletTransactions(effectiveUserId)
                .catch(() => [])
            : Promise.resolve([]),
          shouldLoadUserScope
            ? container.api.listShoppingLists(effectiveUserId).catch(() => [])
            : Promise.resolve([]),
          shouldLoadUserScope
            ? container.api.listSubscriptions(effectiveUserId).catch(() => [])
            : Promise.resolve([]),
          shouldLoadUserScope
            ? container.api.getUserCart(effectiveUserId).catch(() => [])
            : Promise.resolve([]),
          shouldLoadUserScope
            ? container.api.listSupportTickets().catch(() => [])
            : Promise.resolve([]),
        ]);

        const mappedProducts = homeRes.products.map(mapBackendProductToMobile);
        const mappedCategories = homeRes.categories.map(
          mapBackendCategoryToMobile,
        );
        const mappedBanners = homeRes.banners.map(mapBackendBannerToMobile);
        const rawCoupons =
          homeRes.coupons && homeRes.coupons.length > 0
            ? homeRes.coupons
            : couponsRes;
        const mappedCoupons = rawCoupons.map(mapBackendCouponToMobile);
        const mappedStores = (homeRes.darkStores ?? []).map(
          mapBackendDarkStoreToMobile,
        );
        const mappedCollections = (homeRes.collections ?? []).map(
          mapBackendCollectionToMobile,
        );
        const mappedBundles = (homeRes.combos ?? []).map(
          mapBackendComboToMobile,
        );
        const mappedConfig = mapBackendStorefrontConfigToMobile(
          homeRes.storefrontConfig,
        );

        replaceCatalogFromApi({
          categories: mappedCategories,
          banners: mappedBanners,
          bundles: mappedBundles,
          coupons: mappedCoupons,
          products: mappedProducts,
          darkStores: mappedStores,
          collections: mappedCollections,
          storefrontConfig: mappedConfig,
        });

        if (profileRes) {
          setUser(prev => ({
            ...prev,
            fullName: profileRes.fullName,
            phone: profileRes.phone,
            email: profileRes.email,
            walletBalance: Number(profileRes.walletBalance ?? 0),
            loyaltyCoins: Number(profileRes.loyaltyCoins ?? 0),
            isPassMember: Boolean(profileRes.isPassMember),
            preferredHub: profileRes.preferredHub ?? prev.preferredHub,
            isLoggedIn: true,
          }));
        }

        const emojiMap = new Map(mappedProducts.map(p => [p.id, p.emoji]));
        setOrders(ordersRes.map(o => mapBackendOrderToMobile(o, emojiMap)));
        setAddresses(addressesRes.map(mapBackendAddressToMobile));
        setWalletTransactions(walletTxRes.map(mapBackendWalletTxToMobile));
        setShoppingLists(listsRes.map(mapBackendShoppingListToMobile));
        setSubscriptions(subsRes.map(mapBackendSubscriptionToMobile));
        setSupportTickets(ticketsRes.map(mapBackendTicketToMobile));
        if (cartRes.length > 0) {
          setCartItems(cartRes);
        }
        cartHydratedRef.current = shouldLoadUserScope;
        setIsCatalogLoading(false);
        setApiSyncStatus('live');
        if (!options?.silent) {
          showToast(
            `Synced ${mappedProducts.length} products & ${ordersRes.length} orders from PostgreSQL API`,
          );
        }
        return true;
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : 'Unable to connect to QuickDrop PostgreSQL API';
        setIsCatalogLoading(false);
        setApiSyncStatus('error');
        setApiSyncError(message);
        if (!options?.silent) {
          showToast('Backend connection failed · Tap Retry to sync PostgreSQL');
        }
        return false;
      }
    },
    [
      container.api,
      currentBackendUserId,
      replaceCatalogFromApi,
      setAddresses,
      setCartItems,
      setOrders,
      setShoppingLists,
      setSubscriptions,
      setSupportTickets,
      setUser,
      setWalletTransactions,
      showToast,
    ],
  );

  syncWithBackendRef.current = syncWithBackend;

  useEffect(() => {
    syncWithBackend({ silent: true }).catch(() => {});
  }, [syncWithBackend]);

  // Persist mobile cart changes to PostgreSQL
  useEffect(() => {
    if (!cartHydratedRef.current || !user.isLoggedIn || !currentBackendUserId) {
      return;
    }
    const timer = setTimeout(() => {
      container.api
        .replaceUserCart(currentBackendUserId, cartItems)
        .catch(() => {});
    }, 500);
    const maybeNodeTimer = timer as unknown as { unref?: () => void };
    maybeNodeTimer.unref?.();
    return () => clearTimeout(timer);
  }, [currentBackendUserId, cartItems, container.api, user.isLoggedIn]);

  // Live order tracking telemetry sync while an active order tracker is open
  useEffect(() => {
    if (
      !activeTrackingOrder ||
      activeTrackingOrder.stage === 'delivered' ||
      activeTrackingOrder.stage === 'cancelled'
    ) {
      return;
    }
    const orderId = activeTrackingOrder.id;
    const prevStage = activeTrackingOrder.stage;
    const poll = setInterval(() => {
      container.api
        .getOrderDetail(orderId)
        .then(dto => {
          const updated = mapBackendOrderToMobile(dto);
          setOrders(prev =>
            prev.map(o => (o.id === orderId ? { ...o, ...updated } : o)),
          );
          if (updated.stage !== prevStage) {
            showToast(
              `Order #${updated.orderNumber}: ${updated.stage.replace(/_/g, ' ')}`,
            );
          }
        })
        .catch(() => {});
    }, 8000);
    const maybeNodeTimer = poll as unknown as { unref?: () => void };
    maybeNodeTimer.unref?.();
    return () => clearInterval(poll);
  }, [activeTrackingOrder, container.api, setOrders, showToast]);

  const detailProduct = useMemo(
    () =>
      navState.detailProductId
        ? catalogState.productById.get(navState.detailProductId) ?? null
        : null,
    [navState.detailProductId, catalogState.productById],
  );

  const setDetailProduct = (product: Product | null) => {
    navState.setDetailProductId(product ? product.id : null);
    if (product) {
      catalogState.recordProductView(product.id);
    }
  };

  const openAuthModal = (mode: AuthMode = 'login') => {
    if (user.isLoggedIn) {
      navState.setAuthModalMode('edit');
    } else {
      navState.setAuthModalMode(mode === 'signup' ? 'signup' : 'login');
    }
    navState.setAuthModalOpen(true);
  };

  const passPlanPrice = catalogState.storefrontConfig.pricing.passPlanPrice;

  const value: AppStoreValue = {
    activeTab: navState.activeTab,
    setActiveTab: navState.setActiveTab,
    selectedCategoryId: navState.selectedCategoryId,
    openCategory: navState.openCategory,
    setSelectedCategoryId: navState.setSelectedCategoryId,
    isSearchOpen: navState.isSearchOpen,
    setSearchOpen: navState.setSearchOpen,
    searchQuery: catalogState.searchQuery,
    setSearchQuery: catalogState.setSearchQuery,
    recentSearches: catalogState.recentSearches,
    addRecentSearch: catalogState.addRecentSearch,
    clearRecentSearches: catalogState.clearRecentSearches,
    isCartOpen: navState.isCartOpen,
    setCartOpen: navState.setCartOpen,
    activeTrackingOrderId: navState.activeTrackingOrderId,
    setActiveTrackingOrderId: navState.setActiveTrackingOrderId,
    detailProduct,
    setDetailProduct,
    isAddressModalOpen: navState.isAddressModalOpen,
    setAddressModalOpen: navState.setAddressModalOpen,
    isCouponModalOpen: navState.isCouponModalOpen,
    setCouponModalOpen: navState.setCouponModalOpen,
    isAuthModalOpen: navState.isAuthModalOpen,
    setAuthModalOpen: navState.setAuthModalOpen,
    authModalMode: navState.authModalMode,
    setAuthModalMode: navState.setAuthModalMode,
    openAuthModal,
    isFavoritesModalOpen: navState.isFavoritesModalOpen,
    setFavoritesModalOpen: navState.setFavoritesModalOpen,
    isWalletModalOpen: navState.isWalletModalOpen,
    setWalletModalOpen: navState.setWalletModalOpen,
    isPassModalOpen: navState.isPassModalOpen,
    setPassModalOpen: navState.setPassModalOpen,
    isSupportModalOpen: navState.isSupportModalOpen,
    setSupportModalOpen: navState.setSupportModalOpen,
    categories: catalogState.categories,
    banners: catalogState.banners,
    bundles: catalogState.bundles,
    coupons: catalogState.coupons,
    products: catalogState.products,
    darkStores: catalogState.darkStores,
    collections: catalogState.collections,
    storefrontConfig: catalogState.storefrontConfig,
    deliverySlots,
    paymentOptions,
    activeDarkStore,
    isCatalogLoading,
    apiSyncError,
    apiMode,
    setApiMode,
    apiBaseUrl,
    setApiBaseUrl,
    apiSyncStatus,
    syncWithBackend,
    api: container.api,
    cartItems: cartState.cartItems,
    totals: cartState.totals,
    getItemQuantity: cartState.getItemQuantity,
    addToCart: cartState.addToCart,
    setCartItemQuantity: cartState.setCartItemQuantity,
    decrementFromCart: cartState.decrementFromCart,
    clearCart: cartState.clearCart,
    appliedCouponCode: cartState.appliedCouponCode,
    applyCoupon: cartState.applyCoupon,
    removeCoupon: cartState.removeCoupon,
    selectedTip: cartState.selectedTip,
    setSelectedTip: cartState.setSelectedTip,
    deliveryNote: cartState.deliveryNote,
    setDeliveryNote: cartState.setDeliveryNote,
    selectedSlotId: cartState.selectedSlotId,
    setSelectedSlotId: cartState.setSelectedSlotId,
    selectedPaymentMethod: cartState.selectedPaymentMethod,
    setSelectedPaymentMethod: cartState.setSelectedPaymentMethod,
    addresses: accountState.addresses,
    selectedAddress: accountState.selectedAddress,
    selectAddress: accountState.selectAddress,
    addAddress: accountState.addAddress,
    deleteAddress: accountState.deleteAddress,
    orders: ordersState.orders,
    isPlacingOrder: ordersState.isPlacingOrder,
    activeTrackingOrder: ordersState.activeTrackingOrder,
    placeOrder: ordersState.placeOrder,
    advanceOrderStage: ordersState.advanceOrderStage,
    cancelOrder: ordersState.cancelOrder,
    rateOrder: ordersState.rateOrder,
    sendRiderMessage: ordersState.sendRiderMessage,
    updateOrderDeliveryNote: ordersState.updateOrderDeliveryNote,
    addPostOrderTip: ordersState.addPostOrderTip,
    reorderOrder: ordersState.reorderOrder,
    user: authController.user,
    updateUserProfile: authController.updateUserProfile,
    loginUser: authController.loginUser,
    signUpUser: authController.signUpUser,
    logout: authController.logout,
    vegOnly: catalogState.vegOnly,
    setVegOnly: catalogState.setVegOnly,
    noCarryBag: cartState.noCarryBag,
    setNoCarryBag: cartState.setNoCarryBag,
    favoriteIds: catalogState.favoriteIds,
    toggleFavorite: catalogState.toggleFavorite,
    isFavorite: catalogState.isFavorite,
    walletTransactions: accountState.walletTransactions,
    topUpWallet: accountState.topUpWallet,
    referralClaimed: accountState.referralClaimed,
    claimReferralBonus: accountState.claimReferralBonus,
    togglePassMembership: () => accountState.togglePassMembership(passPlanPrice),
    supportTickets: accountState.supportTickets,
    createSupportTicket: accountState.createSupportTicket,
    notificationPrefs: accountState.notificationPrefs,
    toggleNotificationPref: accountState.toggleNotificationPref,
    showToast,
    addComboToCart: cartState.addComboToCart,
    notifyMeIds: catalogState.notifyMeIds,
    toggleNotifyMe: catalogState.toggleNotifyMe,
    redeemCoins: cartState.redeemCoins,
    setRedeemCoins: cartState.setRedeemCoins,
    isGiftOrder: cartState.isGiftOrder,
    setIsGiftOrder: cartState.setIsGiftOrder,
    giftMessage: cartState.giftMessage,
    setGiftMessage: cartState.setGiftMessage,
    invoiceOrder: navState.invoiceOrder,
    setInvoiceOrder: navState.setInvoiceOrder,
    recentlyViewedIds: catalogState.recentlyViewedIds,
    savedForLater: cartState.savedForLater,
    saveForLater: cartState.saveForLater,
    moveSavedToCart: cartState.moveSavedToCart,
    shoppingLists: accountState.shoppingLists,
    addListToCart: accountState.addListToCart,
    saveCartAsList: accountState.saveCartAsList,
    subscriptions: accountState.subscriptions,
    subscribeProduct: accountState.subscribeProduct,
    toggleSubscriptionPause: accountState.toggleSubscriptionPause,
    cancelSubscription: accountState.cancelSubscription,
    dailyRewardClaimed: accountState.dailyRewardClaimed,
    claimedReward: accountState.claimedReward,
    claimDailyReward: accountState.claimDailyReward,
    isListsModalOpen: navState.isListsModalOpen,
    setListsModalOpen: navState.setListsModalOpen,
    isSubscriptionsModalOpen: navState.isSubscriptionsModalOpen,
    setSubscriptionsModalOpen: navState.setSubscriptionsModalOpen,
    isRewardsModalOpen: navState.isRewardsModalOpen,
    setRewardsModalOpen: navState.setRewardsModalOpen,
    isDarkMode: navState.isDarkMode,
    toggleDarkMode: navState.toggleDarkMode,
  };

  return (
    <AppStoreContext.Provider value={value}>
      {children}
    </AppStoreContext.Provider>
  );
}

export function useAppStore(): AppStoreValue {
  const ctx = useContext(AppStoreContext);
  if (!ctx) {
    throw new Error('useAppStore must be used within AppStoreProvider');
  }
  return ctx;
}
