import {
  BASE_DELIVERY_FEE,
  CATEGORIES,
  COUPONS,
  FREE_DELIVERY_THRESHOLD,
  FREE_GIFT_TIERS,
  HANDLING_FEE,
  INITIAL_ADDRESSES,
  INITIAL_ORDERS,
  INITIAL_USER,
  PAYMENT_OPTIONS,
  PRODUCTS,
  PROMO_BANNERS,
  STORE_COLLECTIONS,
} from '../data/mockCatalog';
import {
  Address,
  ApiResponse,
  CartItem,
  Category,
  Coupon,
  FreeGiftTier,
  Order,
  OrderItemSnapshot,
  OrderStage,
  PaymentMethodId,
  Product,
  PromoBanner,
  SortOption,
  StoreCollection,
  UserProfile,
} from '../types/commerce';

/**
 * Backend integration boundary.
 * Replace static returns with HTTP requests (e.g. fetch(`${API_BASE_URL}/...`))
 * once the QuickDrop backend services are deployed.
 */
export const API_CONFIG = {
  baseUrl: 'https://api.quickdrop.local/v1',
  mode: 'static_mock' as const,
};

function ok<T>(data: T): Promise<ApiResponse<T>> {
  return Promise.resolve({
    data,
    source: 'static_mock',
    timestamp: new Date().toISOString(),
  });
}

export function formatIndianPhoneInput(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 10);
  if (digits.length <= 5) {
    return digits;
  }
  return `${digits.slice(0, 5)} ${digits.slice(5)}`;
}

export function computeCouponDiscount(
  coupon: Coupon | undefined,
  itemTotal: number,
): number {
  if (!coupon || itemTotal < coupon.minOrder) {
    return 0;
  }
  if (coupon.discountType === 'flat') {
    return Math.min(coupon.discountValue, itemTotal);
  }
  const raw = Math.round((itemTotal * coupon.discountValue) / 100);
  return coupon.maxDiscount ? Math.min(raw, coupon.maxDiscount) : raw;
}

export function findBestCoupon(
  itemTotal: number,
  coupons: Coupon[] = COUPONS,
): { coupon: Coupon; saving: number } | null {
  let best: { coupon: Coupon; saving: number } | null = null;
  for (const coupon of coupons) {
    const saving = computeCouponDiscount(coupon, itemTotal);
    if (saving > 0 && (!best || saving > best.saving)) {
      best = { coupon, saving };
    }
  }
  return best;
}

export function mergeCartItemWithStock(
  items: CartItem[],
  products: Product[],
  productId: string,
  variantId: string | undefined,
  deltaQty: number,
): {
  nextItems: CartItem[];
  addedQty: number;
  stockLimit?: number;
  product?: Product;
  variantLabel?: string;
} {
  const product = products.find(p => p.id === productId);
  if (!product || deltaQty <= 0) {
    return { nextItems: items, addedQty: 0 };
  }
  const targetVariant =
    (variantId
      ? product.variants.find(v => v.id === variantId)
      : undefined) ?? product.variants[0];
  if (!targetVariant) {
    return { nextItems: items, addedQty: 0, product };
  }
  const totalForProduct = items
    .filter(item => item.productId === productId)
    .reduce((sum, item) => sum + item.quantity, 0);
  const stockLimit =
    typeof product.stockLeft === 'number' ? product.stockLeft : undefined;
  const allowedDelta =
    stockLimit !== undefined
      ? Math.max(0, Math.min(Math.floor(deltaQty), stockLimit - totalForProduct))
      : Math.floor(deltaQty);

  if (allowedDelta <= 0) {
    return {
      nextItems: items,
      addedQty: 0,
      stockLimit,
      product,
      variantLabel: targetVariant.label,
    };
  }

  const existingIndex = items.findIndex(
    item =>
      item.productId === productId && item.variantId === targetVariant.id,
  );
  const nextItems =
    existingIndex === -1
      ? [
          ...items,
          { productId, variantId: targetVariant.id, quantity: allowedDelta },
        ]
      : items.map((item, idx) =>
          idx === existingIndex
            ? { ...item, quantity: item.quantity + allowedDelta }
            : item,
        );
  return {
    nextItems,
    addedQty: allowedDelta,
    stockLimit,
    product,
    variantLabel: targetVariant.label,
  };
}

