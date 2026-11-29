import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  CATEGORIES,
  COMBO_BUNDLES,
  COUPONS,
  DAILY_REWARDS,
  DELIVERY_SLOTS,
  INITIAL_ADDRESSES,
  INITIAL_ORDERS,
  INITIAL_SHOPPING_LISTS,
  INITIAL_SUBSCRIPTIONS,
  INITIAL_USER,
  INITIAL_WALLET_TRANSACTIONS,
  PASS_PLAN_PRICE,
  PRODUCTS,
  TRENDING_SEARCHES,
} from '../data/mockCatalog';
import {
  CartTotals,
  computeCartTotals,
  couponService,
  deductProductStock,
  mergeCartItemWithStock,
  ORDER_STAGE_SEQUENCE,
  ORDER_STAGE_TELEMETRY,
  orderService,
  restoreProductStock,
  setCartItemQuantityWithStock,
} from '../services/quickDropApi';
import {
  Address,
  AddressLabel,
  AuthMode,
  CartItem,
  Category,
  DailyReward,
  DeliverySubscription,
  MainTab,
  NotificationPrefs,
  Order,
  PaymentMethodId,
  Product,
  ShoppingList,
  SubscriptionFrequency,
  SupportTicket,
  UserProfile,
  WalletTransaction,
} from '../types/commerce';

interface AppStoreValue {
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
  products: Product[];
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
  selectedAddress: Address;
  selectAddress: (id: string) => void;
  addAddress: (input: {
    label: AddressLabel;
    flatDetails: string;
    landmark?: string;
    area: string;
  }) => void;
  deleteAddress: (id: string) => void;
  orders: Order[];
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
  toastMessage: string | null;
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
}

const AppStoreContext = createContext<AppStoreValue | null>(null);

