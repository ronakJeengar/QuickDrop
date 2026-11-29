import { API_RUNTIME_CONFIG } from '../../core/config/apiConfig';
import {
  Address,
  Category,
  ComboBundle,
  Coupon,
  DailyReward,
  DarkStore,
  DeliverySlotOption,
  DeliverySubscription,
  FreeGiftTier,
  Order,
  OrderStage,
  PaymentMethodId,
  PaymentOption,
  Product,
  ProductShelfTag,
  PromoBanner,
  ShoppingList,
  StoreCollection,
  StorefrontConfig,
  SubscriptionFrequency,
  SupportTicket,
  WalletTransaction,
} from '../../domain/entities/commerce';

export function resolveBackendMediaUrl(raw?: string | null): string | undefined {
  const clean = raw?.trim();
  if (!clean) {
    return undefined;
  }
  if (/^https?:\/\//i.test(clean) || /^data:/i.test(clean)) {
    return clean;
  }
  const base = API_RUNTIME_CONFIG.baseUrl.replace(/\/+$/, '');
  return `${base}${clean.startsWith('/') ? clean : `/${clean}`}`;
}

export interface BackendCategoryDto {
  id: string;
  name: string;
  shortName: string;
  emoji: string;
  imageUrl?: string | null;
  tintBg: string;
  tagline: string;
  subCategories: string[];
  sortOrder?: number;
  isActive?: boolean;
}

export interface BackendProductDto {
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
  isPublished?: boolean;
  variants: { id: string; label: string; price: number; mrp: number }[];
  updatedAt?: string;
}

export interface BackendBannerDto {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaText: string;
  categoryId: string;
  accentBg: string;
  emoji: string;
  imageUrl?: string | null;
  isActive?: boolean;
  sortOrder?: number;
}

export interface BackendCouponDto {
  code: string;
  title: string;
  description: string;
  minOrder: number;
  discountType: 'flat' | 'percent';
  discountValue: number;
  maxDiscount?: number | null;
  isActive?: boolean;
}