export function setCartItemQuantityWithStock(
  items: CartItem[],
  products: Product[],
  productId: string,
  variantId: string,
  desiredQuantity: number,
): CartItem[] {
  const product = products.find(p => p.id === productId);
  if (!product) {
    return items;
  }
  const desired = Math.floor(desiredQuantity);
  if (desired <= 0) {
    return items.filter(
      item => !(item.productId === productId && item.variantId === variantId),
    );
  }
  if (product.stockLeft === 0) {
    return items;
  }
  const otherVariantsQty = items
    .filter(
      item => item.productId === productId && item.variantId !== variantId,
    )
    .reduce((sum, item) => sum + item.quantity, 0);
  const maxAllowed =
    typeof product.stockLeft === 'number'
      ? Math.max(0, product.stockLeft - otherVariantsQty)
      : desired;
  const clamped = Math.min(desired, maxAllowed);
  if (clamped <= 0) {
    return items.filter(
      item => !(item.productId === productId && item.variantId === variantId),
    );
  }
  const exists = items.some(
    item => item.productId === productId && item.variantId === variantId,
  );
  if (!exists) {
    return [...items, { productId, variantId, quantity: clamped }];
  }
  return items.map(item =>
    item.productId === productId && item.variantId === variantId
      ? { ...item, quantity: clamped }
      : item,
  );
}

export function deductProductStock(
  products: Product[],
  items: { productId: string; quantity: number }[],
): Product[] {
  return products.map(product => {
    if (typeof product.stockLeft !== 'number') {
      return product;
    }
    const orderedQty = items
      .filter(i => i.productId === product.id)
      .reduce((sum, i) => sum + i.quantity, 0);
    if (orderedQty <= 0) {
      return product;
    }
    return {
      ...product,
      stockLeft: Math.max(0, product.stockLeft - orderedQty),
    };
  });
}

export function restoreProductStock(
  products: Product[],
  items: { productId: string; quantity: number }[],
): Product[] {
  return products.map(product => {
    if (typeof product.stockLeft !== 'number') {
      return product;
    }
    const restoredQty = items
      .filter(i => i.productId === product.id)
      .reduce((sum, i) => sum + i.quantity, 0);
    if (restoredQty <= 0) {
      return product;
    }
    return {
      ...product,
      stockLeft: product.stockLeft + restoredQty,
    };
  });
}

export const ORDER_STAGE_SEQUENCE: OrderStage[] = [
  'confirmed',
  'packing',
  'assigned',
  'out_for_delivery',
  'delivered',
];

export const ORDER_STAGE_TELEMETRY: Record<
  OrderStage,
  { distanceKm: number; checkpoint: string }
> = {
  confirmed: {
    distanceKm: 1.8,
    checkpoint: 'Dark Store Dispatch Bay',
  },
  packing: {
    distanceKm: 1.5,
    checkpoint: 'Items packed & sealed at Dark Store',
  },
  assigned: {
    distanceKm: 1.1,
    checkpoint: 'Rider picked up bag · Heading out',
  },
  out_for_delivery: {
    distanceKm: 0.4,
    checkpoint: 'Turning onto 100 Feet Road · Almost there',
  },
  delivered: {
    distanceKm: 0,
    checkpoint: 'Handed over at your doorstep',
  },
  cancelled: {
    distanceKm: 0,
    checkpoint: 'Order cancelled',
  },
};

export const FREE_DELIVERY_BAG_FEE = 5;

