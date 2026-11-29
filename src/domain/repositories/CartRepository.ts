import {
  CartItem,
  CartTotals,
  Coupon,
  FreeGiftTier,
  Product,
  StorefrontPricing,
} from '../entities/commerce';

export interface StockMergeOutcome {
  nextItems: CartItem[];
  addedQty: number;
  stockLimit?: number;
  product?: Product;
  variantLabel?: string;
}

export interface CouponValidationOutcome {
  valid: boolean;
  coupon?: Coupon;
  message: string;
}

export interface ComputeCartTotalsParams {
  cartItems: CartItem[];
  products: Product[];
  appliedCouponCode: string | null;
  tip: number;
  surgeFee?: number;
  isPassMember: boolean;
  noCarryBag?: boolean;
  redeemCoins?: boolean;
  availableCoins?: number;
  coupons?: Coupon[];
  pricing?: StorefrontPricing;
  freeGiftTiers?: FreeGiftTier[];
}

export interface CartRepository {
  mergeItemWithStock(
    items: CartItem[],
    products: Product[],
    productId: string,
    variantId: string | undefined,
    deltaQty: number,
  ): StockMergeOutcome;
  mergeItemsBatch(
    items: CartItem[],
    products: Product[],
    entries: { productId: string; variantId?: string; quantity?: number }[],
  ): { nextItems: CartItem[]; skippedCount: number };
  setItemQuantityWithStock(
    items: CartItem[],
    products: Product[],
    productId: string,
    variantId: string,
    desiredQuantity: number,
  ): CartItem[];
  deductStock(
    products: Product[],
    items: { productId: string; quantity: number }[],
  ): Product[];
  restoreStock(
    products: Product[],
    items: { productId: string; quantity: number }[],
  ): Product[];
  computeCouponDiscount(coupon: Coupon | undefined, itemTotal: number): number;
  findBestCoupon(
    itemTotal: number,
    coupons?: Coupon[],
  ): { coupon: Coupon; saving: number } | null;
  validateCoupon(
    code: string,
    itemTotal: number,
    coupons?: Coupon[],
  ): CouponValidationOutcome;
  computeTotals(params: ComputeCartTotalsParams): CartTotals;
}
