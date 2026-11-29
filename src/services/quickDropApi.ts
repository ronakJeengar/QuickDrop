import { API_RUNTIME_CONFIG } from '../core/config/apiConfig';
import { appContainer } from '../core/di/container';
import { Result } from '../core/types/Result';
import {
  CART_CARRY_BAG_FEE,
  DOMAIN_ORDER_STAGE_SEQUENCE,
  DOMAIN_ORDER_STAGE_TELEMETRY,
} from '../data/repositories';
import {
  Address,
  ApiResponse,
  CartItem,
  CartTotals,
  Category,
  Coupon,
  Order,
  OrderStage,
  PaymentMethodId,
  Product,
  PromoBanner,
  SortOption,
  StoreCollection,
  UserProfile,
} from '../domain/entities/commerce';
import { BuildOrderParams } from '../domain/repositories/OrderRepository';

export type { CartTotals };

/**
 * Compatibility facade delegating directly to the Clean Architecture DI UseCases.
 */
export const API_CONFIG = {
  baseUrl: API_RUNTIME_CONFIG.baseUrl,
  mode: 'static_mock' as const,
};

function toApiResponse<T>(result: Result<T>, fallback: () => T): ApiResponse<T> {
  if (result.ok) {
    return {
      data: result.data,
      source: result.meta.source,
      timestamp: result.meta.timestamp,
    };
  }
  return {
    data: fallback(),
    source: 'static_mock',
    timestamp: result.meta.timestamp,
  };
}

export function formatIndianPhoneInput(raw: string): string {
  return appContainer.authUseCases.formatIndianPhone(raw);
}

export function computeCouponDiscount(
  coupon: Coupon | undefined,
  itemTotal: number,
): number {
  return appContainer.cartUseCases.computeCouponDiscount(coupon, itemTotal);
}

export function findBestCoupon(
  itemTotal: number,
  coupons?: Coupon[],
): { coupon: Coupon; saving: number } | null {
  if (!coupons) {
    return appContainer.cartUseCases.findBestCoupon(itemTotal);
  }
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
) {
  return appContainer.cartUseCases.addItemWithStock(
    items,
    products,
    productId,
    variantId,
    deltaQty,
  );
}

export function setCartItemQuantityWithStock(
  items: CartItem[],
  products: Product[],
  productId: string,
  variantId: string,
  desiredQuantity: number,
): CartItem[] {
  return appContainer.cartUseCases.setItemQuantityWithStock(
    items,
    products,
    productId,
    variantId,
    desiredQuantity,
  );
}

export function deductProductStock(
  products: Product[],
  items: { productId: string; quantity: number }[],
): Product[] {
  return appContainer.cartUseCases.deductStockForOrder(products, items);
}

export function restoreProductStock(
  products: Product[],
  items: { productId: string; quantity: number }[],
): Product[] {
  return appContainer.cartUseCases.restoreStockFromOrder(products, items);
}

export const ORDER_STAGE_SEQUENCE: OrderStage[] = DOMAIN_ORDER_STAGE_SEQUENCE;
export const ORDER_STAGE_TELEMETRY = DOMAIN_ORDER_STAGE_TELEMETRY;
export const FREE_DELIVERY_BAG_FEE = CART_CARRY_BAG_FEE;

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
  return appContainer.cartUseCases.calculateTotals({
    cartItems,
    products,
    appliedCouponCode,
    tip,
    isPassMember,
    noCarryBag,
    redeemCoins,
    availableCoins,
  });
}

export const catalogService = {
  getHomeFeed: async (): Promise<
    ApiResponse<{
      categories: Category[];
      banners: PromoBanner[];
      stores: StoreCollection[];
      products: Product[];
    }>
  > =>
    toApiResponse(await appContainer.catalogUseCases.getHomeFeed(), () => {
      const seed = appContainer.catalogUseCases.getInitialCatalog();
      return {
        categories: seed.categories,
        banners: [],
        stores: [],
        products: seed.products,
      };
    }),

  searchProducts: (query: string, categoryId?: string): Product[] =>
    appContainer.catalogUseCases.searchProducts(query, categoryId),

  sortProducts: (list: Product[], sortBy: SortOption): Product[] =>
    appContainer.catalogUseCases.sortProducts(list, sortBy),
};

export const couponService = {
  listCoupons: async (): Promise<ApiResponse<Coupon[]>> => ({
    data: appContainer.catalogUseCases.getInitialCatalog().coupons,
    source: 'static_mock',
    timestamp: new Date().toISOString(),
  }),

  validateCoupon: (code: string, itemTotal: number) =>
    appContainer.cartUseCases.validateCoupon(code, itemTotal),
};

export const addressService = {
  listAddresses: async (): Promise<ApiResponse<Address[]>> =>
    toApiResponse(
      await appContainer.accountUseCases.listAddresses(),
      () => appContainer.accountUseCases.getInitialAccountData().addresses,
    ),
};

export const orderService = {
  listOrders: async (): Promise<ApiResponse<Order[]>> =>
    toApiResponse(
      await appContainer.orderUseCases.listOrders(),
      () => appContainer.orderUseCases.getInitialOrders(),
    ),

  listPaymentOptions: async () =>
    toApiResponse(
      await appContainer.orderUseCases.getPaymentOptions(),
      () => [],
    ),

  buildOrderFromCart: (
    params: BuildOrderParams & { paymentMethod: PaymentMethodId },
  ): Order => appContainer.orderUseCases.placeOrderFromCart(params),
};

export const authService = {
  getSession: async (): Promise<ApiResponse<UserProfile>> =>
    toApiResponse(
      await appContainer.authUseCases.getSession(),
      () => appContainer.authUseCases.getInitialUser(),
    ),
};