export interface CartTotals {
  itemCount: number;
  itemTotal: number;
  mrpTotal: number;
  productSavings: number;
  handlingFee: number;
  bagFee: number;
  deliveryFee: number;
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

export function computeCartTotals(
  cartItems: CartItem[],
  products: Product[],
  appliedCouponCode: string | null,
  tip: number,
  isPassMember: boolean,
  noCarryBag = false,
  redeemCoins = false,
  availableCoins = 0,
): CartTotals {
  let itemCount = 0;
  let itemTotal = 0;
  let mrpTotal = 0;

  for (const item of cartItems) {
    const product = products.find(p => p.id === item.productId);
    const variant = product?.variants.find(v => v.id === item.variantId);
    if (!product || !variant) {
      continue;
    }
    itemCount += item.quantity;
    itemTotal += variant.price * item.quantity;
    mrpTotal += variant.mrp * item.quantity;
  }

  const productSavings = Math.max(0, mrpTotal - itemTotal);
  const handlingFee = itemCount > 0 ? HANDLING_FEE : 0;
  const bagFee = itemCount > 0 && !noCarryBag ? FREE_DELIVERY_BAG_FEE : 0;
  const freeThreshold = isPassMember ? 99 : FREE_DELIVERY_THRESHOLD;
  const freeDeliveryRemaining = Math.max(0, freeThreshold - itemTotal);
  const deliveryFee =
    itemCount === 0 || itemTotal >= freeThreshold ? 0 : BASE_DELIVERY_FEE;

  const coupon = appliedCouponCode
    ? COUPONS.find(
        c => c.code.toUpperCase() === appliedCouponCode.trim().toUpperCase(),
      )
    : undefined;
  const couponDiscount = computeCouponDiscount(coupon, itemTotal);

  const maxCoinDiscount = Math.min(availableCoins, 30, Math.floor(itemTotal * 0.2));
  const coinsDiscount =
    redeemCoins && itemCount > 0 ? Math.max(0, maxCoinDiscount) : 0;

  const unlockedTiers = FREE_GIFT_TIERS.filter(t => itemTotal >= t.threshold);
  const unlockedGift =
    unlockedTiers.length > 0 ? unlockedTiers[unlockedTiers.length - 1] : null;
  const nextGiftTier =
    FREE_GIFT_TIERS.find(t => itemTotal < t.threshold) ?? null;

  const effectiveTip = itemCount > 0 ? tip : 0;
  const grandTotal = Math.max(
    0,
    itemTotal +
      handlingFee +
      bagFee +
      deliveryFee +
      effectiveTip -
      couponDiscount -
      coinsDiscount,
  );
  const deliveryWaivedSaving =
    itemCount > 0 && deliveryFee === 0 ? BASE_DELIVERY_FEE : 0;
  const coinsEarned = itemCount > 0 ? Math.max(2, Math.floor(itemTotal / 25)) : 0;

  return {
    itemCount,
    itemTotal,
    mrpTotal,
    productSavings,
    handlingFee,
    bagFee,
    deliveryFee,
    freeDeliveryRemaining,
    couponDiscount,
    coinsDiscount,
    coinsEarned,
    unlockedGift,
    nextGiftTier,
    tip: effectiveTip,
    grandTotal,
    totalSavings:
      productSavings +
      couponDiscount +
      coinsDiscount +
      deliveryWaivedSaving +
      (unlockedGift?.value ?? 0),
  };
}

export const catalogService = {
  getHomeFeed: () =>
    ok({
      categories: CATEGORIES as Category[],
      banners: PROMO_BANNERS as PromoBanner[],
      stores: STORE_COLLECTIONS as StoreCollection[],
      products: PRODUCTS as Product[],
    }),

  searchProducts: (query: string, categoryId?: string): Product[] => {
    const q = query.trim().toLowerCase();
    return PRODUCTS.filter(product => {
      if (categoryId && product.categoryId !== categoryId) {
        return false;
      }
      if (!q) {
        return true;
      }
      return (
        product.name.toLowerCase().includes(q) ||
        product.brand.toLowerCase().includes(q) ||
        product.subCategory.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q)
      );
    });
  },

  sortProducts: (list: Product[], sortBy: SortOption): Product[] => {
    if (sortBy === 'relevance') {
      return list;
    }
    const copy = [...list];
    if (sortBy === 'price_asc') {
      return copy.sort((a, b) => a.variants[0].price - b.variants[0].price);
    }
    if (sortBy === 'price_desc') {
      return copy.sort((a, b) => b.variants[0].price - a.variants[0].price);
    }
    return copy.sort((a, b) => {
      const discA =
        a.variants[0].mrp > 0
          ? (a.variants[0].mrp - a.variants[0].price) / a.variants[0].mrp
          : 0;
      const discB =
        b.variants[0].mrp > 0
          ? (b.variants[0].mrp - b.variants[0].price) / b.variants[0].mrp
          : 0;
      return discB - discA;
    });
  },
};

