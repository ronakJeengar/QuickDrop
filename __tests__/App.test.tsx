/**
 * @format
 */

import React from 'react';
import { Text } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';

jest.mock('react-native-safe-area-context', () => {
  const actual = jest.requireActual('react-native-safe-area-context');
  return {
    ...actual,
    SafeAreaProvider: ({ children }: { children: React.ReactNode }) => children,
    useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
  };
});

function collectText(node: ReactTestRenderer.ReactTestInstance): string {
  return node
    .findAllByType(Text)
    .map(t => {
      const children = Array.isArray(t.props.children)
        ? t.props.children.join('')
        : t.props.children;
      return children ?? '';
    })
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}

describe('QuickDrop Quick-Commerce App', () => {
  test('renders splash overlay, home hero, flash deals, reorder card, and bottom tabs', async () => {
    let renderer!: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(<App />);
    });

    const root = renderer.root;
    expect(root.findByProps({ testID: 'splash-overlay' })).toBeTruthy();
    expect(root.findByProps({ testID: 'home-screen' })).toBeTruthy();
    expect(root.findByProps({ testID: 'home-reorder-card' })).toBeTruthy();
    expect(root.findByProps({ testID: 'bottom-tab-bar' })).toBeTruthy();
    expect(root.findByProps({ testID: 'home-cart-btn' })).toBeTruthy();
    expect(root.findByProps({ testID: 'tab-cart' })).toBeTruthy();

    // Tapping Cart button works even when cart is empty
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'tab-cart' }).props.onPress();
    });
    expect(
      collectText(root.findByProps({ testID: 'cart-screen' })),
    ).toContain('Your QuickDrop cart is empty');
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'close-cart-btn' }).props.onPress();
    });

    const homeText = collectText(root.findByProps({ testID: 'home-screen' }));
    expect(homeText).toContain('QuickDrop');
    expect(homeText).toContain('Shop by Category');
    expect(homeText).toContain('Crazy Flash Deals');
    expect(homeText).toContain('Order Again');

    await ReactTestRenderer.act(() => {
      renderer.unmount();
    });
  });

  test('supports variant selection, sub-category filters, eco-bag toggle, coupon, checkout, and 5-star rating', async () => {
    let renderer!: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(<App />);
    });

    const root = renderer.root;

    // Open product detail for Amul Milk and select 1 L variant (₹54)
    await ReactTestRenderer.act(() => {
      root
        .findAllByProps({ testID: 'product-card-prod-amul-milk' })[0]
        .props.onPress();
    });

    expect(root.findByProps({ testID: 'product-detail-modal' })).toBeTruthy();

    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'variant-chip-v-amul-1l' }).props.onPress();
    });

    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'detail-add-to-cart' }).props.onPress();
    });

    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'close-product-detail' }).props.onPress();
    });

    // Navigate to Categories, filter by sub-category, and add Prasuma Momos (₹195)
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'tab-categories' }).props.onPress();
    });
    expect(root.findByProps({ testID: 'categories-screen' })).toBeTruthy();

    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'cat-rail-instant-food' }).props.onPress();
    });
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'subcat-chip-Frozen Snacks' }).props.onPress();
    });
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'add-btn-prod-momos' }).props.onPress();
    });

    // Floating cart bar should show 2 items
    const cartBar = root.findByProps({ testID: 'floating-cart-bar' });
    expect(collectText(cartBar)).toContain('2 items');

    // Open CartScreen, toggle Eco-bag, apply FIRSTDROP coupon
    await ReactTestRenderer.act(() => {
      cartBar.props.onPress();
    });
    expect(root.findByProps({ testID: 'cart-screen' })).toBeTruthy();

    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'eco-bag-switch' }).props.onValueChange(true);
    });

    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'open-coupons-btn' }).props.onPress();
    });
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'apply-coupon-FIRSTDROP' }).props.onPress();
    });

    expect(
      collectText(root.findByProps({ testID: 'cart-screen' })),
    ).toContain('FIRSTDROP applied');

    // Place order -> opens OrderTrackingScreen
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'place-order-btn' }).props.onPress();
    });

    const tracking = root.findByProps({ testID: 'order-tracking-screen' });
    expect(tracking).toBeTruthy();
    expect(root.findByProps({ testID: 'live-delivery-map' })).toBeTruthy();
    expect(root.findByProps({ testID: 'live-rider-pin' })).toBeTruthy();
    expect(collectText(tracking)).toContain('Live Status Timeline');

    // Open Rider Chat and send a quick message -> expect rider reply
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'toggle-rider-chat-btn' }).props.onPress();
    });
    await ReactTestRenderer.act(() => {
      root
        .findByProps({ testID: 'quick-msg-Please call at the gate' })
        .props.onPress();
    });
    expect(
      collectText(root.findByProps({ testID: 'rider-chat-box' })),
    ).toContain('call you as soon as I reach the gate');

    // Toggle auto-track simulation on and off, and send ₹20 tip
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'auto-simulate-toggle' }).props.onPress();
    });
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'auto-simulate-toggle' }).props.onPress();
    });
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'post-tip-20' }).props.onPress();
    });

    // Advance all 4 steps to 'delivered' and rate 5 stars
    for (let i = 0; i < 4; i += 1) {
      await ReactTestRenderer.act(() => {
        root.findByProps({ testID: 'advance-stage-btn' }).props.onPress();
      });
    }

    expect(
      collectText(root.findByProps({ testID: 'order-tracking-screen' })),
    ).toContain('Order Delivered!');

    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'rate-star-5' }).props.onPress();
    });
    expect(
      collectText(root.findByProps({ testID: 'order-rating-card' })),
    ).toContain('Thanks for rating 5/5 stars!');

    await ReactTestRenderer.act(() => {
      renderer.unmount();
    });
  });

  test('supports live search, saved favorites, address switching, and 1-tap reorder', async () => {
    let renderer!: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(<App />);
    });

    const root = renderer.root;

    // Toggle favorite on Maggi
    await ReactTestRenderer.act(() => {
      root
        .findAllByProps({ testID: 'fav-btn-prod-maggi' })[0]
        .props.onPress();
    });

    // Open Account -> Saved Items modal
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'tab-account' }).props.onPress();
    });
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'account-favorites-row' }).props.onPress();
    });
    expect(
      collectText(root.findByProps({ testID: 'favorites-modal' })),
    ).toContain('Maggi 2-Minute Masala Noodles');

    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'close-favorites-modal' }).props.onPress();
    });

    // Go back Home -> SearchScreen
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'tab-home' }).props.onPress();
    });
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'home-search-bar' }).props.onPress();
    });
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'search-input' }).props.onChangeText('Avocado');
    });
    expect(
      collectText(root.findByProps({ testID: 'search-screen' })),
    ).toContain('Hass Imported Avocado');

    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'search-back-btn' }).props.onPress();
    });

    // Switch address via AddressModal
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'home-address-trigger' }).props.onPress();
    });
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'address-option-addr-work' }).props.onPress();
    });
    expect(
      collectText(root.findByProps({ testID: 'home-screen' })),
    ).toContain('Work · Koramangala, Bengaluru');

    // Trigger 1-tap Reorder directly from Home
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'home-reorder-btn' }).props.onPress();
    });
    expect(
      collectText(root.findByProps({ testID: 'cart-screen' })),
    ).toContain('4 items');

    await ReactTestRenderer.act(() => {
      renderer.unmount();
    });
  });

  test('supports wallet top-up, referral bonus, pass toggle, support tickets, sorting, slots, and order cancellation refund', async () => {
    let renderer!: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(<App />);
    });

    const root = renderer.root;

    // Account: Claim ₹50 referral bonus -> wallet ₹200, then top up ₹250 -> ₹450
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'tab-account' }).props.onPress();
    });
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'claim-referral-btn' }).props.onPress();
    });
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'account-wallet-row' }).props.onPress();
    });
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'topup-250' }).props.onPress();
    });
    expect(
      collectText(root.findByProps({ testID: 'wallet-balance-text' })),
    ).toContain('₹450');

    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'close-wallet-modal' }).props.onPress();
    });

    // Open Support Modal and raise a ticket
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'account-support-row' }).props.onPress();
    });
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'submit-support-ticket' }).props.onPress();
    });
    expect(
      collectText(root.findByProps({ testID: 'support-modal' })),
    ).toContain('Your Tickets (1)');

    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'close-support-modal' }).props.onPress();
    });

    // Categories: sort by price ascending and add item
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'tab-categories' }).props.onPress();
    });
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'sort-chip-price_asc' }).props.onPress();
    });
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'add-btn-prod-coriander' }).props.onPress();
    });

    // Open Cart, select scheduled slot, place order, then cancel to verify instant refund
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'floating-cart-bar' }).props.onPress();
    });
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'slot-slot-evening' }).props.onPress();
    });
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'place-order-btn' }).props.onPress();
    });
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'tracking-cancel-btn' }).props.onPress();
    });

    expect(
      collectText(root.findByProps({ testID: 'orders-screen' })),
    ).toContain('CANCELLED');

    await ReactTestRenderer.act(() => {
      renderer.unmount();
    });
  });

  test('supports 1-tap combo bundles, Notify Me alerts, free gift tiers, QuickCoins redemption, gift messages, and tax invoice', async () => {
    let renderer!: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(<App />);
    });

    const root = renderer.root;

    // Home: Add 1-Tap Combo (Morning Toast & Chai Kit = 3 items, ₹151)
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'add-combo-combo-breakfast' }).props.onPress();
    });
    expect(
      collectText(root.findByProps({ testID: 'floating-cart-bar' })),
    ).toContain('3 items');

    // Categories: Check out-of-stock Notify Me on Alphonso Mango + add Momos (₹195) to unlock Free Gift tier
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'tab-categories' }).props.onPress();
    });
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'notify-btn-prod-alphonso-mango' }).props.onPress();
    });
    expect(
      collectText(root.findByProps({ testID: 'notify-btn-prod-alphonso-mango' })),
    ).toContain('Alert On');

    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'cat-rail-instant-food' }).props.onPress();
    });
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'add-btn-prod-momos' }).props.onPress();
    });

    // Open Cart: verify Free Gift unlocked, redeem QuickCoins, add Gift Note, and place order
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'floating-cart-bar' }).props.onPress();
    });
    expect(
      collectText(root.findByProps({ testID: 'free-gift-banner' })),
    ).toContain('Unlocked');

    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'redeem-coins-switch' }).props.onValueChange(true);
    });
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'gift-order-switch' }).props.onValueChange(true);
    });
    await ReactTestRenderer.act(() => {
      root
        .findByProps({ testID: 'gift-message-input' })
        .props.onChangeText('Enjoy these treats!');
    });

    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'place-order-btn' }).props.onPress();
    });

    // Open Tax Invoice from Tracking screen and verify GST + Gift Note + Free Gift
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'tracking-invoice-btn' }).props.onPress();
    });

    const invoiceText = collectText(root.findByProps({ testID: 'invoice-modal' }));
    expect(invoiceText).toContain('Tax Invoice / Receipt');
    expect(invoiceText).toContain('Included GST (5%)');
    expect(invoiceText).toContain('Enjoy these treats!');
    expect(invoiceText).toContain('QuickCoins Redeemed');

    await ReactTestRenderer.act(() => {
      renderer.unmount();
    });
  });

  test('supports daily mystery rewards, quick picks, smart shopping lists, save-for-later, and daily subscriptions', async () => {
    let renderer!: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(<App />);
    });

    const root = renderer.root;

    // Claim daily mystery reward from Home
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'home-rewards-banner' }).props.onPress();
    });
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'reward-box-rew-cash-25' }).props.onPress();
    });
    expect(
      collectText(root.findByProps({ testID: 'rewards-modal' })),
    ).toContain('You Won ₹25 QuickDrop Cash');
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'close-rewards-modal' }).props.onPress();
    });

    // Toggle Quick Picks Under ₹49 filter on Home
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'quick-tag-under49' }).props.onPress();
    });

    // Subscribe to Amul Milk daily via ProductDetailModal
    await ReactTestRenderer.act(() => {
      root
        .findAllByProps({ testID: 'product-card-prod-amul-milk' })[0]
        .props.onPress();
    });
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'detail-subscribe-btn' }).props.onPress();
    });
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'close-product-detail' }).props.onPress();
    });

    // Account -> Subscriptions modal -> Pause/Resume
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'tab-account' }).props.onPress();
    });
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'account-subscriptions-row' }).props.onPress();
    });
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'toggle-sub-sub-milk' }).props.onPress();
    });
    expect(
      collectText(root.findByProps({ testID: 'subscriptions-modal' })),
    ).toContain('PAUSED');
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'close-subscriptions-modal' }).props.onPress();
    });

    // Account -> Shopping Lists -> Add Gym & High Protein list to Cart
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'account-lists-row' }).props.onPress();
    });
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'add-list-list-protein' }).props.onPress();
    });
    expect(
      collectText(root.findByProps({ testID: 'cart-screen' })),
    ).toContain('4 items');

    // Save Paneer for later, then move it back to Cart
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'save-later-prod-paneer' }).props.onPress();
    });
    expect(
      collectText(root.findByProps({ testID: 'saved-for-later-card' })),
    ).toContain('Saved for Later (1)');
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'move-to-cart-prod-paneer' }).props.onPress();
    });
    expect(
      collectText(root.findByProps({ testID: 'cart-screen' })),
    ).toContain('4 items');

    await ReactTestRenderer.act(() => {
      renderer.unmount();
    });
  });

  test('supports pre-add quantity selection in ProductDetailModal and enforces stock caps', async () => {
    let renderer!: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(<App />);
    });

    const root = renderer.root;

    // Open product detail for Amul Milk, select 1 L (₹54), choose qty 3 BEFORE adding to cart
    await ReactTestRenderer.act(() => {
      root
        .findAllByProps({ testID: 'product-card-prod-amul-milk' })[0]
        .props.onPress();
    });

    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'variant-chip-v-amul-1l' }).props.onPress();
    });
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'detail-qty-inc' }).props.onPress();
    });
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'detail-qty-inc' }).props.onPress();
    });
    expect(
      collectText(root.findByProps({ testID: 'detail-qty-val' })),
    ).toBe('3');
    expect(
      collectText(root.findByProps({ testID: 'product-detail-modal' })),
    ).toContain('₹162');

    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'detail-add-to-cart' }).props.onPress();
    });

    expect(
      collectText(root.findByProps({ testID: 'detail-cart-qty' })),
    ).toBe('3');

    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'close-product-detail' }).props.onPress();
    });

    expect(
      collectText(root.findByProps({ testID: 'floating-cart-bar' })),
    ).toContain('3 items · ₹171');

    // Open Avocado (stockLeft: 3) and try incrementing pre-add qty past stock cap (4 taps -> capped at 3)
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'home-search-bar' }).props.onPress();
    });
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'search-input' }).props.onChangeText('Avocado');
    });
    await ReactTestRenderer.act(() => {
      root
        .findAllByProps({ testID: 'product-card-prod-avocado' })[0]
        .props.onPress();
    });

    for (let i = 0; i < 4; i += 1) {
      await ReactTestRenderer.act(() => {
        root.findByProps({ testID: 'detail-qty-inc' }).props.onPress();
      });
    }
    expect(
      collectText(root.findByProps({ testID: 'detail-qty-val' })),
    ).toBe('3');

    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'detail-add-to-cart' }).props.onPress();
    });
    expect(
      collectText(root.findByProps({ testID: 'detail-cart-qty' })),
    ).toBe('3');

    await ReactTestRenderer.act(() => {
      renderer.unmount();
    });
  });

  test('supports expanded categories, protein combo, 1-tap best coupon, search category jump, and order filters', async () => {
    let renderer!: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(<App />);
    });

    const root = renderer.root;

    // Add new Power Protein Breakfast combo (3 items, ₹282) -> eligible for FIRSTDROP / WEEKEND20
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'add-combo-combo-protein' }).props.onPress();
    });
    expect(
      collectText(root.findByProps({ testID: 'floating-cart-bar' })),
    ).toContain('3 items');

    // Open Search and jump directly into Wellness & First Aid category
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'home-search-bar' }).props.onPress();
    });
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'search-cat-pharma-wellness' }).props.onPress();
    });
    expect(
      collectText(root.findByProps({ testID: 'categories-screen' })),
    ).toContain('Wellness & First Aid');

    // Add Vitamin C Fizz (₹249) + ORS (₹66) to unlock top 3rd gift tier (₹549+)
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'add-btn-prod-vitc-fizz' }).props.onPress();
    });
    await ReactTestRenderer.act(() => {
      root
        .findByProps({ testID: 'add-btn-prod-ors-electrolyte' })
        .props.onPress();
    });

    // Open Cart, verify 3rd gift tier unlocked and use 1-tap quick-apply-best-coupon
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'floating-cart-bar' }).props.onPress();
    });
    expect(
      collectText(root.findByProps({ testID: 'free-gift-banner' })),
    ).toContain('Free Silk Roast Almond Bar');

    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'quick-apply-best-coupon' }).props.onPress();
    });
    expect(
      collectText(root.findByProps({ testID: 'cart-screen' })),
    ).toContain('PROTEIN15 applied');

    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'close-cart-btn' }).props.onPress();
    });

    // Orders tab: test filter tabs
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'tab-orders' }).props.onPress();
    });
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'orders-filter-live' }).props.onPress();
    });
    expect(
      collectText(root.findByProps({ testID: 'orders-screen' })),
    ).toContain('No live orders');
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'orders-filter-delivered' }).props.onPress();
    });
    expect(
      collectText(root.findByProps({ testID: 'orders-screen' })),
    ).toContain('DELIVERED');

    await ReactTestRenderer.act(() => {
      renderer.unmount();
    });
  });

  test('enforces live inventory deduction & restoration, coupon min-order guard, address deletion, and recent search clear', async () => {
    let renderer!: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(<App />);
    });

    const root = renderer.root;

    // 1. Add 2 Avocados (stockLeft starts at 3) and place order -> stockLeft drops to 1, then cancel -> restores to 3
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'home-search-bar' }).props.onPress();
    });
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'search-input' }).props.onChangeText('Avocado');
    });
    await ReactTestRenderer.act(() => {
      root
        .findAllByProps({ testID: 'add-btn-prod-avocado' })[0]
        .props.onPress();
    });
    await ReactTestRenderer.act(() => {
      root
        .findAllByProps({ testID: 'inc-btn-prod-avocado' })[0]
        .props.onPress();
    });
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'search-back-btn' }).props.onPress();
    });
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'floating-cart-bar' }).props.onPress();
    });

    // Apply FIRSTDROP (₹149 min: 2 avocados = ₹250), then place order
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'quick-apply-best-coupon' }).props.onPress();
    });
    expect(
      collectText(root.findByProps({ testID: 'cart-screen' })),
    ).toContain('FIRSTDROP applied');

    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'place-order-btn' }).props.onPress();
    });

    // Cancel order -> stockLeft should be restored to 3
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'tracking-cancel-btn' }).props.onPress();
    });

    // Verify Avocado stockLeft is back to 3 in ProductDetailModal
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'tab-home' }).props.onPress();
    });
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'home-search-bar' }).props.onPress();
    });
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'search-input' }).props.onChangeText('Avocado');
    });
    await ReactTestRenderer.act(() => {
      root
        .findAllByProps({ testID: 'product-card-prod-avocado' })[0]
        .props.onPress();
    });
    expect(
      collectText(root.findByProps({ testID: 'product-detail-modal' })),
    ).toContain('Only 3 left in stock');
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'close-product-detail' }).props.onPress();
    });

    // 2. Clear recent searches in SearchScreen
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'search-clear-btn' }).props.onPress();
    });
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'clear-recent-searches-btn' }).props.onPress();
    });
    expect(
      root.findAllByProps({ testID: 'clear-recent-searches-btn' }),
    ).toHaveLength(0);
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'search-back-btn' }).props.onPress();
    });

    // 3. Delete secondary address in AddressModal
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'home-address-trigger' }).props.onPress();
    });
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'delete-address-addr-work' }).props.onPress();
    });
    expect(
      root.findAllByProps({ testID: 'address-option-addr-work' }),
    ).toHaveLength(0);

    await ReactTestRenderer.act(() => {
      renderer.unmount();
    });
  });

  test('supports Edit Profile only for logged-in user, Sign Out -> Home, Sign Up with referral bonus, and Login flows', async () => {
    let renderer!: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(<App />);
    });

    const root = renderer.root;

    // 1. Go to Account & open Edit Profile -> should ONLY show Profile edit (no Login/Sign Up tabs)
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'tab-account' }).props.onPress();
    });
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'edit-profile-btn' }).props.onPress();
    });
    expect(root.findByProps({ testID: 'auth-modal' })).toBeTruthy();
    expect(root.findAllByProps({ testID: 'auth-mode-tabs' })).toHaveLength(0);
    expect(root.findAllByProps({ testID: 'auth-tab-login' })).toHaveLength(0);
    expect(root.findAllByProps({ testID: 'auth-tab-signup' })).toHaveLength(0);
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'close-auth-modal' }).props.onPress();
    });

    // 2. Sign Out -> redirects directly to Home screen with guest banner
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'account-logout-btn' }).props.onPress();
    });
    expect(root.findByProps({ testID: 'home-screen' })).toBeTruthy();
    expect(root.findByProps({ testID: 'home-auth-banner' })).toBeTruthy();

    // Navigating to Account while signed out shows Guest card and no Edit button
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'tab-account' }).props.onPress();
    });
    expect(
      root.findByProps({ testID: 'account-guest-auth-card' }),
    ).toBeTruthy();
    expect(root.findAllByProps({ testID: 'edit-profile-btn' })).toHaveLength(0);

    // 3. Go back Home and open Sign Up from Home banner (should show Login/Sign Up tabs, no Profile)
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'tab-home' }).props.onPress();
    });
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'home-signup-btn' }).props.onPress();
    });
    expect(root.findByProps({ testID: 'auth-modal' })).toBeTruthy();
    expect(root.findByProps({ testID: 'auth-mode-tabs' })).toBeTruthy();

    // Fill Sign Up fields including QUICKREF50 referral code
    await ReactTestRenderer.act(() => {
      root
        .findByProps({ testID: 'auth-name-input' })
        .props.onChangeText('Aarav Mehta');
      root
        .findByProps({ testID: 'auth-phone-input' })
        .props.onChangeText('9876543219');
      root
        .findByProps({ testID: 'auth-email-input' })
        .props.onChangeText('aarav@quickdrop.in');
      root
        .findByProps({ testID: 'auth-referral-input' })
        .props.onChangeText('QUICKREF50');
    });

    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'auth-submit-btn' }).props.onPress();
    });

    // Auto-fill OTP 1234 and complete Sign Up
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'auth-autofill-otp' }).props.onPress();
    });
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'auth-submit-btn' }).props.onPress();
    });

    // Check Account reflects new user & ₹50 bonus (150 -> 200)
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'tab-account' }).props.onPress();
    });
    const acctText = collectText(root.findByProps({ testID: 'account-screen' }));
    expect(acctText).toContain('Aarav Mehta');
    expect(acctText).toContain('₹200');

    // 4. Sign out -> lands on Home -> open Login directly via Home Login button and test Email Passcode Login
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'account-logout-btn' }).props.onPress();
    });
    expect(root.findByProps({ testID: 'home-screen' })).toBeTruthy();
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'home-login-btn' }).props.onPress();
    });
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'login-method-email' }).props.onPress();
    });
    await ReactTestRenderer.act(() => {
      root
        .findByProps({ testID: 'auth-email-input' })
        .props.onChangeText('aarav@quickdrop.in');
      root
        .findByProps({ testID: 'auth-password-input' })
        .props.onChangeText('pass1234');
    });
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'auth-submit-btn' }).props.onPress();
    });

    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'tab-account' }).props.onPress();
    });
    const signedBackInText = collectText(
      root.findByProps({ testID: 'account-screen' }),
    );
    expect(signedBackInText).toContain('Aarav Mehta');

    await ReactTestRenderer.act(() => {
      renderer.unmount();
    });
  });

  test('opens connected CMS & Order CRM console and creates a live catalog SKU', async () => {
    let renderer!: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(<App />);
    });

    const root = renderer.root;

    // Navigate to Account tab and launch CMS & Order CRM Console
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'tab-account' }).props.onPress();
    });
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'account-cms-crm-row' }).props.onPress();
    });

    const modal = root.findByProps({ testID: 'cms-crm-modal' });
    expect(modal).toBeTruthy();

    // Switch to Catalog CMS tab and add a new product SKU
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'cms-crm-tab-catalog' }).props.onPress();
    });
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'cms-toggle-add-product' }).props.onPress();
    });
    await ReactTestRenderer.act(() => {
      root
        .findByProps({ testID: 'cms-new-product-name' })
        .props.onChangeText('Matcha Iced Latte Bottle');
    });
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'cms-save-product-btn' }).props.onPress();
    });

    expect(collectText(modal)).toContain('Matcha Iced Latte Bottle');

    // Switch to Tickets & API tab and confirm backend URL input renders
    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'cms-crm-tab-crm' }).props.onPress();
    });
    expect(root.findByProps({ testID: 'cms-crm-url-input' })).toBeTruthy();

    await ReactTestRenderer.act(() => {
      root.findByProps({ testID: 'close-cms-crm-modal' }).props.onPress();
    });

    await ReactTestRenderer.act(() => {
      renderer.unmount();
    });
  });
});