export function AppStoreProvider({ children }: { children: React.ReactNode }) {
  const [activeTab, setActiveTab] = useState<MainTab>('home');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(
    CATEGORIES[0].id,
  );
  const [isSearchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [recentSearches, setRecentSearches] = useState<string[]>(
    TRENDING_SEARCHES.slice(0, 4),
  );
  const [isCartOpen, setCartOpen] = useState(false);
  const [activeTrackingOrderId, setActiveTrackingOrderId] = useState<
    string | null
  >(null);
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [detailProductId, setDetailProductId] = useState<string | null>(null);
  const detailProduct = useMemo(
    () =>
      detailProductId
        ? products.find(p => p.id === detailProductId) ?? null
        : null,
    [detailProductId, products],
  );
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>([
    'prod-avocado',
    'prod-cold-coffee',
  ]);
  const [savedForLater, setSavedForLater] = useState<CartItem[]>([]);
  const [shoppingLists, setShoppingLists] = useState<ShoppingList[]>(
    INITIAL_SHOPPING_LISTS,
  );
  const [subscriptions, setSubscriptions] = useState<DeliverySubscription[]>(
    INITIAL_SUBSCRIPTIONS,
  );
  const [dailyRewardClaimed, setDailyRewardClaimed] = useState(false);
  const [claimedReward, setClaimedReward] = useState<DailyReward | null>(null);
  const [isListsModalOpen, setListsModalOpen] = useState(false);
  const [isSubscriptionsModalOpen, setSubscriptionsModalOpen] = useState(false);
  const [isRewardsModalOpen, setRewardsModalOpen] = useState(false);

  const setDetailProduct = (product: Product | null) => {
    setDetailProductId(product ? product.id : null);
    if (product) {
      setRecentlyViewedIds(prev =>
        [product.id, ...prev.filter(id => id !== product.id)].slice(0, 6),
      );
    }
  };
  const [isAddressModalOpen, setAddressModalOpen] = useState(false);
  const [isCouponModalOpen, setCouponModalOpen] = useState(false);
  const [isAuthModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<AuthMode>('login');
  const openAuthModal = (mode: AuthMode = 'login') => {
    if (user.isLoggedIn) {
      setAuthModalMode('edit');
    } else {
      setAuthModalMode(mode === 'signup' ? 'signup' : 'login');
    }
    setAuthModalOpen(true);
  };
  const [isFavoritesModalOpen, setFavoritesModalOpen] = useState(false);
  const [isWalletModalOpen, setWalletModalOpen] = useState(false);
  const [isPassModalOpen, setPassModalOpen] = useState(false);
  const [isSupportModalOpen, setSupportModalOpen] = useState(false);

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [appliedCouponCode, setAppliedCouponCode] = useState<string | null>(
    null,
  );
  const [selectedTip, setSelectedTip] = useState<number>(0);
  const [deliveryNote, setDeliveryNote] = useState<string>('');
  const [selectedSlotId, setSelectedSlotId] = useState<string>(
    DELIVERY_SLOTS[0].id,
  );
  const [selectedPaymentMethod, setSelectedPaymentMethod] =
    useState<PaymentMethodId>('upi');

  const [addresses, setAddresses] = useState<Address[]>(INITIAL_ADDRESSES);
  const [selectedAddressId, setSelectedAddressId] = useState<string>(
    INITIAL_ADDRESSES[0].id,
  );
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [user, setUser] = useState<UserProfile>(INITIAL_USER);
  const [vegOnly, setVegOnly] = useState<boolean>(false);
  const [noCarryBag, setNoCarryBag] = useState<boolean>(false);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([
    'prod-amul-milk',
    'prod-avocado',
  ]);
  const [walletTransactions, setWalletTransactions] = useState<
    WalletTransaction[]
  >(INITIAL_WALLET_TRANSACTIONS);
  const [referralClaimed, setReferralClaimed] = useState(false);
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>([]);
  const [notificationPrefs, setNotificationPrefs] = useState<NotificationPrefs>(
    {
      orderUpdates: true,
      dealAlerts: true,
      whatsappUpdates: false,
    },
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isPlacingOrderRef = useRef(false);
  const [notifyMeIds, setNotifyMeIds] = useState<string[]>([]);
  const [redeemCoins, setRedeemCoins] = useState<boolean>(false);
  const [isGiftOrder, setIsGiftOrder] = useState<boolean>(false);
  const [giftMessage, setGiftMessage] = useState<string>('');
  const [invoiceOrder, setInvoiceOrder] = useState<Order | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    const timer = setTimeout(() => {
      setToastMessage(null);
    }, 2200);
    if (typeof timer === 'object' && timer !== null && 'unref' in timer) {
      (timer as { unref: () => void }).unref();
    }
    toastTimerRef.current = timer;
  };

  const selectedAddress = useMemo(
    () => addresses.find(a => a.id === selectedAddressId) ?? addresses[0],
    [addresses, selectedAddressId],
  );

  const totals = useMemo(
    () =>
      computeCartTotals(
        cartItems,
        products,
        appliedCouponCode,
        selectedTip,
        user.isPassMember,
        noCarryBag,
        redeemCoins,
        user.loyaltyCoins,
      ),
    [
      cartItems,
      products,
      appliedCouponCode,
      selectedTip,
      user.isPassMember,
      noCarryBag,
      redeemCoins,
      user.loyaltyCoins,
    ],
  );

  // Auto-revalidate coupon when cart subtotal drops below minimum order threshold
  useEffect(() => {
    if (!appliedCouponCode) {
      return;
    }
    const coupon = COUPONS.find(
      c => c.code.toUpperCase() === appliedCouponCode.trim().toUpperCase(),
    );
    if (!coupon || totals.itemTotal < coupon.minOrder) {
      setAppliedCouponCode(null);
      if (cartItems.length > 0 && coupon) {
        showToast(
          `${coupon.code} removed — requires ₹${coupon.minOrder} minimum`,
        );
      }
    }
  }, [appliedCouponCode, cartItems.length, totals.itemTotal]);

  const activeTrackingOrder = useMemo(
    () =>
      activeTrackingOrderId
        ? orders.find(o => o.id === activeTrackingOrderId) ?? null
        : null,
    [activeTrackingOrderId, orders],
  );

  const openCategory = (categoryId: string) => {
    setSelectedCategoryId(categoryId);
    setSearchOpen(false);
    setActiveTab('categories');
  };

  const addRecentSearch = (term: string) => {
    const clean = term.trim();
    if (!clean) {
      return;
    }
    setRecentSearches(prev =>
      [
        clean,
        ...prev.filter(item => item.toLowerCase() !== clean.toLowerCase()),
      ].slice(0, 6),
    );
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
  };

  const getItemQuantity = (productId: string, variantId?: string): number => {
    if (variantId) {
      return (
        cartItems.find(
          item => item.productId === productId && item.variantId === variantId,
        )?.quantity ?? 0
      );
    }
    return cartItems
      .filter(item => item.productId === productId)
      .reduce((sum, item) => sum + item.quantity, 0);
  };

  const addToCart = (
    productId: string,
    variantId?: string,
    quantity = 1,
  ) => {
    const product = products.find(p => p.id === productId);
    if (!product) {
      return;
    }
    const requestedQty = Math.max(1, Math.floor(quantity));
    if (product.stockLeft === 0) {
      showToast(`${product.name} is currently out of stock`);
      return;
    }

    const { nextItems, addedQty, stockLimit, variantLabel } =
      mergeCartItemWithStock(
        cartItems,
        products,
        productId,
        variantId,
        requestedQty,
      );
    if (addedQty <= 0) {
      if (stockLimit !== undefined) {
        showToast(`Only ${stockLimit} units of ${product.name} in stock`);
      }
      return;
    }
    setCartItems(nextItems);

    if (stockLimit !== undefined && addedQty < requestedQty) {
      showToast(
        `Added ${addedQty}x ${product.name} (max ${stockLimit} in stock)`,
      );
    } else if (requestedQty > 1) {
      showToast(
        `Added ${addedQty}x ${product.name} (${variantLabel ?? ''}) to cart`,
      );
    }
  };

  const setCartItemQuantity = (
    productId: string,
    variantId: string,
    quantity: number,
  ) => {
    const product = products.find(p => p.id === productId);
    if (!product) {
      return;
    }
    if (quantity > 0 && product.stockLeft === 0) {
      showToast(`${product.name} is currently out of stock`);
      return;
    }
    setCartItems(prev =>
      setCartItemQuantityWithStock(
        prev,
        products,
        productId,
        variantId,
        quantity,
      ),
    );
  };

  const decrementFromCart = (productId: string, variantId?: string) => {
    setCartItems(prev => {
      const targetIndex = variantId
        ? prev.findIndex(
            item => item.productId === productId && item.variantId === variantId,
          )
        : prev.findIndex(item => item.productId === productId);
      if (targetIndex === -1) {
        return prev;
      }
      const target = prev[targetIndex];
      if (target.quantity <= 1) {
        return prev.filter((_, idx) => idx !== targetIndex);
      }
      return prev.map((item, idx) =>
        idx === targetIndex ? { ...item, quantity: item.quantity - 1 } : item,
      );
    });
  };

  const clearCart = () => {
    setCartItems([]);
    setAppliedCouponCode(null);
    setSelectedTip(0);
    setDeliveryNote('');
    setNoCarryBag(false);
    setSelectedSlotId(DELIVERY_SLOTS[0].id);
    setRedeemCoins(false);
    setIsGiftOrder(false);
    setGiftMessage('');
  };

  const applyCoupon = (code: string) => {
    const check = couponService.validateCoupon(code, totals.itemTotal);
    if (!check.valid || !check.coupon) {
      showToast(check.message);
      return;
    }
    setAppliedCouponCode(check.coupon.code);
    showToast(check.message);
  };

  const removeCoupon = () => {
    setAppliedCouponCode(null);
  };

  const selectAddress = (id: string) => {
    setSelectedAddressId(id);
    setAddresses(prev =>
      prev.map(addr => ({ ...addr, isDefault: addr.id === id })),
    );
  };

  const addAddress = (input: {
    label: AddressLabel;
    flatDetails: string;
    landmark?: string;
    area: string;
  }) => {
    const newAddr: Address = {
      id: `addr-${Date.now()}`,
      label: input.label,
      flatDetails: input.flatDetails.trim(),
      landmark: input.landmark?.trim() || undefined,
      area: input.area.trim(),
      etaMins: 10,
      isDefault: true,
    };
    setAddresses(prev => [
      newAddr,
      ...prev.map(addr => ({ ...addr, isDefault: false })),
    ]);
    setSelectedAddressId(newAddr.id);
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
    showToast('Address removed');
  };

  const placeOrder = (): Order | null => {
    if (isPlacingOrderRef.current || cartItems.length === 0) {
      return null;
    }
    if (
      selectedPaymentMethod === 'wallet' &&
      user.walletBalance < totals.grandTotal
    ) {
      showToast(
        `Insufficient QuickDrop Cash (₹${user.walletBalance}) · Top up or choose UPI`,
      );
      return null;
    }
    isPlacingOrderRef.current = true;
    try {
      const chosenSlot =
        DELIVERY_SLOTS.find(s => s.id === selectedSlotId) ?? DELIVERY_SLOTS[0];
      const order = orderService.buildOrderFromCart({
        cartItems,
        products,
        address: selectedAddress,
        totals,
        paymentMethod: selectedPaymentMethod,
        couponCode: appliedCouponCode,
        deliveryNote,
        deliverySlot: chosenSlot.label,
        isGiftOrder,
        giftMessage,
      });
      setProducts(prev => deductProductStock(prev, cartItems));
      const earned = totals.coinsEarned;
      const spent = totals.coinsDiscount;
      setUser(prev => ({
        ...prev,
        loyaltyCoins: Math.max(0, prev.loyaltyCoins - spent) + earned,
      }));
      if (
        selectedPaymentMethod === 'wallet' &&
        user.walletBalance >= totals.grandTotal
      ) {
        const paid = totals.grandTotal;
        setUser(prev => ({
          ...prev,
          walletBalance: prev.walletBalance - paid,
        }));
        setWalletTransactions(prev => [
          {
            id: `wtx-${Date.now()}`,
            title: `Order #${order.orderNumber} Paid`,
            subtitle: 'QuickDrop Wallet checkout',
            amount: paid,
            type: 'debit',
            date: 'Just now',
          },
          ...prev,
        ]);
      }
      setOrders(prev => [order, ...prev]);
      clearCart();
      setCartOpen(false);
      setSearchOpen(false);
      setDetailProductId(null);
      setActiveTrackingOrderId(order.id);
      setActiveTab('orders');
      showToast(`Order #${order.orderNumber} confirmed!`);
      return order;
    } finally {
      isPlacingOrderRef.current = false;
    }
  };

  const advanceOrderStage = (orderId: string) => {
    setOrders(prev =>
      prev.map(order => {
        if (order.id !== orderId || order.stage === 'cancelled') {
          return order;
        }
        const idx = ORDER_STAGE_SEQUENCE.indexOf(order.stage);
        if (idx === -1 || idx >= ORDER_STAGE_SEQUENCE.length - 1) {
          return order;
        }
        const nextStage = ORDER_STAGE_SEQUENCE[idx + 1];
        const nextEta =
          nextStage === 'delivered' ? 0 : Math.max(2, order.etaMins - 3);
        const telemetry = ORDER_STAGE_TELEMETRY[nextStage];
        return {
          ...order,
          stage: nextStage,
          etaMins: nextEta,
          riderDistanceKm: telemetry.distanceKm,
          riderCheckpoint: telemetry.checkpoint,
        };
      }),
    );
  };

  const cancelOrder = (orderId: string, reason = 'Changed my mind') => {
    const target = orders.find(o => o.id === orderId);
    if (!target) {
      return;
    }
    if (target.stage !== 'confirmed' && target.stage !== 'packing') {
      return;
    }
    setProducts(prev => restoreProductStock(prev, target.items));
    setOrders(prev =>
      prev.map(order =>
        order.id === orderId
          ? { ...order, stage: 'cancelled', etaMins: 0, cancelReason: reason }
          : order,
      ),
    );
    if (target.paymentMethod !== 'cod') {
      setUser(prev => ({
        ...prev,
        walletBalance: prev.walletBalance + target.grandTotal,
      }));
      setWalletTransactions(prev => [
        {
          id: `wtx-${Date.now()}`,
          title: `Refund for #${target.orderNumber}`,
          subtitle: 'Instant cancellation refund to QuickDrop Cash',
          amount: target.grandTotal,
          type: 'credit',
          date: 'Just now',
        },
        ...prev,
      ]);
      showToast(
        `Order cancelled · ₹${target.grandTotal} refunded to Wallet`,
      );
    } else {
      showToast(`Order #${target.orderNumber} cancelled`);
    }
  };

  const rateOrder = (orderId: string, stars: number) => {
    setOrders(prev =>
      prev.map(order =>
        order.id === orderId ? { ...order, ratingGiven: stars } : order,
      ),
    );
    showToast(`Rated ${stars}/5 stars — thank you!`);
  };

  const sendRiderMessage = (orderId: string, text: string) => {
    const clean = text.trim();
    if (!clean) {
      return;
    }
    const lower = clean.toLowerCase();
    const reply = lower.includes('gate') || lower.includes('call')
      ? 'Sure! I will call you as soon as I reach the gate.'
      : lower.includes('security')
        ? 'Got it, I can hand it over at the security desk.'
        : lower.includes('bell')
          ? 'Noted — I will not ring the doorbell.'
          : 'Got your note! Moving fast toward your location.';

    setOrders(prev =>
      prev.map(order => {
        if (order.id !== orderId) {
          return order;
        }
        const existing = order.riderMessages ?? [];
        return {
          ...order,
          riderMessages: [
            ...existing,
            {
              id: `rmsg-u-${Date.now()}`,
              sender: 'user',
              text: clean,
              time: 'Now',
            },
            {
              id: `rmsg-r-${Date.now() + 1}`,
              sender: 'rider',
              text: reply,
              time: 'Now',
            },
          ],
        };
      }),
    );
    showToast('Message sent to delivery partner');
  };

  const updateOrderDeliveryNote = (orderId: string, note: string) => {
    setOrders(prev =>
      prev.map(order =>
        order.id === orderId ? { ...order, deliveryNote: note } : order,
      ),
    );
    showToast(`Instruction updated: ${note}`);
  };

  const addPostOrderTip = (orderId: string, tipAmount: number) => {
    if (tipAmount <= 0) {
      return;
    }
    setOrders(prev =>
      prev.map(order =>
        order.id === orderId
          ? {
              ...order,
              tip: order.tip + tipAmount,
              grandTotal: order.grandTotal + tipAmount,
            }
          : order,
      ),
    );
    showToast(`₹${tipAmount} tip sent to your delivery partner!`);
  };

  const toggleFavorite = (productId: string) => {
    const already = favoriteIds.includes(productId);
    setFavoriteIds(prev =>
      already ? prev.filter(id => id !== productId) : [productId, ...prev],
    );
    showToast(already ? 'Removed from Saved Items' : 'Saved to Favourites');
  };

  const isFavorite = (productId: string) => favoriteIds.includes(productId);

  const reorderOrder = (order: Order) => {
    let nextItems: CartItem[] = [];
    let skippedCount = 0;
    for (const item of order.items) {
      const { nextItems: updated, addedQty } = mergeCartItemWithStock(
        nextItems,
        products,
        item.productId,
        item.variantId,
        item.quantity,
      );
      nextItems = updated;
      if (addedQty < item.quantity) {
        skippedCount += 1;
      }
    }
    setCartItems(nextItems);
    setAppliedCouponCode(null);
    setActiveTrackingOrderId(null);
    setInvoiceOrder(null);
    setCartOpen(true);
    if (skippedCount > 0) {
      showToast('Some items were adjusted based on current stock');
    }
  };

  const topUpWallet = (amount: number) => {
    if (amount <= 0) {
      return;
    }
    setUser(prev => ({ ...prev, walletBalance: prev.walletBalance + amount }));
    setWalletTransactions(prev => [
      {
        id: `wtx-${Date.now()}`,
        title: `Added ₹${amount} to QuickDrop Cash`,
        subtitle: 'Instant UPI top-up (demo)',
        amount,
        type: 'credit',
        date: 'Just now',
      },
      ...prev,
    ]);
    showToast(`₹${amount} added to QuickDrop Cash`);
  };

  const claimReferralBonus = () => {
    if (referralClaimed) {
      showToast('Referral code QUICKREF50 already claimed');
      return;
    }
    setReferralClaimed(true);
    setUser(prev => ({ ...prev, walletBalance: prev.walletBalance + 50 }));
    setWalletTransactions(prev => [
      {
        id: `wtx-${Date.now()}`,
        title: 'Referral Bonus · QUICKREF50',
        subtitle: 'Reward credited to QuickDrop Cash',
        amount: 50,
        type: 'credit',
        date: 'Just now',
      },
      ...prev,
    ]);
    showToast('₹50 referral bonus credited to Wallet!');
  };

  const togglePassMembership = () => {
    const enabling = !user.isPassMember;
    setUser(prev => ({ ...prev, isPassMember: enabling }));
    if (enabling) {
      setWalletTransactions(prev => [
        {
          id: `wtx-${Date.now()}`,
          title: 'QuickDrop Pass Activated (1 Month)',
          subtitle: `Plan fee ₹${PASS_PLAN_PRICE} · Free delivery ₹99+`,
          amount: PASS_PLAN_PRICE,
          type: 'debit',
          date: 'Just now',
        },
        ...prev,
      ]);
      showToast('QuickDrop Pass activated! Free delivery ₹99+');
    } else {
      showToast('QuickDrop Pass auto-renewal paused');
    }
  };

  const createSupportTicket = (input: {
    orderNumber: string;
    issueType: string;
    message: string;
  }): SupportTicket => {
    const ticket: SupportTicket = {
      id: `QD-SUP-${Math.floor(1000 + Math.random() * 9000)}`,
      orderNumber: input.orderNumber,
      issueType: input.issueType,
      message: input.message.trim() || input.issueType,
      status: 'Open',
      createdAt: 'Just now',
    };
    setSupportTickets(prev => [ticket, ...prev]);
    showToast(`Support ticket ${ticket.id} created`);
    return ticket;
  };

  const toggleNotificationPref = (key: keyof NotificationPrefs) => {
    setNotificationPrefs(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const addComboToCart = (comboId: string) => {
    const combo = COMBO_BUNDLES.find(c => c.id === comboId);
    if (!combo) {
      return;
    }
    setCartItems(prev => {
      let next = [...prev];
      for (const item of combo.items) {
        next = mergeCartItemWithStock(
          next,
          products,
          item.productId,
          item.variantId,
          1,
        ).nextItems;
      }
      return next;
    });
    showToast(`${combo.title} added to cart!`);
  };

  const toggleNotifyMe = (productId: string) => {
    const active = notifyMeIds.includes(productId);
    setNotifyMeIds(prev =>
      active ? prev.filter(id => id !== productId) : [...prev, productId],
    );
    showToast(
      active
        ? 'Stock alert removed'
        : 'We will notify you as soon as this item is back!',
    );
  };

  const saveForLater = (productId: string, variantId: string) => {
    const existing = cartItems.find(
      item => item.productId === productId && item.variantId === variantId,
    );
    if (!existing) {
      return;
    }
    setCartItems(prev =>
      prev.filter(
        item => !(item.productId === productId && item.variantId === variantId),
      ),
    );
    setSavedForLater(prev => {
      const idx = prev.findIndex(
        item => item.productId === productId && item.variantId === variantId,
      );
      if (idx === -1) {
        return [existing, ...prev];
      }
      return prev;
    });
    showToast('Moved to Saved for Later');
  };

  const moveSavedToCart = (productId: string, variantId: string) => {
    const target = savedForLater.find(
      item => item.productId === productId && item.variantId === variantId,
    );
    if (!target) {
      return;
    }
    setSavedForLater(prev =>
      prev.filter(
        item => !(item.productId === productId && item.variantId === variantId),
      ),
    );
    setCartItems(
      mergeCartItemWithStock(
        cartItems,
        products,
        target.productId,
        target.variantId,
        target.quantity,
      ).nextItems,
    );
    showToast('Moved back to Cart');
  };

  const addListToCart = (listId: string) => {
    const list = shoppingLists.find(l => l.id === listId);
    if (!list) {
      return;
    }
    setCartItems(prev => {
      let next = [...prev];
      for (const li of list.items) {
        next = mergeCartItemWithStock(
          next,
          products,
          li.productId,
          li.variantId,
          li.quantity,
        ).nextItems;
      }
      return next;
    });
    setListsModalOpen(false);
    setCartOpen(true);
    showToast(`Added ${list.title} to Cart`);
  };

  const saveCartAsList = (title: string) => {
    if (cartItems.length === 0) {
      return;
    }
    const cleanTitle = title.trim() || `My QuickList (${shoppingLists.length + 1})`;
    const newList: ShoppingList = {
      id: `list-${Date.now()}`,
      title: cleanTitle,
      emoji: '📝',
      subtitle: `${cartItems.length} saved items`,
      items: cartItems.map(i => ({ ...i })),
    };
    setShoppingLists(prev => [newList, ...prev]);
    showToast(`Saved "${cleanTitle}"`);
  };

  const subscribeProduct = (
    productId: string,
    variantId: string,
    frequency: SubscriptionFrequency,
  ) => {
    const product = PRODUCTS.find(p => p.id === productId);
    const existing = subscriptions.find(
      s => s.productId === productId && s.variantId === variantId,
    );
    if (existing) {
      setSubscriptions(prev =>
        prev.map(s =>
          s.id === existing.id ? { ...s, frequency, paused: false } : s,
        ),
      );
      showToast(`Updated ${product?.name ?? 'item'} subscription (${frequency})`);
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
    showToast(`Subscribed ${product?.name ?? 'item'} (${frequency} · 7 AM)`);
  };

  const toggleSubscriptionPause = (subId: string) => {
    setSubscriptions(prev =>
      prev.map(s => (s.id === subId ? { ...s, paused: !s.paused } : s)),
    );
  };

  const cancelSubscription = (subId: string) => {
    setSubscriptions(prev => prev.filter(s => s.id !== subId));
    showToast('Subscription cancelled');
  };

  const claimDailyReward = (rewardId?: string) => {
    if (dailyRewardClaimed) {
      showToast('Today’s reward already claimed!');
      return;
    }
    const reward =
      DAILY_REWARDS.find(r => r.id === rewardId) ?? DAILY_REWARDS[0];
    setDailyRewardClaimed(true);
    setClaimedReward(reward);
    if (reward.type === 'cash') {
      setUser(prev => ({
        ...prev,
        walletBalance: prev.walletBalance + reward.amount,
      }));
      setWalletTransactions(prev => [
        {
          id: `wtx-${Date.now()}`,
          title: `Daily Drop Reward · ${reward.title}`,
          subtitle: 'Scratch & Win credit',
          amount: reward.amount,
          type: 'credit',
          date: 'Just now',
        },
        ...prev,
      ]);
    } else {
      setUser(prev => ({
        ...prev,
        loyaltyCoins: prev.loyaltyCoins + reward.amount,
      }));
    }
    showToast(`Won ${reward.title}!`);
  };

  const updateUserProfile = (patch: Partial<UserProfile>) => {
    setUser(prev => ({ ...prev, ...patch }));
  };

  const loginUser = (input: {
    fullName?: string;
    phone?: string;
    email?: string;
    provider?: 'mobile' | 'email' | 'google';
  }) => {
    const cleanPhone = input.phone?.replace(/\D/g, '') || user.phone;
    const cleanEmail = input.email?.trim() || user.email;
    const cleanName =
      input.fullName?.trim() ||
      (user.fullName && user.fullName !== 'Guest Shopper'
        ? user.fullName
        : 'Rohan Verma');
    setUser(prev => ({
      ...prev,
      fullName: cleanName,
      phone: cleanPhone,
      email: cleanEmail,
      authProvider: input.provider ?? 'mobile',
      isLoggedIn: true,
    }));
    showToast(`Welcome back, ${cleanName.split(' ')[0]}!`);
  };

  const signUpUser = (input: {
    fullName: string;
    phone: string;
    email?: string;
    preferredHub?: string;
    referralCode?: string;
    pureVeg?: boolean;
  }) => {
    const normalizedCode = input.referralCode?.trim().toUpperCase() ?? '';
    const isValidReferral =
      normalizedCode === 'QUICKREF50' || normalizedCode === 'WELCOME50';
    const shouldAwardBonus = isValidReferral && !referralClaimed;
    const cleanName = input.fullName.trim();
    const cleanPhone = input.phone.replace(/\D/g, '');
    const cleanEmail =
      input.email?.trim() ||
      `${cleanName.toLowerCase().replace(/\s+/g, '.')}@quickdrop.in`;

    setUser(prev => ({
      ...prev,
      fullName: cleanName,
      phone: cleanPhone,
      email: cleanEmail,
      preferredHub: input.preferredHub ?? prev.preferredHub,
      authProvider: 'mobile',
      joinedDate: 'Just now',
      isLoggedIn: true,
      walletBalance: shouldAwardBonus
        ? prev.walletBalance + 50
        : prev.walletBalance,
      loyaltyCoins: prev.loyaltyCoins + (shouldAwardBonus ? 25 : 10),
    }));

    if (shouldAwardBonus) {
      setReferralClaimed(true);
      setWalletTransactions(prev => [
        {
          id: `wtx-signup-${Date.now()}`,
          title: `Sign Up Bonus · ${normalizedCode}`,
          subtitle: 'Welcome wallet credit + 25 QuickCoins',
          amount: 50,
          type: 'credit',
          date: 'Just now',
        },
        ...prev,
      ]);
    }

    if (typeof input.pureVeg === 'boolean') {
      setVegOnly(input.pureVeg);
    }

    if (input.preferredHub) {
      const matchedAddr = addresses.find(a =>
        a.area.toLowerCase().includes(input.preferredHub!.split(',')[0].toLowerCase()),
      );
      if (matchedAddr) {
        setSelectedAddressId(matchedAddr.id);
      }
    }

    showToast(
      shouldAwardBonus
        ? `Account created! ₹50 bonus added for ${cleanName.split(' ')[0]}`
        : `Welcome to QuickDrop, ${cleanName.split(' ')[0]}!`,
    );

    return { referralApplied: shouldAwardBonus };
  };

  const logout = () => {
    setUser(prev => ({ ...prev, isLoggedIn: false }));
    setRedeemCoins(false);
    setAuthModalOpen(false);
    setAuthModalMode('login');
    setCartOpen(false);
    setSearchOpen(false);
    setDetailProductId(null);
    setActiveTrackingOrderId(null);
    setAddressModalOpen(false);
    setCouponModalOpen(false);
    setFavoritesModalOpen(false);
    setWalletModalOpen(false);
    setPassModalOpen(false);
    setSupportModalOpen(false);
    setListsModalOpen(false);
    setSubscriptionsModalOpen(false);
    setRewardsModalOpen(false);
    setInvoiceOrder(null);
    setActiveTab('home');
    showToast('Signed out');
  };

  const value: AppStoreValue = {
    activeTab,
    setActiveTab,
    selectedCategoryId,
    openCategory,
    setSelectedCategoryId,
    isSearchOpen,
    setSearchOpen,
    searchQuery,
    setSearchQuery,
    recentSearches,
    addRecentSearch,
    clearRecentSearches,
    isCartOpen,
    setCartOpen,
    activeTrackingOrderId,
    setActiveTrackingOrderId,
    detailProduct,
    setDetailProduct,
    isAddressModalOpen,
    setAddressModalOpen,
    isCouponModalOpen,
    setCouponModalOpen,
    isAuthModalOpen,
    setAuthModalOpen,
    authModalMode,
    setAuthModalMode,
    openAuthModal,
    isFavoritesModalOpen,
    setFavoritesModalOpen,
    isWalletModalOpen,
    setWalletModalOpen,
    isPassModalOpen,
    setPassModalOpen,
    isSupportModalOpen,
    setSupportModalOpen,
    categories: CATEGORIES,
    products,
    cartItems,
    totals,
    getItemQuantity,
    addToCart,
    setCartItemQuantity,
    decrementFromCart,
    clearCart,
    appliedCouponCode,
    applyCoupon,
    removeCoupon,
    selectedTip,
    setSelectedTip,
    deliveryNote,
    setDeliveryNote,
    selectedSlotId,
    setSelectedSlotId,
    selectedPaymentMethod,
    setSelectedPaymentMethod,
    addresses,
    selectedAddress,
    selectAddress,
    addAddress,
    deleteAddress,
    orders,
    activeTrackingOrder,
    placeOrder,
    advanceOrderStage,
    cancelOrder,
    rateOrder,
    sendRiderMessage,
    updateOrderDeliveryNote,
    addPostOrderTip,
    reorderOrder,
    user,
    updateUserProfile,
    loginUser,
    signUpUser,
    logout,
    vegOnly,
    setVegOnly,
    noCarryBag,
    setNoCarryBag,
    favoriteIds,
    toggleFavorite,
    isFavorite,
    walletTransactions,
    topUpWallet,
    referralClaimed,
    claimReferralBonus,
    togglePassMembership,
    supportTickets,
    createSupportTicket,
    notificationPrefs,
    toggleNotificationPref,
    toastMessage,
    showToast,
    addComboToCart,
    notifyMeIds,
    toggleNotifyMe,
    redeemCoins,
    setRedeemCoins,
    isGiftOrder,
    setIsGiftOrder,
    giftMessage,
    setGiftMessage,
    invoiceOrder,
    setInvoiceOrder,
    recentlyViewedIds,
    savedForLater,
    saveForLater,
    moveSavedToCart,
    shoppingLists,
    addListToCart,
    saveCartAsList,
    subscriptions,
    subscribeProduct,
    toggleSubscriptionPause,
    cancelSubscription,
    dailyRewardClaimed,
    claimedReward,
    claimDailyReward,
    isListsModalOpen,
    setListsModalOpen,
    isSubscriptionsModalOpen,
    setSubscriptionsModalOpen,
    isRewardsModalOpen,
    setRewardsModalOpen,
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