export const couponService = {
  listCoupons: () => ok(COUPONS),
  validateCoupon: (
    code: string,
    itemTotal: number,
  ): { valid: boolean; coupon?: Coupon; message: string } => {
    const normalized = code.trim().toUpperCase();
    if (!normalized) {
      return { valid: false, message: 'Enter a promo code' };
    }
    const found = COUPONS.find(c => c.code === normalized);
    if (!found) {
      return {
        valid: false,
        message: 'Invalid code. Try QUICK50, FIRSTDROP or WEEKEND20',
      };
    }
    if (itemTotal < found.minOrder) {
      return {
        valid: false,
        message: `Add ₹${found.minOrder - itemTotal} more to apply ${found.code}`,
      };
    }
    return { valid: true, coupon: found, message: `${found.code} applied!` };
  },
};

export const addressService = {
  listAddresses: () => ok(INITIAL_ADDRESSES as Address[]),
};

export const orderService = {
  listOrders: () => ok(INITIAL_ORDERS as Order[]),
  listPaymentOptions: () => ok(PAYMENT_OPTIONS),
  buildOrderFromCart: (params: {
    cartItems: CartItem[];
    products: Product[];
    address: Address;
    totals: CartTotals;
    paymentMethod: PaymentMethodId;
    couponCode: string | null;
    deliveryNote?: string;
    deliverySlot?: string;
    isGiftOrder?: boolean;
    giftMessage?: string;
  }): Order => {
    const snapshots: OrderItemSnapshot[] = [];
    for (const item of params.cartItems) {
      const product = params.products.find(p => p.id === item.productId);
      const variant = product?.variants.find(v => v.id === item.variantId);
      if (!product || !variant) {
        continue;
      }
      snapshots.push({
        productId: product.id,
        variantId: variant.id,
        name: product.name,
        brand: product.brand,
        emoji: product.emoji,
        variantLabel: variant.label,
        price: variant.price,
        mrp: variant.mrp,
        quantity: item.quantity,
      });
    }

    const randomNum = Math.floor(85000 + Math.random() * 14000);
    const areaTitle = params.address.area.split(',')[0] || 'Central';
    return {
      id: `ord-${Date.now()}`,
      orderNumber: `QD-${randomNum}`,
      createdAt: 'Just now',
      hubName: `${areaTitle} Dark Store`,
      addressSummary: `${params.address.label} · ${params.address.flatDetails}, ${params.address.area}`,
      items: snapshots,
      itemTotal: params.totals.itemTotal,
      handlingFee: params.totals.handlingFee,
      deliveryFee: params.totals.deliveryFee,
      discount: params.totals.couponDiscount,
      tip: params.totals.tip,
      grandTotal: params.totals.grandTotal,
      savings: params.totals.totalSavings,
      paymentMethod: params.paymentMethod,
      couponCode: params.couponCode ?? undefined,
      stage: 'confirmed' as OrderStage,
      riderName: 'Vikram K.',
      riderPhone: '+91 98112 34560',
      riderRating: '4.9',
      riderVehicle: 'EV Scooter · KA-03-EV-4829',
      riderDistanceKm: 1.8,
      riderCheckpoint: `${areaTitle} Dark Store Dispatch Bay`,
      riderMessages: [
        {
          id: `rmsg-init-${Date.now()}`,
          sender: 'rider',
          text: 'Hi! I am Vikram, your QuickDrop delivery partner. I will pick up your order as soon as packing finishes.',
          time: 'Just now',
        },
      ],
      otp: String(Math.floor(1000 + Math.random() * 9000)),
      etaMins: params.address.etaMins,
      deliveryNote: params.deliveryNote?.trim() || undefined,
      deliverySlot: params.deliverySlot ?? '⚡ Instant (10 mins)',
      coinsDiscount: params.totals.coinsDiscount || undefined,
      coinsEarned: params.totals.coinsEarned,
      freeGiftTitle: params.totals.unlockedGift?.title,
      isGiftOrder: params.isGiftOrder || undefined,
      giftMessage:
        params.isGiftOrder && params.giftMessage?.trim()
          ? params.giftMessage.trim()
          : undefined,
    };
  },
};

export const authService = {
  getSession: () => ok(INITIAL_USER as UserProfile),
};
