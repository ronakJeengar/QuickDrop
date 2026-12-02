import React from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { AppImage } from '../components/AppImage';
import { AuthPromptCard } from '../components/AuthPromptCard';
import { ProductCard } from '../components/ProductCard';
import { ProductSvgArt } from '../components/svg/ProductSvgArt';
import { QuickDropIcon } from '../components/svg/QuickDropIcons';
import { APP_STRINGS } from '../core/constants';
import { findBestCoupon } from '../services/quickDropApi';
import { useAppStore } from '../store/AppStore';
import {
  MODAL_SUPPORTED_ORIENTATIONS,
  ThemePalette,
  useResponsive,
} from '../theme';

interface CartScreenProps {
  theme: ThemePalette;
  topInset: number;
  bottomInset: number;
}

export function CartScreen({
  theme,
  topInset,
  bottomInset,
}: CartScreenProps) {
  const r = useResponsive();
  const {
    isCartOpen,
    setCartOpen,
    cartItems,
    products,
    coupons,
    deliverySlots,
    paymentOptions,
    storefrontConfig,
    totals,
    getItemQuantity,
    addToCart,
    decrementFromCart,
    clearCart,
    appliedCouponCode,
    applyCoupon,
    removeCoupon,
    setCouponModalOpen,
    selectedTip,
    setSelectedTip,
    deliveryNote,
    setDeliveryNote,
    selectedAddress,
    setAddressModalOpen,
    selectedSlotId,
    setSelectedSlotId,
    selectedPaymentMethod,
    setSelectedPaymentMethod,
    noCarryBag,
    setNoCarryBag,
    redeemCoins,
    setRedeemCoins,
    isGiftOrder,
    setIsGiftOrder,
    giftMessage,
    setGiftMessage,
    savedForLater,
    saveForLater,
    moveSavedToCart,
    setListsModalOpen,
    setWalletModalOpen,
    setPassModalOpen,
    openAuthModal,
    placeOrder,
    isPlacingOrder,
    activeDarkStore,
    user,
  } = useAppStore();

  const cartProductIds = new Set(cartItems.map(i => i.productId));
  const impulseProducts = products
    .filter(p => p.tags.includes('impulse') && !cartProductIds.has(p.id))
    .slice(0, 5);

  const freeThreshold = user.isPassMember
    ? storefrontConfig.pricing.passFreeDeliveryThreshold
    : storefrontConfig.pricing.freeDeliveryThreshold;
  const deliveryEtaMins =
    selectedAddress?.etaMins ?? activeDarkStore?.etaMins ?? 10;
  const deliveryChips = storefrontConfig.deliveryInstructionChips;
  const tipAmounts = storefrontConfig.tipAmounts;
  const progressRatio = Math.min(1, totals.itemTotal / freeThreshold);

  return (
    <Modal
      visible={isCartOpen}
      animationType="slide"
      supportedOrientations={MODAL_SUPPORTED_ORIENTATIONS}
      onRequestClose={() => setCartOpen(false)}>
      <View
        testID="cart-screen"
        style={[styles.root, { backgroundColor: theme.surfaceAlt }]}>
        {/* Orange Top Bar */}
        <View
          style={[
            styles.header,
            {
              backgroundColor: theme.heroOrange,
              paddingTop: topInset + 10,
              paddingLeft: r.pagePaddingX + r.headerSafeLeft,
              paddingRight: r.pagePaddingX + r.headerSafeRight,
            },
          ]}>
          <View
            style={[
              styles.headerRow,
              styles.responsiveShell,
              { maxWidth: r.narrowMaxWidth },
            ]}>
            <Pressable
              testID="close-cart-btn"
              onPress={() => setCartOpen(false)}
              style={styles.backBtn}>
              <QuickDropIcon
                name="arrow-left"
                size={21}
                color="#FFFFFF"
                strokeWidth={2.3}
              />
            </Pressable>
            <View style={styles.headerTitleWrap}>
              <Text style={styles.headerTitle}>Checkout</Text>
              <Text style={styles.headerSub}>
                {totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'} ·
                Delivery in {deliveryEtaMins} mins
              </Text>
            </View>
            {cartItems.length > 0 ? (
              <View style={styles.headerActions}>
                <Pressable onPress={() => setListsModalOpen(true)}>
                  <Text style={styles.clearAllText}>Lists</Text>
                </Pressable>
                <Pressable onPress={clearCart}>
                  <Text style={styles.clearAllText}>Clear</Text>
                </Pressable>
              </View>
            ) : null}
          </View>
        </View>

        {cartItems.length === 0 ? (
          <View
            style={[
              styles.emptyWrap,
              {
                paddingLeft: 28 + r.safeLeft,
                paddingRight: 28 + r.safeRight,
              },
            ]}>
            <View style={styles.emptySvgWrap}>
              <AppImage illustration="emptyBasket" size={110} />
            </View>
            <Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>
              {APP_STRINGS.cart.emptyTitle}
            </Text>
            <Text style={[styles.emptySub, { color: theme.textSecondary }]}>
              {APP_STRINGS.cart.emptySubtitle}
            </Text>
            <Pressable
              onPress={() => setCartOpen(false)}
              style={[
                styles.browseBtn,
                { backgroundColor: theme.brandOrange },
              ]}>
              <Text style={styles.browseBtnText}>
                {APP_STRINGS.cart.browseCta}
              </Text>
            </Pressable>
          </View>
        ) : (
          <>
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentInsetAdjustmentBehavior="never"
              overScrollMode="never"
              scrollEventThrottle={16}
              contentContainerStyle={[
                styles.scrollBody,
                styles.responsiveShell,
                {
                  maxWidth: r.narrowMaxWidth,
                  paddingLeft: r.pagePaddingX + r.safeLeft,
                  paddingRight: r.pagePaddingX + r.safeRight,
                },
              ]}>
              {!user.isLoggedIn ? (
                <AuthPromptCard
                  theme={theme}
                  testID="cart-auth-nudge"
                  loginTestID="cart-login-btn"
                  signupTestID="cart-signup-btn"
                  iconName="shield"
                  eyebrow={APP_STRINGS.cart.authNudgeEyebrow}
                  title={`Login or Sign Up to earn +${totals.coinsEarned} QuickCoins`}
                  primaryLabel={APP_STRINGS.home.loginCta}
                  secondaryLabel={APP_STRINGS.home.signUpCta}
                  onLogin={() => openAuthModal('login')}
                  onSignUp={() => openAuthModal('signup')}
                />
              ) : null}

              {/* Delivery SLA & Free Delivery Progress */}
              <View
                style={[
                  styles.card,
                  {
                    backgroundColor: theme.screenBg,
                    borderColor: theme.divider,
                  },
                ]}>
                <View style={styles.slaRow}>
                  <View
                    style={[
                      styles.slaBadge,
                      { backgroundColor: theme.badgeYellowBg },
                    ]}>
                    <QuickDropIcon
                      name="bolt"
                      size={10}
                      color={theme.badgeYellowText}
                      filled
                    />
                    <Text
                      style={[
                        styles.slaBadgeText,
                        { color: theme.badgeYellowText },
                      ]}>
                      {deliveryEtaMins} MINS
                    </Text>
                  </View>
                  <Text
                    style={[styles.slaTitle, { color: theme.textPrimary }]}>
                    Shipment of {totals.itemCount}{' '}
                    {totals.itemCount === 1 ? 'item' : 'items'}
                  </Text>
                  {activeDarkStore ? (
                    <View
                      style={[
                        styles.hubStatusPill,
                        {
                          backgroundColor: !activeDarkStore.isOpen
                            ? theme.errorSoft
                            : activeDarkStore.surgeFee > 0
                              ? theme.accentSoft
                              : theme.successSoft,
                        },
                      ]}>
                      <Text
                        style={[
                          styles.hubStatusPillText,
                          {
                            color: !activeDarkStore.isOpen
                              ? theme.error
                              : activeDarkStore.surgeFee > 0
                                ? theme.brandOrangeDark
                                : theme.success,
                          },
                        ]}>
                        {!activeDarkStore.isOpen
                          ? 'HUB CLOSED'
                          : activeDarkStore.surgeFee > 0
                            ? `SURGE +₹${activeDarkStore.surgeFee}`
                            : 'HUB OPEN'}
                      </Text>
                    </View>
                  ) : null}
                </View>

                <View
                  style={[
                    styles.progressTrack,
                    { backgroundColor: theme.chipBg },
                  ]}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${Math.round(progressRatio * 100)}%`,
                        backgroundColor:
                          totals.freeDeliveryRemaining === 0
                            ? theme.success
                            : theme.brandOrange,
                      },
                    ]}
                  />
                </View>
                <View style={styles.progressTextRow}>
                  {totals.freeDeliveryRemaining === 0 ? (
                    <QuickDropIcon
                      name="check"
                      size={13}
                      color={theme.success}
                    />
                  ) : null}
                  <Text
                    style={[
                      styles.progressText,
                      {
                        color:
                          totals.freeDeliveryRemaining === 0
                            ? theme.success
                            : theme.textSecondary,
                      },
                    ]}>
                    {totals.freeDeliveryRemaining === 0
                      ? 'Yay! You unlocked FREE delivery on this order'
                      : `Add ₹${totals.freeDeliveryRemaining} more for FREE delivery`}
                  </Text>
                </View>

                {/* 2-Tier Free Gift Milestone Banner */}
                <View
                  testID="free-gift-banner"
                  style={[
                    styles.giftMilestoneBox,
                    {
                      backgroundColor: totals.unlockedGift
                        ? theme.successSoft
                        : theme.accentSoft,
                      borderColor: totals.unlockedGift
                        ? theme.success
                        : theme.accentBorder,
                    },
                  ]}>
                  <View style={styles.giftMilestoneTitleRow}>
                    <QuickDropIcon
                      name="gift"
                      size={13}
                      color={
                        totals.unlockedGift
                          ? theme.success
                          : theme.brandOrangeDark
                      }
                    />
                    <Text
                      style={[
                        styles.giftMilestoneTitle,
                        {
                          color: totals.unlockedGift
                            ? theme.success
                            : theme.brandOrangeDark,
                        },
                      ]}>
                      {totals.unlockedGift
                        ? `Unlocked: ${totals.unlockedGift.title} (FREE!)`
                        : `Add ₹${Math.max(0, (totals.nextGiftTier?.threshold ?? 199) - totals.itemTotal)} for ${totals.nextGiftTier?.title ?? 'Free Gift'}`}
                    </Text>
                  </View>
                  {totals.unlockedGift && totals.nextGiftTier ? (
                    <Text
                      style={[
                        styles.giftMilestoneSub,
                        { color: theme.textSecondary },
                      ]}>
                      Add ₹{totals.nextGiftTier.threshold - totals.itemTotal}{' '}
                      more to upgrade to {totals.nextGiftTier.title}
                    </Text>
                  ) : null}
                </View>
              </View>

              {/* Cart Items Grouped Box */}
              <View
                style={[
                  styles.groupedCard,
                  {
                    backgroundColor: theme.screenBg,
                    borderColor: theme.divider,
                  },
                ]}>
                {cartItems.map((ci, idx) => {
                  const product = products.find(p => p.id === ci.productId);
                  const variant = product?.variants.find(
                    v => v.id === ci.variantId,
                  );
                  if (!product || !variant) {
                    return null;
                  }
                  const totalForProduct = getItemQuantity(product.id);
                  const isAtStockCap =
                    typeof product.stockLeft === 'number' &&
                    totalForProduct >= product.stockLeft;
                  return (
                    <View key={`${ci.productId}-${ci.variantId}`}>
                      {idx > 0 ? (
                        <View
                          style={[
                            styles.divider,
                            { backgroundColor: theme.divider },
                          ]}
                        />
                      ) : null}
                      <View style={styles.itemRow}>
                        <View
                          style={[
                            styles.itemThumb,
                            { backgroundColor: theme.surfaceAlt },
                          ]}>
                          <ProductSvgArt
                            productId={product.id}
                            categoryId={product.categoryId}
                            size={32}
                          />
                        </View>
                        <View style={styles.itemInfo}>
                          <Text
                            numberOfLines={2}
                            style={[
                              styles.itemName,
                              { color: theme.textPrimary },
                            ]}>
                            {product.name}
                          </Text>
                          <Text
                            style={[
                              styles.itemWeight,
                              { color: theme.textMuted },
                            ]}>
                            {variant.label}
                          </Text>
                          <Pressable
                            testID={`save-later-${product.id}`}
                            onPress={() => saveForLater(product.id, variant.id)}>
                            <Text
                              style={[
                                styles.saveLaterLink,
                                { color: theme.brandOrange },
                              ]}>
                              Save for later
                            </Text>
                          </Pressable>
                        </View>

                        <View style={styles.itemRight}>
                          <View
                            style={[
                              styles.stepper,
                              { backgroundColor: theme.brandOrange },
                            ]}>
                            <Pressable
                              onPress={() =>
                                decrementFromCart(product.id, variant.id)
                              }
                              style={styles.stepTouch}>
                              <Text style={styles.stepSymbol}>−</Text>
                            </Pressable>
                            <Text style={styles.stepQty}>{ci.quantity}</Text>
                            <Pressable
                              disabled={isAtStockCap}
                              onPress={() => addToCart(product.id, variant.id)}
                              style={[
                                styles.stepTouch,
                                isAtStockCap && styles.stepTouchDisabled,
                              ]}>
                              <Text style={styles.stepSymbol}>+</Text>
                            </Pressable>
                          </View>
                          <Text
                            style={[
                              styles.itemPrice,
                              { color: theme.textPrimary },
                            ]}>
                            ₹{variant.price * ci.quantity}
                          </Text>
                        </View>
                      </View>
                    </View>
                  );
                })}
              </View>

              {/* Saved For Later Items */}
              {savedForLater.length > 0 ? (
                <View
                  testID="saved-for-later-card"
                  style={[
                    styles.card,
                    {
                      backgroundColor: theme.screenBg,
                      borderColor: theme.divider,
                    },
                  ]}>
                  <Text
                    style={[
                      styles.cardHeading,
                      { color: theme.textPrimary },
                    ]}>
                    Saved for Later ({savedForLater.length})
                  </Text>
                  {savedForLater.map(si => {
                    const product = products.find(p => p.id === si.productId);
                    const variant = product?.variants.find(
                      v => v.id === si.variantId,
                    );
                    if (!product || !variant) {
                      return null;
                    }
                    return (
                      <View
                        key={`saved-${si.productId}-${si.variantId}`}
                        style={styles.savedRow}>
                        <ProductSvgArt
                          productId={product.id}
                          categoryId={product.categoryId}
                          size={28}
                        />
                        <View style={styles.savedInfo}>
                          <Text
                            numberOfLines={1}
                            style={[
                              styles.savedName,
                              { color: theme.textPrimary },
                            ]}>
                            {product.name}
                          </Text>
                          <Text
                            style={[
                              styles.savedSub,
                              { color: theme.textSecondary },
                            ]}>
                            {variant.label} · ₹{variant.price}
                          </Text>
                        </View>
                        <Pressable
                          testID={`move-to-cart-${product.id}`}
                          onPress={() =>
                            moveSavedToCart(product.id, variant.id)
                          }
                          style={[
                            styles.moveBtn,
                            {
                              backgroundColor: theme.accentSoft,
                              borderColor: theme.brandOrange,
                            },
                          ]}>
                          <Text
                            style={[
                              styles.moveBtnText,
                              { color: theme.brandOrange },
                            ]}>
                            Move to Cart
                          </Text>
                        </Pressable>
                      </View>
                    );
                  })}
                </View>
              ) : null}

              {/* Before You Checkout */}
              {impulseProducts.length > 0 ? (
                <View style={styles.impulseSection}>
                  <Text
                    style={[
                      styles.sectionTitle,
                      { color: theme.textPrimary },
                    ]}>
                    Before You Checkout
                  </Text>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.impulseRail}>
                    {impulseProducts.map(product => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        theme={theme}
                        width={r.compactRailCardWidth}
                      />
                    ))}
                  </ScrollView>
                </View>
              ) : null}

              {/* Coupon Row */}
              {(() => {
                const bestCoupon = findBestCoupon(totals.itemTotal, coupons);

                return (
                  <Pressable
                    testID="open-coupons-btn"
                    onPress={() => setCouponModalOpen(true)}
                    style={[
                      styles.card,
                      styles.couponRow,
                      {
                        backgroundColor: theme.screenBg,
                        borderColor: appliedCouponCode
                          ? theme.success
                          : theme.divider,
                      },
                    ]}>
                    <View style={styles.couponLeft}>
                      <View
                        style={[
                          styles.couponIconBox,
                          { backgroundColor: theme.accentSoft },
                        ]}>
                        <QuickDropIcon
                          name="tag"
                          size={18}
                          color={theme.brandOrange}
                          filled
                        />
                      </View>
                      <View style={styles.couponMetaWrap}>
                        <Text
                          style={[
                            styles.couponTitle,
                            { color: theme.textPrimary },
                          ]}>
                          {appliedCouponCode
                            ? `${appliedCouponCode} applied`
                            : 'Apply Coupon / Promo Code'}
                        </Text>
                        <Text
                          style={[
                            styles.couponSub,
                            {
                              color: appliedCouponCode
                                ? theme.success
                                : theme.textSecondary,
                            },
                          ]}>
                          {appliedCouponCode
                            ? `Saving ₹${totals.couponDiscount} on this order`
                            : bestCoupon
                              ? `Best offer: ${bestCoupon.coupon.code} saves ₹${bestCoupon.saving}`
                              : 'Tap to see offers like QUICK50 & FIRSTDROP'}
                        </Text>
                      </View>
                    </View>
                    {appliedCouponCode ? (
                      <Pressable onPress={removeCoupon}>
                        <Text
                          style={[
                            styles.removeCoupon,
                            { color: theme.error },
                          ]}>
                          Remove
                        </Text>
                      </Pressable>
                    ) : bestCoupon ? (
                      <Pressable
                        testID="quick-apply-best-coupon"
                        onPress={() => applyCoupon(bestCoupon.coupon.code)}
                        style={[
                          styles.quickApplyBtn,
                          { backgroundColor: theme.brandOrange },
                        ]}>
                        <Text style={styles.quickApplyText}>
                          Apply ₹{bestCoupon.saving}
                        </Text>
                      </Pressable>
                    ) : (
                      <QuickDropIcon
                        name="chevron-right"
                        size={18}
                        color={theme.brandOrange}
                      />
                    )}
                  </Pressable>
                );
              })()}

              {/* Delivery Slot & QuickDrop Pass */}
              <View
                style={[
                  styles.card,
                  {
                    backgroundColor: theme.screenBg,
                    borderColor: theme.divider,
                  },
                ]}>
                <Text
                  style={[styles.cardHeading, { color: theme.textPrimary }]}>
                  Delivery Slot
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.chipsRow}>
                  {deliverySlots.map(slot => {
                    const active = selectedSlotId === slot.id;
                    return (
                      <Pressable
                        key={slot.id}
                        testID={`slot-${slot.id}`}
                        onPress={() => setSelectedSlotId(slot.id)}
                        style={[
                          styles.slotChip,
                          {
                            backgroundColor: active
                              ? theme.chipSelectedBg
                              : theme.chipBg,
                            borderColor: active
                              ? theme.brandOrange
                              : theme.chipBorder,
                          },
                        ]}>
                        <Text
                          style={[
                            styles.slotTitle,
                            {
                              color: active
                                ? theme.brandOrangeDark
                                : theme.textPrimary,
                            },
                          ]}>
                          {slot.label}
                        </Text>
                        <Text
                          style={[
                            styles.slotSub,
                            { color: theme.textSecondary },
                          ]}>
                          {slot.subtitle}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>

                <Pressable
                  testID="cart-pass-nudge"
                  onPress={() => setPassModalOpen(true)}
                  style={[
                    styles.passBanner,
                    {
                      backgroundColor: user.isPassMember
                        ? theme.successSoft
                        : theme.accentSoft,
                      borderColor: user.isPassMember
                        ? theme.success
                        : theme.accentBorder,
                    },
                  ]}>
                  <QuickDropIcon
                    name={user.isPassMember ? 'check' : 'bolt'}
                    size={13}
                    color={
                      user.isPassMember
                        ? theme.success
                        : theme.brandOrangeDark
                    }
                    filled={!user.isPassMember}
                  />
                  <Text
                    style={[
                      styles.passBannerText,
                      {
                        color: user.isPassMember
                          ? theme.success
                          : theme.brandOrangeDark,
                      },
                    ]}>
                    {user.isPassMember
                      ? 'QuickDrop Pass Active · Free delivery on ₹99+'
                      : 'Get QuickDrop Pass for FREE delivery at ₹99+ →'}
                  </Text>
                </Pressable>
              </View>

              {/* Delivery Instructions & Rider Tip */}
              <View
                style={[
                  styles.card,
                  {
                    backgroundColor: theme.screenBg,
                    borderColor: theme.divider,
                  },
                ]}>
                <Text
                  style={[styles.cardHeading, { color: theme.textPrimary }]}>
                  Delivery Instructions
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.chipsRow}>
                  {deliveryChips.map(chip => {
                    const active = deliveryNote === chip;
                    return (
                      <Pressable
                        key={chip}
                        onPress={() =>
                          setDeliveryNote(active ? '' : chip)
                        }
                        style={[
                          styles.chip,
                          {
                            backgroundColor: active
                              ? theme.chipSelectedBg
                              : theme.chipBg,
                            borderColor: active
                              ? theme.brandOrange
                              : theme.chipBorder,
                          },
                        ]}>
                        <Text
                          style={[
                            styles.chipText,
                            {
                              color: active
                                ? theme.brandOrangeDark
                                : theme.textSecondary,
                            },
                          ]}>
                          {chip}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>

                <Text
                  style={[
                    styles.cardHeading,
                    styles.tipHeading,
                    { color: theme.textPrimary },
                  ]}>
                  Tip Your Delivery Partner
                </Text>
                <View style={styles.tipsRow}>
                  {tipAmounts.map(amount => {
                    const active = selectedTip === amount;
                    return (
                      <Pressable
                        key={amount}
                        onPress={() =>
                          setSelectedTip(active ? 0 : amount)
                        }
                        style={[
                          styles.tipChip,
                          {
                            backgroundColor: active
                              ? theme.chipSelectedBg
                              : theme.chipBg,
                            borderColor: active
                              ? theme.brandOrange
                              : theme.chipBorder,
                          },
                        ]}>
                        <Text
                          style={[
                            styles.tipText,
                            {
                              color: active
                                ? theme.brandOrangeDark
                                : theme.textPrimary,
                            },
                          ]}>
                          ₹{amount}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                <View
                  style={[
                    styles.ecoRow,
                    { borderTopColor: theme.divider },
                  ]}>
                  <View style={styles.ecoMeta}>
                    <View style={styles.ecoTitleRow}>
                      <QuickDropIcon
                        name="leaf"
                        size={14}
                        color={theme.vegGreen}
                        filled
                      />
                      <Text
                        style={[styles.ecoTitle, { color: theme.textPrimary }]}>
                        I don’t need a carry bag
                      </Text>
                    </View>
                    <Text
                      style={[styles.ecoSub, { color: theme.textSecondary }]}>
                      Save ₹5 carry bag fee & reduce paper waste
                    </Text>
                  </View>
                  <Switch
                    testID="eco-bag-switch"
                    value={noCarryBag}
                    onValueChange={setNoCarryBag}
                    trackColor={{
                      false: theme.chipBorder,
                      true: theme.success,
                    }}
                  />
                </View>

                {/* Redeem QuickCoins Toggle */}
                {user.loyaltyCoins > 0 ? (
                  <View
                    style={[
                      styles.ecoRow,
                      { borderTopColor: theme.divider },
                    ]}>
                    <View style={styles.ecoMeta}>
                      <View style={styles.ecoTitleRow}>
                        <QuickDropIcon
                          name="star"
                          size={14}
                          color={theme.ratingGold}
                          filled
                        />
                        <Text
                          style={[
                            styles.ecoTitle,
                            { color: theme.textPrimary },
                          ]}>
                          Redeem QuickCoins ({user.loyaltyCoins} avail.)
                        </Text>
                      </View>
                      <Text
                        style={[
                          styles.ecoSub,
                          { color: theme.textSecondary },
                        ]}>
                        Save up to ₹{Math.min(user.loyaltyCoins, 30, Math.floor(totals.itemTotal * 0.2))} on this order
                      </Text>
                    </View>
                    <Switch
                      testID="redeem-coins-switch"
                      value={redeemCoins}
                      onValueChange={setRedeemCoins}
                      trackColor={{
                        false: theme.chipBorder,
                        true: theme.brandOrange,
                      }}
                    />
                  </View>
                ) : null}

                {/* Gift Order Toggle & Message */}
                <View
                  style={[
                    styles.ecoRow,
                    { borderTopColor: theme.divider },
                  ]}>
                  <View style={styles.ecoMeta}>
                    <View style={styles.ecoTitleRow}>
                      <QuickDropIcon
                        name="gift"
                        size={14}
                        color={theme.brandOrange}
                      />
                      <Text
                        style={[styles.ecoTitle, { color: theme.textPrimary }]}>
                        Send as a Gift
                      </Text>
                    </View>
                    <Text
                      style={[styles.ecoSub, { color: theme.textSecondary }]}>
                      Hide prices on slip & add a gift note
                    </Text>
                  </View>
                  <Switch
                    testID="gift-order-switch"
                    value={isGiftOrder}
                    onValueChange={setIsGiftOrder}
                    trackColor={{
                      false: theme.chipBorder,
                      true: theme.brandOrange,
                    }}
                  />
                </View>

                {isGiftOrder ? (
                  <TextInput
                    testID="gift-message-input"
                    value={giftMessage}
                    onChangeText={setGiftMessage}
                    placeholder="Write a personal note (e.g. Happy Birthday!)"
                    placeholderTextColor={theme.textMuted}
                    style={[
                      styles.giftInput,
                      {
                        borderColor: theme.inputBorder,
                        backgroundColor: theme.surfaceAlt,
                        color: theme.textPrimary,
                      },
                    ]}
                  />
                ) : null}
              </View>

              {/* Bill Details Grouped Box */}
              <View
                style={[
                  styles.groupedCard,
                  styles.billCard,
                  {
                    backgroundColor: theme.screenBg,
                    borderColor: theme.divider,
                  },
                ]}>
                <Text
                  style={[
                    styles.cardHeading,
                    styles.billHeading,
                    { color: theme.textPrimary },
                  ]}>
                  Bill Details
                </Text>

                <View style={styles.billLine}>
                  <Text style={[styles.billLabel, { color: theme.textSecondary }]}>
                    Items Total
                  </Text>
                  <Text style={[styles.billVal, { color: theme.textPrimary }]}>
                    ₹{totals.itemTotal}
                  </Text>
                </View>
                {activeDarkStore && !activeDarkStore.isOpen ? (
                  <View
                    style={[
                      styles.closedHubBanner,
                      {
                        backgroundColor: theme.errorSoft,
                        borderColor: theme.error,
                      },
                    ]}>
                    <Text
                      style={[
                        styles.closedHubText,
                        { color: theme.error },
                      ]}>
                      {activeDarkStore.name} is temporarily closed for restocking. Switch address hub or try shortly.
                    </Text>
                    <Pressable
                      onPress={() => setAddressModalOpen(true)}
                      style={[
                        styles.switchHubBtn,
                        { borderColor: theme.error },
                      ]}>
                      <Text
                        style={[styles.switchHubBtnText, { color: theme.error }]}>
                        Switch Address Hub
                      </Text>
                    </Pressable>
                  </View>
                ) : null}

                {(totals.surgeFee ?? 0) > 0 ? (
                  <View style={styles.billLine}>
                    <Text
                      style={[styles.billLabel, { color: theme.brandOrangeDark }]}>
                      {activeDarkStore?.surgeReason || 'High Demand Surge Fee'}
                    </Text>
                    <Text
                      style={[styles.billVal, { color: theme.brandOrangeDark }]}>
                      ₹{totals.surgeFee}
                    </Text>
                  </View>
                ) : null}

                <View style={styles.billLine}>
                  <Text style={[styles.billLabel, { color: theme.textSecondary }]}>
                    Handling Fee
                  </Text>
                  <Text style={[styles.billVal, { color: theme.textPrimary }]}>
                    ₹{totals.handlingFee}
                  </Text>
                </View>
                <View style={styles.billLine}>
                  <Text style={[styles.billLabel, { color: theme.textSecondary }]}>
                    Carry Bag Fee
                  </Text>
                  <Text
                    style={[
                      styles.billVal,
                      {
                        color:
                          totals.bagFee === 0
                            ? theme.success
                            : theme.textPrimary,
                      },
                    ]}>
                    {totals.bagFee === 0 ? 'FREE' : `₹${totals.bagFee}`}
                  </Text>
                </View>
                <View style={styles.billLine}>
                  <Text style={[styles.billLabel, { color: theme.textSecondary }]}>
                    Delivery Fee
                  </Text>
                  <Text
                    style={[
                      styles.billVal,
                      {
                        color:
                          totals.deliveryFee === 0
                            ? theme.success
                            : theme.textPrimary,
                      },
                    ]}>
                    {totals.deliveryFee === 0
                      ? 'FREE'
                      : `₹${totals.deliveryFee}`}
                  </Text>
                </View>
                {totals.couponDiscount > 0 ? (
                  <View style={styles.billLine}>
                    <Text style={[styles.billLabel, { color: theme.success }]}>
                      Coupon Discount ({appliedCouponCode})
                    </Text>
                    <Text style={[styles.billVal, { color: theme.success }]}>
                      −₹{totals.couponDiscount}
                    </Text>
                  </View>
                ) : null}
                {totals.coinsDiscount > 0 ? (
                  <View style={styles.billLine}>
                    <Text style={[styles.billLabel, { color: theme.success }]}>
                      QuickCoins Redeemed
                    </Text>
                    <Text style={[styles.billVal, { color: theme.success }]}>
                      −₹{totals.coinsDiscount}
                    </Text>
                  </View>
                ) : null}
                {totals.unlockedGift ? (
                  <View style={styles.billLine}>
                    <View style={styles.giftLineRow}>
                      <QuickDropIcon
                        name="gift"
                        size={13}
                        color={theme.success}
                      />
                      <Text style={[styles.billLabel, { color: theme.success }]}>
                        {totals.unlockedGift.title}
                      </Text>
                    </View>
                    <Text style={[styles.billVal, { color: theme.success }]}>
                      FREE
                    </Text>
                  </View>
                ) : null}
                {totals.tip > 0 ? (
                  <View style={styles.billLine}>
                    <Text
                      style={[styles.billLabel, { color: theme.textSecondary }]}>
                      Delivery Partner Tip
                    </Text>
                    <Text
                      style={[styles.billVal, { color: theme.textPrimary }]}>
                      ₹{totals.tip}
                    </Text>
                  </View>
                ) : null}

                <View
                  style={[
                    styles.divider,
                    styles.billDivider,
                    { backgroundColor: theme.divider },
                  ]}
                />

                <View style={styles.billLine}>
                  <Text style={[styles.grandLabel, { color: theme.textPrimary }]}>
                    Grand Total
                  </Text>
                  <Text style={[styles.grandVal, { color: theme.textPrimary }]}>
                    ₹{totals.grandTotal}
                  </Text>
                </View>

                {totals.totalSavings > 0 ? (
                  <View
                    style={[
                      styles.savingsStrip,
                      { backgroundColor: theme.successSoft },
                    ]}>
                    <Text
                      style={[styles.savingsText, { color: theme.success }]}>
                      🎉 You save ₹{totals.totalSavings} & earn +
                      {totals.coinsEarned} QuickCoins!
                    </Text>
                  </View>
                ) : null}
              </View>

              {/* Payment Method Picker */}
              <View
                style={[
                  styles.card,
                  {
                    backgroundColor: theme.screenBg,
                    borderColor: theme.divider,
                  },
                ]}>
                <Text
                  style={[
                    styles.cardHeading,
                    styles.billHeading,
                    { color: theme.textPrimary },
                  ]}>
                  Pay Using
                </Text>
                {paymentOptions.map(opt => {
                  const selected = selectedPaymentMethod === opt.id;
                  const insufficientWallet =
                    opt.id === 'wallet' &&
                    user.walletBalance < totals.grandTotal;
                  return (
                    <Pressable
                      key={opt.id}
                      testID={`payment-${opt.id}`}
                      onPress={() => {
                        if (insufficientWallet) {
                          setWalletModalOpen(true);
                          return;
                        }
                        setSelectedPaymentMethod(opt.id);
                      }}
                      style={[
                        styles.paymentRow,
                        {
                          borderColor: selected
                            ? theme.brandOrange
                            : theme.divider,
                          backgroundColor: selected
                            ? theme.accentSoft
                            : theme.screenBg,
                        },
                      ]}>
                      <View style={styles.paymentInfo}>
                        <View style={styles.paymentTitleRow}>
                          <Text
                            style={[
                              styles.paymentTitle,
                              { color: theme.textPrimary },
                            ]}>
                            {opt.title}
                          </Text>
                          {opt.badge ? (
                            <View
                              style={[
                                styles.payBadge,
                                { backgroundColor: theme.badgeYellowBg },
                              ]}>
                              <Text
                                style={[
                                  styles.payBadgeText,
                                  { color: theme.badgeYellowText },
                                ]}>
                                {opt.badge}
                              </Text>
                            </View>
                          ) : null}
                        </View>
                        <Text
                          style={[
                            styles.paymentSub,
                            {
                              color: insufficientWallet
                                ? theme.error
                                : theme.textSecondary,
                            },
                          ]}>
                          {opt.id === 'wallet'
                            ? insufficientWallet
                              ? `Balance ₹${user.walletBalance} (Tap to Top Up)`
                              : `Available balance: ₹${user.walletBalance}`
                            : opt.subtitle}
                        </Text>
                      </View>
                      <View
                        style={[
                          styles.radioOuter,
                          {
                            borderColor: selected
                              ? theme.brandOrange
                              : theme.inputBorder,
                          },
                        ]}>
                        {selected ? (
                          <View
                            style={[
                              styles.radioInner,
                              { backgroundColor: theme.brandOrange },
                            ]}
                          />
                        ) : null}
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            </ScrollView>

            {/* Sticky Bottom Address + Place Order Footer */}
            <View
              style={[
                styles.checkoutFooter,
                {
                  backgroundColor: theme.screenBg,
                  borderTopColor: theme.divider,
                  paddingLeft: r.pagePaddingX + r.safeLeft,
                  paddingRight: r.pagePaddingX + r.safeRight,
                  paddingBottom: Math.max(bottomInset, 12),
                },
              ]}>
              <View style={[styles.responsiveShell, { maxWidth: r.narrowMaxWidth }]}>
              <Pressable
                onPress={() => setAddressModalOpen(true)}
                style={styles.addrBar}>
                <View style={styles.addrBarLeft}>
                  <QuickDropIcon
                    name="pin"
                    size={13}
                    color={theme.brandOrange}
                    filled
                  />
                  <Text
                    numberOfLines={1}
                    style={[styles.addrBarText, { color: theme.textPrimary }]}>
                    Delivering to{' '}
                    <Text style={styles.addrLabelBold}>
                      {selectedAddress?.label ?? 'Add Address'}
                    </Text>{' '}
                    · {selectedAddress?.flatDetails ?? 'Tap Change to select'}
                  </Text>
                </View>
                <Text
                  style={[styles.changeText, { color: theme.brandOrange }]}>
                  Change
                </Text>
              </Pressable>

              <View style={styles.splitCtaRow}>
                <View style={styles.totalSummaryCol}>
                  <Text style={[styles.footerTotalAmt, { color: theme.textPrimary }]}>
                    ₹{totals.grandTotal}
                  </Text>
                  <Text
                    style={[
                      styles.footerTotalSub,
                      { color: theme.textSecondary },
                    ]}>
                    {selectedPaymentMethod.toUpperCase()} · {totals.itemCount}{' '}
                    {totals.itemCount === 1 ? 'item' : 'items'}
                  </Text>
                </View>

                <Pressable
                  testID="place-order-btn"
                  disabled={
                    isPlacingOrder ||
                    (activeDarkStore ? !activeDarkStore.isOpen : false)
                  }
                  onPress={placeOrder}
                  style={({ pressed }) => [
                    styles.placeOrderBtn,
                    {
                      backgroundColor:
                        isPlacingOrder ||
                        (activeDarkStore && !activeDarkStore.isOpen)
                          ? theme.textMuted
                          : theme.brandOrange,
                    },
                    pressed && styles.pressed,
                  ]}>
                  <Text style={styles.placeOrderText}>
                    {isPlacingOrder
                      ? 'Placing Order...'
                      : activeDarkStore && !activeDarkStore.isOpen
                        ? 'Store Closed'
                        : 'Place Order'}
                  </Text>
                  <QuickDropIcon
                    name="arrow-right"
                    size={16}
                    color="#FFFFFF"
                    strokeWidth={2.4}
                  />
                </Pressable>
              </View>
              </View>
            </View>
          </>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  responsiveShell: {
    width: '100%',
    alignSelf: 'center',
  },
  header: {
    paddingHorizontal: 14,
    paddingBottom: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
  },
  headerTitleWrap: {
    flex: 1,
    minWidth: 0,
    paddingRight: 8,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
  },
  headerSub: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 12,
    fontWeight: '600',
  },
  clearAllText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  emptySvgWrap: {
    marginBottom: 10,
  },
  emptyTitle: {
    fontSize: 19,
    fontWeight: '800',
    marginBottom: 6,
  },
  emptySub: {
    fontSize: 13.5,
    textAlign: 'center',
    marginBottom: 18,
  },
  browseBtn: {
    borderRadius: 12,
    paddingHorizontal: 22,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  browseBtnText: {
    color: '#FFFFFF',
    fontSize: 14.5,
    fontWeight: '800',
  },
  scrollBody: {
    padding: 14,
    gap: 12,
    paddingBottom: 24,
  },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
  },
  groupedCard: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
  },
  slaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  slaBadge: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  slaBadgeText: {
    fontSize: 10,
    fontWeight: '800',
  },
  slaTitle: {
    fontSize: 15,
    fontWeight: '800',
    flex: 1,
    flexShrink: 1,
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 6,
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  progressTextRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  progressText: {
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
    flexShrink: 1,
  },
  divider: {
    height: 1,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 10,
  },
  itemThumb: {
    width: 48,
    height: 48,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemInfo: {
    flex: 1,
    minWidth: 0,
  },
  itemName: {
    fontSize: 13.5,
    fontWeight: '700',
    lineHeight: 17,
  },
  itemWeight: {
    fontSize: 11.5,
    marginTop: 2,
  },
  itemRight: {
    alignItems: 'flex-end',
    gap: 6,
    flexShrink: 0,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 8,
    height: 28,
    paddingHorizontal: 4,
    minWidth: 72,
    justifyContent: 'space-between',
  },
  stepTouch: {
    paddingHorizontal: 6,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepTouchDisabled: {
    opacity: 0.4,
  },
  stepSymbol: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  stepQty: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  itemPrice: {
    fontSize: 13.5,
    fontWeight: '800',
  },
  impulseSection: {
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 15.5,
    fontWeight: '800',
    marginBottom: 8,
  },
  impulseRail: {
    gap: 10,
  },
  couponRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  couponLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    minWidth: 0,
  },
  couponIconBox: {
    width: 34,
    height: 34,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  couponMetaWrap: {
    flex: 1,
    minWidth: 0,
  },
  quickApplyBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    flexShrink: 0,
  },
  quickApplyText: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '800',
  },
  couponTitle: {
    fontSize: 14,
    fontWeight: '800',
  },
  couponSub: {
    fontSize: 12,
    marginTop: 1,
  },
  removeCoupon: {
    fontSize: 12.5,
    fontWeight: '800',
  },
  cardHeading: {
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 8,
  },
  tipHeading: {
    marginTop: 14,
  },
  billCard: {
    padding: 14,
  },
  billHeading: {
    marginBottom: 10,
  },
  billDivider: {
    marginVertical: 8,
  },
  addrLabelBold: {
    fontWeight: '800',
  },
  ecoRow: {
    borderTopWidth: 1,
    marginTop: 14,
    paddingTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  ecoMeta: {
    flex: 1,
  },
  ecoTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  ecoTitle: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  ecoSub: {
    fontSize: 11.5,
    marginTop: 1,
  },
  slotChip: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    minWidth: 164,
  },
  slotTitle: {
    fontSize: 12.5,
    fontWeight: '800',
  },
  slotSub: {
    fontSize: 11,
    marginTop: 2,
  },
  passBanner: {
    marginTop: 12,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 11,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  passBannerText: {
    fontSize: 12,
    fontWeight: '700',
    flex: 1,
  },
  chipsRow: {
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  tipsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  tipChip: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipText: {
    fontSize: 13,
    fontWeight: '800',
  },
  billLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    marginBottom: 6,
  },
  giftLineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flex: 1,
    minWidth: 0,
  },
  billLabel: {
    fontSize: 13,
    flexShrink: 1,
  },
  billVal: {
    fontSize: 13,
    fontWeight: '700',
    flexShrink: 0,
  },
  grandLabel: {
    fontSize: 15.5,
    fontWeight: '800',
    flexShrink: 1,
  },
  grandVal: {
    fontSize: 16,
    fontWeight: '800',
    flexShrink: 0,
  },
  savingsStrip: {
    marginTop: 8,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  savingsText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  paymentRow: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 11,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  paymentInfo: {
    flex: 1,
    minWidth: 0,
    paddingRight: 10,
  },
  paymentTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  paymentTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    flexShrink: 1,
  },
  payBadge: {
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 4,
  },
  payBadgeText: {
    fontSize: 8.5,
    fontWeight: '800',
  },
  paymentSub: {
    fontSize: 11.5,
    marginTop: 2,
  },
  radioOuter: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInner: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  checkoutFooter: {
    borderTopWidth: 1,
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  addrBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  addrBarLeft: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingRight: 8,
  },
  addrBarText: {
    fontSize: 12.5,
    flex: 1,
  },
  changeText: {
    fontSize: 12.5,
    fontWeight: '800',
    flexShrink: 0,
  },
  placeOrderBtn: {
    flex: 1,
    borderRadius: 13,
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  placeOrderText: {
    color: '#FFFFFF',
    fontSize: 15.5,
    fontWeight: '800',
  },
  pressed: {
    opacity: 0.9,
  },
  giftMilestoneBox: {
    marginTop: 10,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  giftMilestoneTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  giftMilestoneTitle: {
    fontSize: 12,
    fontWeight: '800',
    flex: 1,
    flexShrink: 1,
  },
  giftMilestoneSub: {
    fontSize: 11,
    marginTop: 2,
  },
  giftInput: {
    marginTop: 10,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 42,
    fontSize: 13,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 14,
    flexShrink: 0,
  },
  saveLaterLink: {
    fontSize: 11.5,
    fontWeight: '700',
    marginTop: 3,
  },
  savedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 6,
  },
  savedInfo: {
    flex: 1,
    minWidth: 0,
  },
  savedName: {
    fontSize: 13,
    fontWeight: '700',
  },
  savedSub: {
    fontSize: 11.5,
  },
  moveBtn: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    flexShrink: 0,
  },
  moveBtnText: {
    fontSize: 11.5,
    fontWeight: '800',
  },
  splitCtaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  totalSummaryCol: {
    paddingRight: 4,
    flexShrink: 0,
  },
  footerTotalAmt: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  footerTotalSub: {
    fontSize: 11,
    fontWeight: '600',
  },
  closedHubBanner: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 8,
    gap: 8,
  },
  closedHubText: {
    fontSize: 12,
    fontWeight: '700',
  },
  switchHubBtn: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: 7,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  switchHubBtnText: {
    fontSize: 11.5,
    fontWeight: '800',
  },
  hubStatusPill: {
    marginLeft: 'auto',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  hubStatusPillText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
});
