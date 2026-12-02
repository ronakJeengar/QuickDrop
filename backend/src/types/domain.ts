export type OrderStage =
  | 'confirmed'
  | 'packing'
  | 'assigned'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export interface ProductVariantDto {
  id: string;
  label: string;
  price: number;
  mrp: number;
}

export interface ProductRecord {
  id: string;
  categoryId: string;
  subCategory: string;
  name: string;
  brand: string;
  emoji: string;
  imageUrl?: string | null;
  badgeText?: string | null;
  deliveryMins: number;
  isVeg: boolean;
  rating: number;
  ratingCount: string;
  description: string;
  highlights: string[];
  shelfLife: string;
  tags: string[];
  stockLeft?: number | null;
  isPublished: boolean;
  variants: ProductVariantDto[];
  updatedAt: string;
}

export interface CategoryRecord {
  id: string;
  name: string;
  shortName: string;
  emoji: string;
  imageUrl?: string | null;
  tintBg: string;
  tagline: string;
  subCategories: string[];
  sortOrder: number;
  isActive: boolean;
}

export interface BannerRecord {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaText: string;
  categoryId: string;
  accentBg: string;
  emoji: string;
  imageUrl?: string | null;
  isActive: boolean;
  sortOrder: number;
}

export interface AddressRecord {
  id: string;
  userId: string;
  label: 'Home' | 'Work' | 'Other';
  flatDetails: string;
  landmark?: string | null;
  area: string;
  etaMins: number;
  isDefault: boolean;
}

export interface WalletTransactionRecord {
  id: string;
  userId: string;
  title: string;
  subtitle: string;
  amount: number;
  type: 'credit' | 'debit';
  createdAt: string;
}

export interface DarkStoreRecord {
  id: string;
  name: string;
  city: string;
  pincode: string;
  etaMins: number;
  isOpen: boolean;
  surgeFee: number;
  surgeReason?: string | null;
}

export interface CartItemDto {
  productId: string;
  variantId: string;
  quantity: number;
}

export interface ShoppingListDto {
  id: string;
  userId: string;
  title: string;
  emoji: string;
  subtitle: string;
  items: CartItemDto[];
}

export interface SubscriptionDto {
  id: string;
  userId: string;
  productId: string;
  variantId: string;
  frequency: 'Daily' | 'Alternate Days' | 'Weekends';
  slotLabel: string;
  paused: boolean;
  nextDelivery: string;
}

export interface CouponRecord {
  code: string;
  title: string;
  description: string;
  minOrder: number;
  discountType: 'flat' | 'percent';
  discountValue: number;
  maxDiscount?: number | null;
  isActive: boolean;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  userId?: string | null;
  customerName: string;
  customerPhone: string;
  hubName: string;
  addressSummary: string;
  itemTotal: number;
  handlingFee: number;
  deliveryFee: number;
  discount: number;
  tip: number;
  grandTotal: number;
  savings: number;
  paymentMethod: 'upi' | 'wallet' | 'card' | 'cod';
  couponCode?: string | null;
  stage: OrderStage;
  riderName: string;
  riderPhone: string;
  riderRating: string;
  riderVehicle?: string | null;
  riderDistanceKm: number;
  riderCheckpoint: string;
  otp: string;
  etaMins: number;
  deliveryNote?: string | null;
  deliverySlot?: string | null;
  cancelReason?: string | null;
  ratingGiven?: number | null;
  isGiftOrder?: boolean;
  giftMessage?: string | null;
  createdAt: string;
  items?: {
    id: number;
    productId: string;
    variantId: string;
    name: string;
    brand: string;
    variantLabel: string;
    price: number;
    mrp: number;
    quantity: number;
  }[];
  messages?: {
    id: string;
    sender: 'user' | 'rider' | 'crm_agent';
    text: string;
    createdAt: string;
  }[];
}

export interface CustomerSummaryRecord {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  walletBalance: number;
  loyaltyCoins: number;
  isPassMember: boolean;
  preferredHub?: string | null;
  orderCount: number;
  totalSpent: number;
}

export interface SupportTicketRecord {
  id: string;
  orderNumber: string;
  customerName: string;
  issueType: string;
  message: string;
  status: 'Open' | 'Resolved';
  resolutionNote?: string | null;
  createdAt: string;
}

export type LeadStage =
  | 'New'
  | 'Contacted'
  | 'Qualified'
  | 'Proposal'
  | 'Won'
  | 'Lost';

export interface SalesLeadRecord {
  id: string;
  name: string;
  phone: string;
  email: string;
  company: string;
  leadSource: string;
  stage: LeadStage;
  estimatedValue: number;
  assignedTo: string;
  notes: string;
  nextFollowUp?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface StoreCollectionRecord {
  id: string;
  title: string;
  subtitle: string;
  emoji: string;
  badge: string;
  categoryId: string;
  tintBg: string;
  sortOrder: number;
  isActive: boolean;
}

export interface ComboBundleRecord {
  id: string;
  title: string;
  subtitle: string;
  emoji: string;
  comboSavingsLabel: string;
  tintBg: string;
  items: { productId: string; variantId: string }[];
  sortOrder: number;
  isActive: boolean;
}

export interface StorefrontConfigRecord {
  pricing: {
    freeDeliveryThreshold: number;
    passFreeDeliveryThreshold: number;
    baseDeliveryFee: number;
    handlingFee: number;
    carryBagFee: number;
    passPlanPrice: number;
  };
  deliverySlots: {
    id: string;
    label: string;
    subtitle: string;
    isExpress?: boolean;
  }[];
  paymentOptions: {
    id: 'upi' | 'wallet' | 'card' | 'cod';
    title: string;
    subtitle: string;
    badge?: string;
  }[];
  dailyRewards: {
    id: string;
    title: string;
    subtitle: string;
    type: 'cash' | 'coins';
    amount: number;
  }[];
  freeGiftTiers: {
    id: string;
    threshold: number;
    title: string;
    emoji: string;
    value: number;
  }[];
  trendingSearches: string[];
  launchHubs: string[];
  supportIssues: string[];
  faqItems: { q: string; a: string }[];
  deliveryInstructionChips: string[];
  tipAmounts: number[];
  riderQuickMessages: string[];
}

export interface SalesAnalyticsReport {
  averageOrderValue: number;
  cancellationRate: number;
  leadPipelineValue: number;
  wonLeadsValue: number;
  totalLeads: number;
  paymentBreakdown: { method: string; orderCount: number; revenue: number }[];
  hubBreakdown: { hubName: string; orderCount: number; revenue: number }[];
  topProducts: { name: string; brand: string; unitsSold: number; revenue: number }[];
  leadFunnel: { stage: LeadStage; count: number; value: number }[];
}

export interface CrmDashboardStats {
  totalRevenue: number;
  totalOrders: number;
  liveOrders: number;
  deliveredOrders: number;
  cancelledOrders: number;
  openTickets: number;
  lowStockProducts: number;
  publishedProducts: number;
  leadPipelineValue: number;
  activeLeads: number;
  averageOrderValue: number;
}
