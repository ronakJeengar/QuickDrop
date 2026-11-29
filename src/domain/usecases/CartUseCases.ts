import { CartItem, Coupon, Product } from '../entities/commerce';
import {
  CartRepository,
  ComputeCartTotalsParams,
} from '../repositories/CartRepository';

export class CartUseCases {
  constructor(private readonly cartRepo: CartRepository) {}

  addItemWithStock(
    items: CartItem[],
    products: Product[],
    productId: string,
    variantId: string | undefined,
    quantity = 1,
  ) {
    return this.cartRepo.mergeItemWithStock(
      items,
      products,
      productId,
      variantId,
      quantity,
    );
  }

  addItemsBatchWithStock(
    items: CartItem[],
    products: Product[],
    entries: { productId: string; variantId?: string; quantity?: number }[],
  ) {
    return this.cartRepo.mergeItemsBatch(items, products, entries);
  }

  computeCouponDiscount(
    coupon: Parameters<CartRepository['computeCouponDiscount']>[0],
    itemTotal: number,
  ) {
    return this.cartRepo.computeCouponDiscount(coupon, itemTotal);
  }

  setItemQuantityWithStock(
    items: CartItem[],
    products: Product[],
    productId: string,
    variantId: string,
    desiredQuantity: number,
  ) {
    return this.cartRepo.setItemQuantityWithStock(
      items,
      products,
      productId,
      variantId,
      desiredQuantity,
    );
  }

  deductStockForOrder(
    products: Product[],
    items: { productId: string; quantity: number }[],
  ) {
    return this.cartRepo.deductStock(products, items);
  }

  restoreStockFromOrder(
    products: Product[],
    items: { productId: string; quantity: number }[],
  ) {
    return this.cartRepo.restoreStock(products, items);
  }

  calculateTotals(params: ComputeCartTotalsParams) {
    return this.cartRepo.computeTotals(params);
  }

  validateCoupon(code: string, itemTotal: number, coupons: Coupon[] = []) {
    return this.cartRepo.validateCoupon(code, itemTotal, coupons);
  }

  findBestCoupon(itemTotal: number, coupons: Coupon[] = []) {
    return this.cartRepo.findBestCoupon(itemTotal, coupons);
  }
}
