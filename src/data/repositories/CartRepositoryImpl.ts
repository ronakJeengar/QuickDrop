import {
  CartItem,
  CartTotals,
  Coupon,
  Product,
} from '../../domain/entities/commerce';
import {
  CartRepository,
  ComputeCartTotalsParams,
  CouponValidationOutcome,
  StockMergeOutcome,
} from '../../domain/repositories/CartRepository';
import { CatalogRemoteDataSource } from '../datasources/RemoteDataSources';
import {
  BASE_DELIVERY_FEE,
  FREE_DELIVERY_THRESHOLD,
  FREE_GIFT_TIERS,
  HANDLING_FEE,
} from '../mockCatalog';

export const CART_CARRY_BAG_FEE = 5;

export class CartRepositoryImpl implements CartRepository {
  constructor(private readonly catalogDataSource: CatalogRemoteDataSource) {}

  private getCoupons(): Coupon[] {
    return this.catalogDataSource.getSeedCoupons();
  }

  mergeItemWithStock(
    items: CartItem[],
    products: Product[],
    productId: string,
    variantId: string | undefined,
    deltaQty: number,
  ): StockMergeOutcome {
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

  mergeItemsBatch(
    items: CartItem[],
    products: Product[],
    entries: { productId: string; variantId?: string; quantity?: number }[],
  ): { nextItems: CartItem[]; skippedCount: number } {
    let nextItems = [...items];
    let skippedCount = 0;
    for (const entry of entries) {
      const requested = entry.quantity ?? 1;
      const outcome = this.mergeItemWithStock(
        nextItems,
        products,
        entry.productId,
        entry.variantId,
        requested,
      );
      nextItems = outcome.nextItems;
      if (outcome.addedQty < requested) {
        skippedCount += 1;
      }
    }
    return { nextItems, skippedCount };
  }

  setItemQuantityWithStock(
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

  private adjustStock(
    products: Product[],
    items: { productId: string; quantity: number }[],
    direction: -1 | 1,
  ): Product[] {
    return products.map(product => {
      if (typeof product.stockLeft !== 'number') {
        return product;
      }
      const deltaQty = items
        .filter(i => i.productId === product.id)
        .reduce((sum, i) => sum + i.quantity, 0);
      if (deltaQty <= 0) {
        return product;
      }
      return {
        ...product,
        stockLeft: Math.max(0, product.stockLeft + direction * deltaQty),
      };
    });
  }

  deductStock(
    products: Product[],
    items: { productId: string; quantity: number }[],
  ): Product[] {
    return this.adjustStock(products, items, -1);
  }

  restoreStock(
    products: Product[],
    items: { productId: string; quantity: number }[],
  ): Product[] {
    return this.adjustStock(products, items, 1);
  }

  computeCouponDiscount(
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

  findBestCoupon(
    itemTotal: number,
    coupons: Coupon[] = this.getCoupons(),
  ): { coupon: Coupon; saving: number } | null {
    let best: { coupon: Coupon; saving: number } | null = null;
    for (const coupon of coupons) {
      const saving = this.computeCouponDiscount(coupon, itemTotal);
      if (saving > 0 && (!best || saving > best.saving)) {
        best = { coupon, saving };
      }
    }
    return best;
  }

  validateCoupon(code: string, itemTotal: number): CouponValidationOutcome {
    const normalized = code.trim().toUpperCase();
    if (!normalized) {
      return { valid: false, message: 'Enter a promo code' };
    }
    const found = this.getCoupons().find(c => c.code === normalized);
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
  }

  computeTotals(params: ComputeCartTotalsParams): CartTotals {
    const {
      cartItems,
      products,
      appliedCouponCode,
      tip,
      isPassMember,
      noCarryBag = false,
      redeemCoins = false,
      availableCoins = 0,
    } = params;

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
    const bagFee = itemCount > 0 && !noCarryBag ? CART_CARRY_BAG_FEE : 0;
    const freeThreshold = isPassMember ? 99 : FREE_DELIVERY_THRESHOLD;
    const freeDeliveryRemaining = Math.max(0, freeThreshold - itemTotal);
    const deliveryFee =
      itemCount === 0 || itemTotal >= freeThreshold ? 0 : BASE_DELIVERY_FEE;

    const coupon = appliedCouponCode
      ? this.getCoupons().find(
          c => c.code.toUpperCase() === appliedCouponCode.trim().toUpperCase(),
        )
      : undefined;
    const couponDiscount = this.computeCouponDiscount(coupon, itemTotal);

    const maxCoinDiscount = Math.min(
      availableCoins,
      30,
      Math.floor(itemTotal * 0.2),
    );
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
    const coinsEarned =
      itemCount > 0 ? Math.max(2, Math.floor(itemTotal / 25)) : 0;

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
}
