export type MainTab = 'home' | 'categories' | 'orders' | 'account';

export interface Category {
  id: string;
  name: string;
  shortName: string;
  emoji: string;
  imageUrl?: string;
  tintBg: string;
  tagline: string;
  subCategories: string[];
}

export interface ProductVariant {
  id: string;
  label: string;
  price: number;
  mrp: number;
}

export type ProductShelfTag =
  | 'bestseller'
  | 'deal'
  | 'breakfast'
  | 'munchies'
  | 'fresh'
  | 'impulse';

export interface Product {
  id: string;
  categoryId: string;
  subCategory: string;
  name: string;
  brand: string;
  emoji: string;
  imageUrl?: string;
  badgeText?: string;
  deliveryMins: number;
  isVeg: boolean;
  rating: number;
  ratingCount: string;
  description: string;
  highlights: string[];
  shelfLife: string;
  variants: ProductVariant[];
  tags: ProductShelfTag[];
  stockLeft?: number;
}

export interface ComboBundle {
  id: string;
  title: string;
  subtitle: string;
  emoji: string;
  comboSavingsLabel: string;
  tintBg: string;
  items: { productId: string; variantId: string }[];
}

export interface FreeGiftTier {
  id: string;
  threshold: number;
  title: string;
  emoji: string;
  value: number;
}

export interface CartItem {
  productId: string;
  variantId: string;
  quantity: number;
}

export interface CartTotals {
  itemCount: number;
  itemTotal: number;
  mrpTotal: number;
  productSavings: number;
  handlingFee: number;
  bagFee: number;
  deliveryFee: number;
  surgeFee?: number;
  freeDeliveryRemaining: number;
  couponDiscount: number;
  coinsDiscount: number;
  coinsEarned: number;
  unlockedGift: FreeGiftTier | null;
  nextGiftTier: FreeGiftTier | null;
  tip: number;
  grandTotal: number;
  totalSavings: number;
}

export interface PromoBanner {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaText: string;
  categoryId: string;
  accentBg: string;
  emoji: string;
  imageUrl?: string;
}

export interface StoreCollection {
  id: string;
  title: string;
  subtitle: string;
  emoji: string;
  badge: string;
  categoryId: string;
  tintBg: string;
}

export interface Coupon {
  code: string;
  title: string;
  description: string;
  minOrder: number;
  discountType: 'flat' | 'percent';
  discountValue: number;
  maxDiscount?: number;
}

export type AddressLabel = 'Home' | 'Work' | 'Other';

export interface Address {
  id: string;
  label: AddressLabel;
  flatDetails: string;
  landmark?: string;
  area: string;
  etaMins: number;
  isDefault?: boolean;
}

export type PaymentMethodId = 'upi' | 'wallet' | 'card' | 'cod';

export interface PaymentOption {
  id: PaymentMethodId;
  title: string;
  subtitle: string;
  badge?: string;
}

export type OrderStage =
  | 'confirmed'
  | 'packing'
  | 'assigned'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export interface OrderItemSnapshot {
  productId: string;
  variantId: string;
  name: string;
  brand: string;
  emoji: string;
  variantLabel: string;
  price: number;
  mrp: number;
  quantity: number;
}

export interface RiderMessage {
  id: string;
  sender: 'user' | 'rider';
  text: string;
  time: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  createdAt: string;
  hubName: string;
  addressSummary: string;
  items: OrderItemSnapshot[];
  itemTotal: number;
  handlingFee: number;
  deliveryFee: number;
  discount: number;
  tip: number;
  grandTotal: number;
  savings: number;
  paymentMethod: PaymentMethodId;
  couponCode?: string;
  stage: OrderStage;
  riderName: string;
  riderPhone: string;
  riderRating: string;
  riderVehicle?: string;
  riderDistanceKm?: number;
  riderCheckpoint?: string;
  riderMessages?: RiderMessage[];
  otp: string;
  etaMins: number;
  deliveryNote?: string;
  deliverySlot?: string;
  cancelReason?: string;
  ratingGiven?: number;
  coinsDiscount?: number;
  coinsEarned?: number;
  freeGiftTitle?: string;
  isGiftOrder?: boolean;
  giftMessage?: string;
}

export interface WalletTransaction {
  id: string;
  title: string;
  subtitle: string;
  amount: number;
  type: 'credit' | 'debit';
  date: string;
}

export interface SupportTicket {
  id: string;
  orderNumber: string;
  issueType: string;
  message: string;
  status: 'Open' | 'Resolved';
  createdAt: string;
}

export interface NotificationPrefs {
  orderUpdates: boolean;
  dealAlerts: boolean;
  whatsappUpdates: boolean;
}

export type SortOption = 'relevance' | 'price_asc' | 'price_desc' | 'discount';

export interface DeliverySlotOption {
  id: string;
  label: string;
  subtitle: string;
  isExpress?: boolean;
}

export type AuthMode = 'login' | 'signup' | 'edit';

export interface UserProfile {
  fullName: string;
  phone: string;
  email: string;
  walletBalance: number;
  loyaltyCoins: number;
  isPassMember: boolean;
  isLoggedIn: boolean;
  preferredHub?: string;
  authProvider?: 'mobile' | 'email' | 'google';
  joinedDate?: string;
}

export interface ApiResponse<T> {
  data: T;
  source: 'backend_api';
  timestamp: string;
}

export interface StorefrontPricing {
  baseDeliveryFee: number;
  freeDeliveryThreshold: number;
  passFreeDeliveryThreshold: number;
  handlingFee: number;
  carryBagFee: number;
  passPlanPrice: number;
}

export interface StorefrontFaqItem {
  q: string;
  a: string;
}

export interface StorefrontConfig {
  pricing: StorefrontPricing;
  deliverySlots: DeliverySlotOption[];
  paymentOptions: PaymentOption[];
  dailyRewards: DailyReward[];
  freeGiftTiers: FreeGiftTier[];
  trendingSearches: string[];
  launchHubs: string[];
  supportIssues: string[];
  faqItems: StorefrontFaqItem[];
  deliveryInstructionChips: string[];
  tipAmounts: number[];
  riderQuickMessages: string[];
}

export type SubscriptionFrequency = 'Daily' | 'Alternate Days' | 'Weekends';

export interface DeliverySubscription {
  id: string;
  productId: string;
  variantId: string;
  frequency: SubscriptionFrequency;
  slotLabel: string;
  paused: boolean;
  nextDelivery: string;
}

export interface ShoppingList {
  id: string;
  title: string;
  emoji: string;
  subtitle: string;
  items: { productId: string; variantId: string; quantity: number }[];
}

export interface DailyReward {
  id: string;
  title: string;
  subtitle: string;
  type: 'cash' | 'coins';
  amount: number;
}

export interface DarkStore {
  id: string;
  name: string;
  city: string;
  pincode: string;
  etaMins: number;
  isOpen: boolean;
  surgeFee: number;
  surgeReason?: string;
}
