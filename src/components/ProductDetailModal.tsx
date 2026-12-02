import React, { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { ProductCard } from './ProductCard';
import { ProductSvgArt } from './svg/ProductSvgArt';
import { QuickDropIcon } from './svg/QuickDropIcons';
import { useAppStore } from '../store/AppStore';
import {
  MODAL_SUPPORTED_ORIENTATIONS,
  ThemePalette,
  useResponsive,
} from '../theme';

interface ProductDetailModalProps {
  theme: ThemePalette;
}

export function ProductDetailModal({ theme }: ProductDetailModalProps) {
  const r = useResponsive();
  const {
    detailProduct,
    setDetailProduct,
    products,
    getItemQuantity,
    addToCart,
    decrementFromCart,
    isFavorite,
    toggleFavorite,
    subscribeProduct,
    notifyMeIds,
    toggleNotifyMe,
    setCartOpen,
  } = useAppStore();

  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [pendingQty, setPendingQty] = useState<number>(1);

  const detailId = detailProduct?.id;
  const firstVariantId = detailProduct?.variants[0].id;

  useEffect(() => {
    if (detailId && firstVariantId) {
      setSelectedVariantId(firstVariantId);
      setPendingQty(1);
    }
  }, [detailId, firstVariantId]);

  useEffect(() => {
    setPendingQty(1);
  }, [selectedVariantId]);

  if (!detailProduct) {
    return null;
  }

  const activeVariant =
    detailProduct.variants.find(v => v.id === selectedVariantId) ??
    detailProduct.variants[0];
  const qty = getItemQuantity(detailProduct.id, activeVariant.id);
  const totalProductQty = getItemQuantity(detailProduct.id);
  const isOutOfStock = detailProduct.stockLeft === 0;
  const isLowStock =
    typeof detailProduct.stockLeft === 'number' &&
    detailProduct.stockLeft > 0 &&
    detailProduct.stockLeft <= 5;
  const isNotified = notifyMeIds.includes(detailProduct.id);
  const remainingStock =
    typeof detailProduct.stockLeft === 'number'
      ? Math.max(0, detailProduct.stockLeft - totalProductQty)
      : 20;
  const maxSelectableQty = Math.max(1, Math.min(20, remainingStock));
  const clampedPendingQty = Math.min(pendingQty, maxSelectableQty);
  const isAtStockCap =
    typeof detailProduct.stockLeft === 'number' &&
    totalProductQty >= detailProduct.stockLeft;
  const displayQty = qty > 0 ? qty : clampedPendingQty;
  const discountPct =
    activeVariant.mrp > activeVariant.price
      ? Math.round(
          ((activeVariant.mrp - activeVariant.price) / activeVariant.mrp) * 100,
        )
      : 0;

  const fav = isFavorite(detailProduct.id);
  const similarProducts = products
    .filter(
      p => p.categoryId === detailProduct.categoryId && p.id !== detailProduct.id,
    )
    .slice(0, 4);

  return (
    <Modal
      visible={Boolean(detailProduct)}
      transparent
      animationType="slide"
      supportedOrientations={MODAL_SUPPORTED_ORIENTATIONS}
      onRequestClose={() => setDetailProduct(null)}>
      <View
        style={[
          styles.backdrop,
          {
            backgroundColor: theme.overlayBackdrop,
            paddingLeft: r.safeLeft,
            paddingRight: r.safeRight,
          },
        ]}>
        <View
          testID="product-detail-modal"
          style={[
            styles.sheet,
            {
              backgroundColor: theme.screenBg,
              maxWidth: r.sheetMaxWidth,
              maxHeight: r.sheetMaxHeight,
            },
          ]}>
          {/* Top Bar */}
          <View style={styles.topRow}>
            <View
              style={[
                styles.etaPill,
                { backgroundColor: theme.badgeYellowBg },
              ]}>
              <QuickDropIcon
                name="bolt"
                size={11}
                color={theme.badgeYellowText}
                filled
              />
              <Text
                style={[styles.etaText, { color: theme.badgeYellowText }]}>
                {detailProduct.deliveryMins} MINS DELIVERY
              </Text>
            </View>
            <View style={styles.topActions}>
              <Pressable
                testID="detail-fav-btn"
                onPress={() => toggleFavorite(detailProduct.id)}
                style={[styles.closeBtn, { backgroundColor: theme.chipBg }]}>
                <QuickDropIcon
                  name="heart"
                  size={16}
                  color={fav ? theme.brandOrange : theme.textSecondary}
                  filled={fav}
                />
              </Pressable>
              <Pressable
                testID="close-product-detail"
                onPress={() => setDetailProduct(null)}
                style={[styles.closeBtn, { backgroundColor: theme.chipBg }]}>
                <QuickDropIcon
                  name="close"
                  size={15}
                  color={theme.textPrimary}
                />
              </Pressable>
            </View>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollBody}>
            {/* Hero Visual */}
            <View
              style={[
                styles.heroVisual,
                {
                  backgroundColor: theme.surfaceAlt,
                  height: r.detailHeroHeight,
                },
              ]}>
              <ProductSvgArt
                productId={detailProduct.id}
                categoryId={detailProduct.categoryId}
                size={r.detailHeroArtSize}
              />
              {discountPct > 0 ? (
                <View
                  style={[
                    styles.discountBadge,
                    { backgroundColor: theme.successSoft },
                  ]}>
                  <Text
                    style={[
                      styles.discountText,
                      { color: theme.success },
                    ]}>
                    {discountPct}% OFF
                  </Text>
                </View>
              ) : null}
            </View>

            {/* Brand & Name */}
            <View style={styles.brandRow}>
              <Text style={[styles.brand, { color: theme.brandOrange }]}>
                {detailProduct.brand.toUpperCase()}
              </Text>
              <View style={styles.ratingRow}>
                <QuickDropIcon
                  name="star"
                  size={12}
                  color={theme.ratingGold}
                  filled
                />
                <Text style={[styles.rating, { color: theme.textSecondary }]}>
                  {detailProduct.rating.toFixed(1)} ({detailProduct.ratingCount})
                </Text>
              </View>
            </View>

            <Text style={[styles.title, { color: theme.textPrimary }]}>
              {detailProduct.name}
            </Text>

            {isOutOfStock ? (
              <View
                style={[
                  styles.stockBanner,
                  { backgroundColor: theme.errorSoft },
                ]}>
                <Text style={[styles.stockBannerText, { color: theme.error }]}>
                  Sold out · Next batch 6:00 AM
                </Text>
              </View>
            ) : isLowStock ? (
              <View
                style={[
                  styles.stockBanner,
                  { backgroundColor: theme.accentSoft },
                ]}>
                <QuickDropIcon
                  name="flame"
                  size={13}
                  color={theme.brandOrangeDark}
                  filled
                />
                <Text
                  style={[
                    styles.stockBannerText,
                    { color: theme.brandOrangeDark },
                  ]}>
                  Only {detailProduct.stockLeft} left in stock
                </Text>
              </View>
            ) : null}

            {/* Variant Selector */}
            <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
              Select Pack Size
            </Text>
            <View style={styles.variantsRow}>
              {detailProduct.variants.map(variant => {
                const isSelected = variant.id === activeVariant.id;
                return (
                  <Pressable
                    key={variant.id}
                    testID={`variant-chip-${variant.id}`}
                    onPress={() => setSelectedVariantId(variant.id)}
                    style={[
                      styles.variantChip,
                      {
                        backgroundColor: isSelected
                          ? theme.chipSelectedBg
                          : theme.chipBg,
                        borderColor: isSelected
                          ? theme.brandOrange
                          : theme.chipBorder,
                      },
                    ]}>
                    <Text
                      style={[
                        styles.variantLabel,
                        {
                          color: isSelected
                            ? theme.brandOrangeDark
                            : theme.textPrimary,
                        },
                      ]}>
                      {variant.label}
                    </Text>
                    <Text
                      style={[
                        styles.variantPrice,
                        {
                          color: isSelected
                            ? theme.brandOrange
                            : theme.textSecondary,
                        },
                      ]}>
                      ₹{variant.price}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Highlights Box */}
            <View
              style={[
                styles.detailsBox,
                {
                  borderColor: theme.divider,
                  backgroundColor: theme.screenBg,
                },
              ]}>
              <Text style={[styles.boxTitle, { color: theme.textPrimary }]}>
                Product Details
              </Text>
              <Text style={[styles.desc, { color: theme.textSecondary }]}>
                {detailProduct.description}
              </Text>

              <View style={styles.highlightsList}>
                {detailProduct.highlights.map(item => (
                  <View key={item} style={styles.highlightRow}>
                    <QuickDropIcon
                      name="check"
                      size={13}
                      color={theme.success}
                    />
                    <Text
                      style={[
                        styles.highlightText,
                        { color: theme.textPrimary },
                      ]}>
                      {item}
                    </Text>
                  </View>
                ))}
              </View>

              <View
                style={[styles.shelfRow, { borderTopColor: theme.divider }]}>
                <Text style={[styles.shelfLabel, { color: theme.textMuted }]}>
                  SHELF LIFE
                </Text>
                <Text
                  style={[styles.shelfValue, { color: theme.textPrimary }]}>
                  {detailProduct.shelfLife}
                </Text>
              </View>
            </View>

            {/* Quick Subscribe Daily Banner */}
            <View
              style={[
                styles.subBanner,
                {
                  backgroundColor: theme.accentSoft,
                  borderColor: theme.accentBorder,
                },
              ]}>
              <View style={styles.subBannerMeta}>
                <View style={styles.subBannerTitleRow}>
                  <QuickDropIcon
                    name="milk"
                    size={15}
                    color={theme.brandOrangeDark}
                  />
                  <Text
                    style={[
                      styles.subBannerTitle,
                      { color: theme.brandOrangeDark },
                    ]}>
                    Want this every morning at 7 AM?
                  </Text>
                </View>
                <Text
                  style={[styles.subBannerSub, { color: theme.textSecondary }]}>
                  Auto-deliver daily or alternate days · Pause anytime
                </Text>
              </View>
              <Pressable
                testID="detail-subscribe-btn"
                onPress={() =>
                  subscribeProduct(
                    detailProduct.id,
                    activeVariant.id,
                    'Daily',
                  )
                }
                style={[
                  styles.subBannerBtn,
                  { backgroundColor: theme.brandOrange },
                ]}>
                <Text style={styles.subBannerBtnText}>Subscribe</Text>
              </Pressable>
            </View>

            {similarProducts.length > 0 ? (
              <View style={styles.similarSection}>
                <Text
                  style={[styles.similarTitle, { color: theme.textPrimary }]}>
                  Pairs Well With
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.similarRail}>
                  {similarProducts.map(item => (
                    <ProductCard
                      key={item.id}
                      product={item}
                      theme={theme}
                      width={r.compactRailCardWidth}
                    />
                  ))}
                </ScrollView>
              </View>
            ) : null}
          </ScrollView>

          {/* Sticky Bottom CTA with Pre-Add Quantity Selection */}
          <View
            style={[
              styles.footer,
              {
                borderTopColor: theme.divider,
                backgroundColor: theme.screenBg,
              },
            ]}>
            <View style={styles.footerPriceCol}>
              <Text style={[styles.footerPrice, { color: theme.textPrimary }]}>
                ₹{activeVariant.price * displayQty}
              </Text>
              {activeVariant.mrp > activeVariant.price ? (
                <Text style={[styles.footerMrp, { color: theme.textMuted }]}>
                  {displayQty > 1
                    ? `${displayQty} × ₹${activeVariant.price} · MRP ₹${activeVariant.mrp * displayQty}`
                    : `MRP ₹${activeVariant.mrp} (incl. taxes)`}
                </Text>
              ) : (
                <Text style={[styles.footerMrp, { color: theme.textMuted }]}>
                  {displayQty > 1
                    ? `${displayQty} × ₹${activeVariant.price} · ${activeVariant.label}`
                    : `${activeVariant.label} · Incl. taxes`}
                </Text>
              )}
            </View>

            {isOutOfStock ? (
              <Pressable
                testID="detail-notify-btn"
                onPress={() => toggleNotifyMe(detailProduct.id)}
                style={[
                  styles.notifyCtaBtn,
                  {
                    backgroundColor: isNotified
                      ? theme.successSoft
                      : theme.chipBg,
                    borderColor: isNotified ? theme.success : theme.chipBorder,
                  },
                ]}>
                <Text
                  style={[
                    styles.notifyCtaText,
                    {
                      color: isNotified ? theme.success : theme.textPrimary,
                    },
                  ]}>
                  {isNotified ? '✓ Alert On' : 'Notify Me'}
                </Text>
              </Pressable>
            ) : qty === 0 ? (
              <View style={styles.preAddActions}>
                <View
                  style={[
                    styles.preQtyStepper,
                    {
                      backgroundColor: theme.chipBg,
                      borderColor: theme.chipBorder,
                    },
                  ]}>
                  <Pressable
                    testID="detail-qty-dec"
                    disabled={clampedPendingQty <= 1}
                    onPress={() =>
                      setPendingQty(prev => Math.max(1, prev - 1))
                    }
                    style={[
                      styles.preQtyTouch,
                      clampedPendingQty <= 1 && styles.stepDisabled,
                    ]}>
                    <Text
                      style={[
                        styles.preQtySymbol,
                        { color: theme.textPrimary },
                      ]}>
                      −
                    </Text>
                  </Pressable>
                  <Text
                    testID="detail-qty-val"
                    style={[styles.preQtyCount, { color: theme.textPrimary }]}>
                    {clampedPendingQty}
                  </Text>
                  <Pressable
                    testID="detail-qty-inc"
                    disabled={clampedPendingQty >= maxSelectableQty}
                    onPress={() =>
                      setPendingQty(prev =>
                        Math.min(maxSelectableQty, prev + 1),
                      )
                    }
                    style={[
                      styles.preQtyTouch,
                      clampedPendingQty >= maxSelectableQty &&
                        styles.stepDisabled,
                    ]}>
                    <Text
                      style={[
                        styles.preQtySymbol,
                        { color: theme.brandOrange },
                      ]}>
                      +
                    </Text>
                  </Pressable>
                </View>

                <Pressable
                  testID="detail-add-to-cart"
                  disabled={remainingStock <= 0}
                  onPress={() =>
                    addToCart(
                      detailProduct.id,
                      activeVariant.id,
                      clampedPendingQty,
                    )
                  }
                  style={({ pressed }) => [
                    styles.ctaBtn,
                    { backgroundColor: theme.brandOrange },
                    remainingStock <= 0 && styles.stepDisabled,
                    pressed && styles.pressed,
                  ]}>
                  <Text style={styles.ctaText}>
                    {clampedPendingQty > 1
                      ? `Add ${clampedPendingQty}`
                      : 'Add to Cart'}
                  </Text>
                </Pressable>
              </View>
            ) : (
              <View style={styles.inCartActions}>
                <View
                  style={[
                    styles.ctaStepper,
                    { backgroundColor: theme.brandOrange },
                  ]}>
                  <Pressable
                    testID="detail-cart-dec"
                    onPress={() =>
                      decrementFromCart(detailProduct.id, activeVariant.id)
                    }
                    style={styles.stepTouch}>
                    <Text style={styles.stepSymbol}>−</Text>
                  </Pressable>
                  <Text testID="detail-cart-qty" style={styles.stepCount}>
                    {qty}
                  </Text>
                  <Pressable
                    testID="detail-cart-inc"
                    disabled={isAtStockCap}
                    onPress={() =>
                      addToCart(detailProduct.id, activeVariant.id, 1)
                    }
                    style={[
                      styles.stepTouch,
                      isAtStockCap && styles.stepDisabled,
                    ]}>
                    <Text style={styles.stepSymbol}>+</Text>
                  </Pressable>
                </View>
                <Pressable
                  testID="detail-view-cart"
                  onPress={() => {
                    setDetailProduct(null);
                    setCartOpen(true);
                  }}
                  style={[
                    styles.viewCartChip,
                    {
                      backgroundColor: theme.accentSoft,
                      borderColor: theme.brandOrange,
                    },
                  ]}>
                  <Text
                    style={[
                      styles.viewCartText,
                      { color: theme.brandOrangeDark },
                    ]}>
                    Cart ›
                  </Text>
                </Pressable>
              </View>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  sheet: {
    width: '100%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '86%',
    paddingTop: 16,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    marginBottom: 12,
  },
  etaPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  etaText: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topActions: {
    flexDirection: 'row',
    gap: 8,
  },
  similarSection: {
    marginTop: 18,
  },
  similarTitle: {
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 10,
  },
  similarRail: {
    gap: 10,
  },
  subBanner: {
    marginTop: 14,
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  subBannerMeta: {
    flex: 1,
  },
  subBannerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  subBannerTitle: {
    fontSize: 13,
    fontWeight: '800',
  },
  subBannerSub: {
    fontSize: 11.5,
    marginTop: 2,
  },
  subBannerBtn: {
    borderRadius: 9,
    paddingHorizontal: 12,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subBannerBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  scrollBody: {
    paddingHorizontal: 18,
    paddingBottom: 20,
  },
  heroVisual: {
    height: 150,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    marginBottom: 14,
  },
  discountBadge: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  discountText: {
    fontSize: 11,
    fontWeight: '800',
  },
  brandRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  brand: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  rating: {
    fontSize: 12,
    fontWeight: '700',
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.4,
    marginBottom: 10,
  },
  stockBanner: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 6,
    marginBottom: 12,
  },
  stockBannerText: {
    fontSize: 11.5,
    fontWeight: '800',
  },
  sectionLabel: {
    fontSize: 12.5,
    fontWeight: '700',
    marginBottom: 8,
  },
  variantsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 18,
  },
  variantChip: {
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 9,
    minWidth: 96,
  },
  variantLabel: {
    fontSize: 13,
    fontWeight: '700',
  },
  variantPrice: {
    fontSize: 12.5,
    fontWeight: '700',
    marginTop: 2,
  },
  detailsBox: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
  },
  boxTitle: {
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 6,
  },
  desc: {
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 12,
  },
  highlightsList: {
    gap: 6,
    marginBottom: 12,
  },
  highlightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  highlightText: {
    fontSize: 13,
    fontWeight: '500',
  },
  shelfRow: {
    borderTopWidth: 1,
    paddingTop: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  shelfLabel: {
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  shelfValue: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  footer: {
    borderTopWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  footerPriceCol: {
    flex: 1,
    minWidth: 0,
  },
  footerPrice: {
    fontSize: 20,
    fontWeight: '800',
  },
  footerMrp: {
    fontSize: 11,
  },
  preAddActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 0,
  },
  preQtyStepper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 11,
    borderWidth: 1,
    height: 44,
    paddingHorizontal: 2,
  },
  preQtyTouch: {
    paddingHorizontal: 10,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  preQtySymbol: {
    fontSize: 18,
    fontWeight: '800',
  },
  preQtyCount: {
    minWidth: 18,
    textAlign: 'center',
    fontSize: 14.5,
    fontWeight: '800',
  },
  notifyCtaBtn: {
    borderWidth: 1,
    borderRadius: 12,
    height: 44,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifyCtaText: {
    fontSize: 14,
    fontWeight: '800',
  },
  ctaBtn: {
    borderRadius: 12,
    height: 44,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: {
    color: '#FFFFFF',
    fontSize: 14.5,
    fontWeight: '800',
  },
  inCartActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 0,
  },
  viewCartChip: {
    borderWidth: 1.5,
    borderRadius: 11,
    height: 44,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewCartText: {
    fontSize: 13,
    fontWeight: '800',
  },
  pressed: {
    opacity: 0.88,
  },
  stepDisabled: {
    opacity: 0.4,
  },
  ctaStepper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    height: 44,
    paddingHorizontal: 6,
    minWidth: 114,
    justifyContent: 'space-between',
  },
  stepTouch: {
    paddingHorizontal: 12,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepSymbol: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
  },
  stepCount: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
});
