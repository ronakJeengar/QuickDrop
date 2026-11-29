import { appContainer } from '../src/core/di/container';
import {
  mapBackendCouponToMobile,
  mapBackendProductToMobile,
  mapBackendStorefrontConfigToMobile,
} from '../src/data/mappers/backendMappers';
import {
  catalogService,
  couponService,
  deductProductStock,
  findBestCoupon,
  mergeCartItemWithStock,
  restoreProductStock,
  setCartItemQuantityWithStock,
} from '../src/services/quickDropApi';
import {
  TEST_COUPONS,
  TEST_PRODUCTS,
  TEST_STOREFRONT_CONFIG,
} from './helpers/mockApiFetch';

const PRODUCTS = TEST_PRODUCTS.map(mapBackendProductToMobile);
const COUPONS = TEST_COUPONS.map(mapBackendCouponToMobile);
const CONFIG = mapBackendStorefrontConfigToMobile(TEST_STOREFRONT_CONFIG);

describe('QuickDrop Pure Commerce Engine', () => {
  test('computeCartTotals calculates fees, pass waiver, coins, and 3-tier gifts from API config', () => {
    const items = [
      { productId: 'prod-peanut-butter', variantId: 'v-pb-1kg', quantity: 1 }, // ₹349
      { productId: 'prod-vitc-fizz', variantId: 'v-vitc-20', quantity: 1 }, // ₹249 -> total ₹598
    ];

    const totals = appContainer.cartUseCases.calculateTotals({
      cartItems: items,
      products: PRODUCTS,
      appliedCouponCode: 'PROTEIN15',
      tip: 20,
      isPassMember: true,
      noCarryBag: true,
      redeemCoins: true,
      availableCoins: 45,
      coupons: COUPONS,
      pricing: CONFIG.pricing,
      freeGiftTiers: CONFIG.freeGiftTiers,
    });

    expect(totals.itemCount).toBe(2);
    expect(totals.itemTotal).toBe(598);
    expect(totals.deliveryFee).toBe(0);
    expect(totals.bagFee).toBe(0);
    expect(totals.couponDiscount).toBe(90); // 15% of 598 = 90 (capped at 90)
    expect(totals.coinsDiscount).toBe(30); // max 30 per order
    expect(totals.unlockedGift?.id).toBe('gift-chocolate');
    expect(totals.nextGiftTier).toBeNull();
    expect(totals.grandTotal).toBe(598 + 4 + 20 - 90 - 30);
  });

  test('findBestCoupon picks highest eligible discount', () => {
    expect(findBestCoupon(100, COUPONS)).toBeNull();
    expect(findBestCoupon(200, COUPONS)?.coupon.code).toBe('FIRSTDROP');
    expect(findBestCoupon(500, COUPONS)?.coupon.code).toBe('FIRSTDROP');
    expect(findBestCoupon(600, COUPONS)?.coupon.code).toBe('PROTEIN15');
  });

  test('couponService validates minOrder and invalid codes', () => {
    expect(couponService.validateCoupon('BADCODE', 500, COUPONS).valid).toBe(
      false,
    );
    const minCheck = couponService.validateCoupon('QUICK50', 200, COUPONS);
    expect(minCheck.valid).toBe(false);
    expect(minCheck.message).toContain('₹99 more');
    expect(couponService.validateCoupon('quick50', 300, COUPONS).valid).toBe(
      true,
    );
  });

  test('mergeCartItemWithStock and setCartItemQuantityWithStock enforce stockLeft', () => {
    const first = mergeCartItemWithStock(
      [],
      PRODUCTS,
      'prod-avocado',
      'v-avo-1',
      5,
    );
    expect(first.addedQty).toBe(3); // stockLeft: 3
    expect(first.nextItems[0].quantity).toBe(3);

    const outOfStock = mergeCartItemWithStock(
      [],
      PRODUCTS,
      'prod-alphonso-mango',
      'v-mango-1kg',
      1,
    );
    expect(outOfStock.addedQty).toBe(0);
    expect(outOfStock.nextItems).toHaveLength(0);

    const updated = setCartItemQuantityWithStock(
      first.nextItems,
      PRODUCTS,
      'prod-avocado',
      'v-avo-1',
      10,
    );
    expect(updated[0].quantity).toBe(3);

    const removed = setCartItemQuantityWithStock(
      updated,
      PRODUCTS,
      'prod-avocado',
      'v-avo-1',
      0,
    );
    expect(removed).toHaveLength(0);
  });

  test('deductProductStock and restoreProductStock keep finite stock accurate', () => {
    const orderItems = [{ productId: 'prod-avocado', quantity: 2 }];
    const deducted = deductProductStock(PRODUCTS, orderItems);
    const avoAfterOrder = deducted.find(p => p.id === 'prod-avocado');
    expect(avoAfterOrder?.stockLeft).toBe(1);

    const restored = restoreProductStock(deducted, orderItems);
    const avoAfterCancel = restored.find(p => p.id === 'prod-avocado');
    expect(avoAfterCancel?.stockLeft).toBe(3);
  });

  test('catalogService searches and sorts products', () => {
    const matches = catalogService.searchProducts('peanut', undefined, PRODUCTS);
    expect(matches.some(p => p.id === 'prod-peanut-butter')).toBe(true);

    const asc = catalogService.sortProducts(PRODUCTS, 'price_asc');
    expect(asc[0].variants[0].price).toBeLessThanOrEqual(
      asc[asc.length - 1].variants[0].price,
    );
  });
});
