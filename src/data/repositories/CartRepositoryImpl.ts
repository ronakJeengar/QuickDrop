import { APP_CONSTANTS } from '../../core/constants/appConstants';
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

export const CART_CARRY_BAG_FEE = APP_CONSTANTS.CARRY_BAG_FEE;

export class CartRepositoryImpl implements CartRepository {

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
    const productById = new Map(products.map(p => [p.id, p]));
    const totalByProduct = new Map<string, number>();
    const indexByKey = new Map<string, number>();
    const nextItems = items.map((item, idx) => {
      totalByProduct.set(
        item.productId,
        (totalByProduct.get(item.productId) ?? 0) + item.quantity,
      );
      indexByKey.set(`${item.productId}::${item.variantId}`, idx);
      return { ...item };
    });

    let skippedCount = 0;
    for (const entry of entries) {
      const requested = Math.floor(entry.quantity ?? 1);
      const product = productById.get(entry.productId);
      if (!product || requested <= 0) {
        if (requested > 0) {
          skippedCount += 1;
        }
        continue;
      }
      const targetVariant =
        (entry.variantId
          ? product.variants.find(v => v.id === entry.variantId)
          : undefined) ?? product.variants[0];
      if (!targetVariant) {
        skippedCount += 1;
        continue;
      }

      const currentProductQty = totalByProduct.get(product.id) ?? 0;
      const allowedDelta =
        typeof product.stockLeft === 'number'
          ? Math.max(0, Math.min(requested, product.stockLeft - currentProductQty))
          : requested;

      if (allowedDelta < requested) {
        skippedCount += 1;
      }
      if (allowedDelta <= 0) {
        continue;
      }

      totalByProduct.set(product.id, currentProductQty + allowedDelta);
      const key = `${product.id}::${targetVariant.id}`;
      const existingIdx = indexByKey.get(key);
      if (existingIdx === undefined) {
        indexByKey.set(key, nextItems.length);
        nextItems.push({
          productId: product.id,
          variantId: targetVariant.id,
          quantity: allowedDelta,
        });
      } else {
        nextItems[existingIdx].quantity += allowedDelta;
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
    const qtyByProduct = new Map<string, number>();
    for (const item of items) {
      qtyByProduct.set(
        item.productId,
        (qtyByProduct.get(item.productId) ?? 0) + item.quantity,
      );
    }

    return products.map(product => {
      if (typeof product.stockLeft !== 'number') {
        return product;
      }
      const deltaQty = qtyByProduct.get(product.id) ?? 0;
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
    coupons: Coupon[] = [],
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

  validateCoupon(
    code: string,
    itemTotal: number,
    coupons: Coupon[] = [],
  ): CouponValidationOutcome {
    const normalized = code.trim().toUpperCase();
    if (!normalized) {
      return { valid: false, message: 'Enter a promo code' };
    }
    const found = coupons.find(c => c.code === normalized);
    if (!found) {
      return {
        valid: false,
        message: 'Invalid or expired promo code.',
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
      surgeFee = 0,
      isPassMember,
      noCarryBag = false,
      redeemCoins = false,
      availableCoins = 0,
      coupons = [],
      pricing,
      freeGiftTiers = [],
    } = params;

    const handlingRate = pricing?.handlingFee ?? APP_CONSTANTS.HANDLING_FEE;
    const bagRate = pricing?.carryBagFee ?? CART_CARRY_BAG_FEE;
    const baseDeliveryFee =
      pricing?.baseDeliveryFee ?? APP_CONSTANTS.BASE_DELIVERY_FEE;
    const regularFreeThreshold =
      pricing?.freeDeliveryThreshold ??
      APP_CONSTANTS.FREE_DELIVERY_THRESHOLD_REGULAR;
    const passFreeThreshold =
      pricing?.passFreeDeliveryThreshold ??
      APP_CONSTANTS.FREE_DELIVERY_THRESHOLD_PASS;

    const productById = new Map(products.map(p => [p.id, p]));
    let itemCount = 0;
    let itemTotal = 0;
    let mrpTotal = 0;

    for (const item of cartItems) {
      const product = productById.get(item.productId);
      const variant = product?.variants.find(v => v.id === item.variantId);
      if (!product || !variant) {
        continue;
      }
      itemCount += item.quantity;
      itemTotal += variant.price * item.quantity;
      mrpTotal += variant.mrp * item.quantity;
    }

    const productSavings = Math.max(0, mrpTotal - itemTotal);
    const handlingFee = itemCount > 0 ? handlingRate : 0;
    const bagFee = itemCount > 0 && !noCarryBag ? bagRate : 0;
    const freeThreshold = isPassMember
      ? passFreeThreshold
      : regularFreeThreshold;
    const freeDeliveryRemaining = Math.max(0, freeThreshold - itemTotal);
    const deliveryFee =
      itemCount === 0 || itemTotal >= freeThreshold ? 0 : baseDeliveryFee;

    const coupon = appliedCouponCode
      ? coupons.find(
          c => c.code.toUpperCase() === appliedCouponCode.trim().toUpperCase(),
        )
      : undefined;
    const couponDiscount = this.computeCouponDiscount(coupon, itemTotal);

    const maxCoinDiscount = Math.min(
      availableCoins,
      APP_CONSTANTS.MAX_COINS_DISCOUNT_PER_ORDER,
      Math.floor(itemTotal * APP_CONSTANTS.COINS_MAX_PERCENT_OF_TOTAL),
    );
    const coinsDiscount =
      redeemCoins && itemCount > 0 ? Math.max(0, maxCoinDiscount) : 0;

    const unlockedTiers = freeGiftTiers.filter(t => itemTotal >= t.threshold);
    const unlockedGift =
      unlockedTiers.length > 0 ? unlockedTiers[unlockedTiers.length - 1] : null;
    const nextGiftTier =
      freeGiftTiers.find(t => itemTotal < t.threshold) ?? null;

    const effectiveTip = itemCount > 0 ? tip : 0;
    const effectiveSurge = itemCount > 0 ? Math.max(0, surgeFee) : 0;
    const grandTotal = Math.max(
      0,
      itemTotal +
        handlingFee +
        bagFee +
        deliveryFee +
        effectiveSurge +
        effectiveTip -
        couponDiscount -
        coinsDiscount,
    );
    const deliveryWaivedSaving =
      itemCount > 0 && deliveryFee === 0 ? baseDeliveryFee : 0;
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
      surgeFee: effectiveSurge,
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