export interface BackendOrderDto {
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
  paymentMethod: PaymentMethodId;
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
  createdAt: string;
  items?: {
    id?: number;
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

export interface BackendTicketDto {
  id: string;
  orderNumber: string;
  customerName?: string;
  issueType: string;
  message: string;
  status: 'Open' | 'Resolved';
  resolutionNote?: string | null;
  createdAt: string;
}

export interface BackendAddressDto {
  id: string;
  userId: string;
  label: 'Home' | 'Work' | 'Other';
  flatDetails: string;
  landmark?: string | null;
  area: string;
  etaMins: number;
  isDefault: boolean;
}

export interface BackendWalletTxDto {
  id: string;
  userId: string;
  title: string;
  subtitle: string;
  amount: number;
  type: 'credit' | 'debit';
  createdAt: string;
}

const VALID_SHELF_TAGS = new Set<ProductShelfTag>([
  'bestseller',
  'deal',
  'breakfast',
  'munchies',
  'fresh',
  'impulse',
]);

export function mapBackendCategoryToMobile(dto: BackendCategoryDto): Category {
  return {
    id: dto.id,
    name: dto.name,
    shortName: dto.shortName,
    emoji: dto.emoji || '🛒',
    imageUrl: resolveBackendMediaUrl(dto.imageUrl),
    tintBg: dto.tintBg || '#FFF7ED',
    tagline: dto.tagline || '',
    subCategories: Array.isArray(dto.subCategories) ? dto.subCategories : [],
  };
}

export function mapBackendProductToMobile(dto: BackendProductDto): Product {
  const tags = (dto.tags ?? []).filter((t): t is ProductShelfTag =>
    VALID_SHELF_TAGS.has(t as ProductShelfTag),
  );
  return {
    id: dto.id,
    categoryId: dto.categoryId,
    subCategory: dto.subCategory,
    name: dto.name,
    brand: dto.brand,
    emoji: dto.emoji || '📦',
    imageUrl: resolveBackendMediaUrl(dto.imageUrl),
    badgeText: dto.badgeText ?? undefined,
    deliveryMins: dto.deliveryMins ?? 10,
    isVeg: dto.isVeg ?? true,
    rating: Number(dto.rating ?? 4.7),
    ratingCount: dto.ratingCount || '1k+',
    description: dto.description || '',
    highlights: Array.isArray(dto.highlights) ? dto.highlights : [],
    shelfLife: dto.shelfLife || '3 days',
    variants: Array.isArray(dto.variants) ? dto.variants : [],
    tags,
    stockLeft: dto.stockLeft ?? undefined,
  };
}

export function mapBackendBannerToMobile(dto: BackendBannerDto): PromoBanner {
  return {
    id: dto.id,
    eyebrow: dto.eyebrow,
    title: dto.title,
    subtitle: dto.subtitle,
    ctaText: dto.ctaText,
    categoryId: dto.categoryId,
    accentBg: dto.accentBg || '#1C1917',
    emoji: dto.emoji || '⚡',
    imageUrl: resolveBackendMediaUrl(dto.imageUrl),
  };
}

export interface BackendDarkStoreDto {
  id: string;
  name: string;
  city: string;
  pincode: string;
  etaMins: number;
  isOpen: boolean;
  surgeFee: number;
  surgeReason?: string | null;
}

export interface BackendShoppingListDto {
  id: string;
  userId: string;
  title: string;
  emoji: string;
  subtitle: string;
  items: { productId: string; variantId: string; quantity: number }[];
}

export function mapBackendShoppingListToMobile(
  dto: BackendShoppingListDto,
): ShoppingList {
  return {
    id: dto.id,
    title: dto.title,
    emoji: dto.emoji || '📝',
    subtitle: dto.subtitle,
    items: Array.isArray(dto.items) ? dto.items : [],
  };
}

export function mapBackendDarkStoreToMobile(dto: BackendDarkStoreDto): DarkStore {
  return {
    id: dto.id,
    name: dto.name,
    city: dto.city,
    pincode: dto.pincode,
    etaMins: dto.etaMins,
    isOpen: dto.isOpen,
    surgeFee: dto.surgeFee,
    surgeReason: dto.surgeReason ?? undefined,
  };
}

export interface BackendSubscriptionDto {
  id: string;
  userId: string;
  productId: string;
  variantId: string;
  frequency: SubscriptionFrequency;
  slotLabel: string;
  paused: boolean;
  nextDelivery: string;
}

export function mapBackendSubscriptionToMobile(
  dto: BackendSubscriptionDto,
): DeliverySubscription {
  return {
    id: dto.id,
    productId: dto.productId,
    variantId: dto.variantId,
    frequency: dto.frequency,
    slotLabel: dto.slotLabel,
    paused: dto.paused,
    nextDelivery: dto.nextDelivery,
  };
}

export interface BackendCollectionDto {
  id: string;
  title: string;
  subtitle: string;
  emoji: string;
  badge: string;
  categoryId: string;
  tintBg: string;
}

export function mapBackendCollectionToMobile(
  dto: BackendCollectionDto,
): StoreCollection {
  return {
    id: dto.id,
    title: dto.title,
    subtitle: dto.subtitle,
    emoji: dto.emoji || '🏬',
    badge: dto.badge || 'CURATED',
    categoryId: dto.categoryId,
    tintBg: dto.tintBg || '#FFF7ED',
  };
}

export function mapBackendAddressToMobile(dto: BackendAddressDto): Address {
  return {
    id: dto.id,
    label: dto.label,
    flatDetails: dto.flatDetails,
    landmark: dto.landmark ?? undefined,
    area: dto.area,
    etaMins: dto.etaMins,
    isDefault: dto.isDefault,
  };
}

export function mapBackendWalletTxToMobile(
  dto: BackendWalletTxDto,
): WalletTransaction {
  return {
    id: dto.id,
    title: dto.title,
    subtitle: dto.subtitle,
    amount: dto.amount,
    type: dto.type,
    date: dto.createdAt,
  };
}

export function mapBackendCouponToMobile(dto: BackendCouponDto): Coupon {
  return {
    code: dto.code,
    title: dto.title,
    description: dto.description,
    minOrder: dto.minOrder,
    discountType: dto.discountType,
    discountValue: dto.discountValue,
    maxDiscount: dto.maxDiscount ?? undefined,
  };
}

export function mapBackendOrderToMobile(
  dto: BackendOrderDto,
  emojiByProductId?: Map<string, string>,
): Order {
  return {
    id: dto.id,
    orderNumber: dto.orderNumber,
    createdAt: dto.createdAt,
    hubName: dto.hubName,
    addressSummary: dto.addressSummary,
    items: (dto.items ?? []).map(item => ({
      productId: item.productId,
      variantId: item.variantId,
      name: item.name,
      brand: item.brand,
      emoji: emojiByProductId?.get(item.productId) ?? '🛍️',
      variantLabel: item.variantLabel,
      price: item.price,
      mrp: item.mrp,
      quantity: item.quantity,
    })),
    itemTotal: dto.itemTotal,
    handlingFee: dto.handlingFee,
    deliveryFee: dto.deliveryFee,
    discount: dto.discount,
    tip: dto.tip,
    grandTotal: dto.grandTotal,
    savings: dto.savings,
    paymentMethod: dto.paymentMethod,
    couponCode: dto.couponCode ?? undefined,
    stage: dto.stage,
    riderName: dto.riderName,
    riderPhone: dto.riderPhone,
    riderRating: dto.riderRating,
    riderVehicle: dto.riderVehicle ?? undefined,
    riderDistanceKm: Number(dto.riderDistanceKm ?? 0),
    riderCheckpoint: dto.riderCheckpoint,
    riderMessages: (dto.messages ?? []).map(msg => ({
      id: msg.id,
      sender: msg.sender === 'user' ? 'user' : 'rider',
      text: msg.text,
      time: msg.createdAt,
    })),
    otp: dto.otp,
    etaMins: dto.etaMins,
    deliveryNote: dto.deliveryNote ?? undefined,
    deliverySlot: dto.deliverySlot ?? undefined,
    cancelReason: dto.cancelReason ?? undefined,
    ratingGiven: dto.ratingGiven ?? undefined,
  };
}

export function mapBackendTicketToMobile(
  dto: BackendTicketDto,
): SupportTicket {
  return {
    id: dto.id,
    orderNumber: dto.orderNumber,
    issueType: dto.issueType,
    message: dto.message,
    status: dto.status,
    createdAt: dto.createdAt,
  };
}

export interface BackendComboDto {
  id: string;
  title: string;
  subtitle: string;
  emoji: string;
  comboSavingsLabel: string;
  tintBg: string;
  items: { productId: string; variantId: string }[];
  sortOrder?: number;
  isActive?: boolean;
}

export function mapBackendComboToMobile(dto: BackendComboDto): ComboBundle {
  return {
    id: dto.id,
    title: dto.title,
    subtitle: dto.subtitle,
    emoji: dto.emoji || '🧺',
    comboSavingsLabel: dto.comboSavingsLabel || 'COMBO DEAL',
    tintBg: dto.tintBg || '#FFF7ED',
    items: Array.isArray(dto.items) ? dto.items : [],
  };
}

export interface BackendStorefrontConfigDto {
  pricing?: {
    baseDeliveryFee?: number;
    freeDeliveryThreshold?: number;
    passFreeDeliveryThreshold?: number;
    handlingFee?: number;
    carryBagFee?: number;
    passPlanPrice?: number;
  };
  deliverySlots?: DeliverySlotOption[];
  paymentOptions?: PaymentOption[];
  dailyRewards?: DailyReward[];
  freeGiftTiers?: FreeGiftTier[];
  trendingSearches?: string[];
  launchHubs?: string[];
  supportIssues?: string[];
  faqItems?: { q: string; a: string }[];
  deliveryInstructionChips?: string[];
  tipAmounts?: number[];
  riderQuickMessages?: string[];
}

export function mapBackendStorefrontConfigToMobile(
  dto?: BackendStorefrontConfigDto | null,
): StorefrontConfig {
  return {
    pricing: {
      baseDeliveryFee: Number(dto?.pricing?.baseDeliveryFee ?? 25),
      freeDeliveryThreshold: Number(dto?.pricing?.freeDeliveryThreshold ?? 199),
      passFreeDeliveryThreshold: Number(
        dto?.pricing?.passFreeDeliveryThreshold ?? 99,
      ),
      handlingFee: Number(dto?.pricing?.handlingFee ?? 4),
      carryBagFee: Number(dto?.pricing?.carryBagFee ?? 5),
      passPlanPrice: Number(dto?.pricing?.passPlanPrice ?? 49),
    },
    deliverySlots: Array.isArray(dto?.deliverySlots) ? dto.deliverySlots : [],
    paymentOptions: Array.isArray(dto?.paymentOptions)
      ? dto.paymentOptions
      : [],
    dailyRewards: Array.isArray(dto?.dailyRewards) ? dto.dailyRewards : [],
    freeGiftTiers: Array.isArray(dto?.freeGiftTiers) ? dto.freeGiftTiers : [],
    trendingSearches: Array.isArray(dto?.trendingSearches)
      ? dto.trendingSearches
      : [],
    launchHubs: Array.isArray(dto?.launchHubs) ? dto.launchHubs : [],
    supportIssues: Array.isArray(dto?.supportIssues) ? dto.supportIssues : [],
    faqItems: Array.isArray(dto?.faqItems) ? dto.faqItems : [],
    deliveryInstructionChips: Array.isArray(dto?.deliveryInstructionChips)
      ? dto.deliveryInstructionChips
      : [],
    tipAmounts: Array.isArray(dto?.tipAmounts) ? dto.tipAmounts : [],
    riderQuickMessages: Array.isArray(dto?.riderQuickMessages)
      ? dto.riderQuickMessages
      : [],
  };
}
