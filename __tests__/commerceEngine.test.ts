import { PRODUCTS } from '../src/data/mockCatalog';
import {
  catalogService,
  computeCartTotals,
  couponService,
  deductProductStock,
  findBestCoupon,
  mergeCartItemWithStock,
  restoreProductStock,
  setCartItemQuantityWithStock,
} from '../src/services/quickDropApi';

describe('QuickDrop Pure Commerce Engine', () => {
  test('computeCartTotals calculates fees, pass waiver, coins, and 3-tier gifts', () => {
    const items = [
      { productId: 'prod-peanut-butter', variantId: 'v-pb-1kg', quantity: 1 }, // ₹349
      { productId: 'prod-vitc-fizz', variantId: 'v-vitc-20', quantity: 1 }, // ₹249 -> total ₹598
    ];

    const totals = computeCartTotals(
      items,
      PRODUCTS,
      'PROTEIN15',
      20,
      true,
      true,
      true,
      45,
    );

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
    expect(findBestCoupon(100)).toBeNull();
    expect(findBestCoupon(200)?.coupon.code).toBe('FIRSTDROP'); // 20% = ₹40 > WEEKEND20 ₹30
    expect(findBestCoupon(500)?.coupon.code).toBe('FIRSTDROP'); // 20% capped at ₹80 > PROTEIN15 ₹75
    expect(findBestCoupon(600)?.coupon.code).toBe('PROTEIN15'); // 15% = ₹90 > FIRSTDROP ₹80
  });

  test('couponService validates minOrder and invalid codes', () => {
    expect(couponService.validateCoupon('BADCODE', 500).valid).toBe(false);
    const minCheck = couponService.validateCoupon('QUICK50', 200);
    expect(minCheck.valid).toBe(false);
    expect(minCheck.message).toContain('₹99 more');
    expect(couponService.validateCoupon('quick50', 300).valid).toBe(true);
  });

  test('mergeCartItemWithStock and setCartItemQuantityWithStock enforce stockLeft', () => {
    const first = mergeCartItemWithStock([], PRODUCTS, 'prod-avocado', 'v-avo-1', 5);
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
    const matches = catalogService.searchProducts('peanut');
    expect(matches.some(p => p.id === 'prod-peanut-butter')).toBe(true);

    const asc = catalogService.sortProducts(PRODUCTS, 'price_asc');
    expect(asc[0].variants[0].price).toBeLessThanOrEqual(
      asc[asc.length - 1].variants[0].price,
    );
  });
});
