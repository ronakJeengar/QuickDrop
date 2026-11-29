import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { APP_STRINGS } from '../core/constants';
import { ThemePalette, useResponsive } from '../theme';
import { Product } from '../types/commerce';
import { useAppStore } from '../store/AppStore';
import { AppImage } from './AppImage';
import { QuickDropIcon } from './svg/QuickDropIcons';

interface ProductCardProps {
  product: Product;
  theme: ThemePalette;
  width?: number;
}

export const ProductCard = React.memo(function ProductCardInner({
  product,
  theme,
  width,
}: ProductCardProps) {
  const r = useResponsive();
  const {
    getItemQuantity,
    addToCart,
    decrementFromCart,
    setDetailProduct,
    isFavorite,
    toggleFavorite,
    notifyMeIds,
    toggleNotifyMe,
  } = useAppStore();

  const primaryVariant = product.variants[0];
  const qty = getItemQuantity(product.id, primaryVariant.id);
  const totalProductQty = getItemQuantity(product.id);
  const isAtStockCap =
    typeof product.stockLeft === 'number' &&
    totalProductQty >= product.stockLeft;
  const fav = isFavorite(product.id);
  const isOutOfStock = product.stockLeft === 0;
  const isLowStock =
    typeof product.stockLeft === 'number' &&
    product.stockLeft > 0 &&
    product.stockLeft <= 5;
  const isNotified = notifyMeIds.includes(product.id);
  const discountPct =
    primaryVariant.mrp > primaryVariant.price
      ? Math.round(
          ((primaryVariant.mrp - primaryVariant.price) / primaryVariant.mrp) *
            100,
        )
      : 0;

  return (
    <Pressable
      testID={`product-card-${product.id}`}
      onPress={() => setDetailProduct(product)}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: theme.cardBg,
          borderColor: theme.divider,
          width: width ?? r.productCardWidth,
          padding: r.isCompact ? 8 : 9,
        },
        pressed && styles.pressedCard,
      ]}>
      {/* Visual Tile with Blinkit-style floating ADD CTA */}
      <View style={styles.imageArea}>
        <View
          style={[
            styles.imageBox,
            {
              backgroundColor: theme.surfaceAlt,
              height: r.productCardImageHeight,
            },
            isOutOfStock && styles.imageOutOfStock,
          ]}>
          <View
            pointerEvents="none"
            style={[
              styles.artBackdrop,
              { backgroundColor: theme.screenBg },
            ]}
          />
          <AppImage
            source={product.imageUrl ? { uri: product.imageUrl } : undefined}
            product={{ productId: product.id, categoryId: product.categoryId }}
            size={60}
          />

          {/* Top-left yellow badge */}
          {product.badgeText ? (
            <View
              style={[
                styles.badgePill,
                { backgroundColor: theme.badgeYellowBg },
              ]}>
              <Text
                style={[styles.badgeText, { color: theme.badgeYellowText }]}>
                {product.badgeText}
              </Text>
            </View>
          ) : discountPct >= 10 ? (
            <View
              style={[
                styles.badgePill,
                { backgroundColor: theme.badgeYellowBg },
              ]}>
              <Text
                style={[styles.badgeText, { color: theme.badgeYellowText }]}>
                {discountPct}% OFF
              </Text>
            </View>
          ) : null}

          {/* Top-right favorite heart */}
          <Pressable
            testID={`fav-btn-${product.id}`}
            hitSlop={8}
            onPress={() => toggleFavorite(product.id)}
            style={[
              styles.favBtn,
              {
                backgroundColor: theme.screenBg,
                borderColor: theme.divider,
              },
            ]}>
            <QuickDropIcon
              name="heart"
              size={14}
              color={fav ? theme.brandOrange : theme.textMuted}
              filled={fav}
            />
          </Pressable>

          {/* Bottom-left Veg/Non-veg dot */}
          <View
            style={[
              styles.dietBox,
              {
                borderColor: product.isVeg ? theme.vegGreen : theme.nonVegRed,
                backgroundColor: theme.screenBg,
              },
            ]}>
            <View
              style={[
                styles.dietDot,
                {
                  backgroundColor: product.isVeg
                    ? theme.vegGreen
                    : theme.nonVegRed,
                },
              ]}
            />
          </View>
        </View>

        {/* Anchored Bottom-Right ADD / Stepper / Notify Me */}
        <View style={styles.floatingCtaAnchor}>
          {isOutOfStock ? (
            <Pressable
              testID={`notify-btn-${product.id}`}
              onPress={() => toggleNotifyMe(product.id)}
              style={[
                styles.notifyButton,
                {
                  backgroundColor: isNotified
                    ? theme.successSoft
                    : theme.screenBg,
                  borderColor: isNotified ? theme.success : theme.chipBorder,
                },
              ]}>
              <Text
                style={[
                  styles.notifyButtonText,
                  {
                    color: isNotified ? theme.success : theme.textPrimary,
                  },
                ]}>
                {isNotified
                  ? APP_STRINGS.common.alertOnCta
                  : APP_STRINGS.common.notifyMeCta}
              </Text>
            </Pressable>
          ) : qty === 0 ? (
            <Pressable
              testID={`add-btn-${product.id}`}
              onPress={() => addToCart(product.id, primaryVariant.id)}
              style={({ pressed }) => [
                styles.addButton,
                {
                  backgroundColor: theme.screenBg,
                  borderColor: theme.brandOrange,
                },
                pressed && styles.pressedSoft,
              ]}>
              <Text
                style={[styles.addButtonText, { color: theme.brandOrange }]}>
                {APP_STRINGS.common.addCta}
              </Text>
            </Pressable>
          ) : (
            <View
              testID={`stepper-${product.id}`}
              style={[
                styles.stepper,
                { backgroundColor: theme.brandOrange },
              ]}>
              <Pressable
                testID={`dec-btn-${product.id}`}
                onPress={() => decrementFromCart(product.id, primaryVariant.id)}
                hitSlop={6}
                style={styles.stepperTouch}>
                <Text style={styles.stepperSymbol}>−</Text>
              </Pressable>
              <Text
                testID={`qty-text-${product.id}`}
                style={styles.stepperQty}>
                {qty}
              </Text>
              <Pressable
                testID={`inc-btn-${product.id}`}
                disabled={isAtStockCap}
                onPress={() => addToCart(product.id, primaryVariant.id)}
                hitSlop={6}
                style={[
                  styles.stepperTouch,
                  isAtStockCap && styles.stepperTouchDisabled,
                ]}>
                <Text style={styles.stepperSymbol}>+</Text>
              </Pressable>
            </View>
          )}
        </View>
      </View>

      {/* Meta */}
      <View style={styles.meta}>
        <View style={styles.etaRow}>
          <View style={[styles.etaChip, { backgroundColor: theme.chipBg }]}>
            <QuickDropIcon
              name="bolt"
              size={9}
              color={theme.brandOrange}
              filled
            />
            <Text style={[styles.etaText, { color: theme.textSecondary }]}>
              {product.deliveryMins} MINS
            </Text>
          </View>
          <View style={styles.ratingPill}>
            <QuickDropIcon
              name="star"
              size={11}
              color={theme.ratingGold}
              filled
            />
            <Text style={[styles.ratingText, { color: theme.textSecondary }]}>
              {product.rating.toFixed(1)}
            </Text>
          </View>
        </View>

        <Text
          numberOfLines={1}
          style={[styles.brandText, { color: theme.textMuted }]}>
          {product.brand}
        </Text>

        <Text
          numberOfLines={2}
          style={[styles.title, { color: theme.textPrimary }]}>
          {product.name}
        </Text>

        <Text numberOfLines={1} style={[styles.weightText, { color: theme.textSecondary }]}>
          {primaryVariant.label}
          {product.variants.length > 1
            ? ` · ${product.variants.length} packs`
            : ''}
        </Text>

        {isOutOfStock ? (
          <Text style={[styles.stockWarn, { color: theme.error }]}>
            Sold out · Next batch 6 AM
          </Text>
        ) : isLowStock ? (
          <View style={styles.stockWarnRow}>
            <QuickDropIcon
              name="flame"
              size={11}
              color={theme.brandOrangeDark}
              filled
            />
            <Text style={[styles.stockWarn, { color: theme.brandOrangeDark }]}>
              Only {product.stockLeft} left
            </Text>
          </View>
        ) : null}

        <View style={styles.priceRow}>
          <Text style={[styles.price, { color: theme.textPrimary }]}>
            ₹{primaryVariant.price}
          </Text>
          {primaryVariant.mrp > primaryVariant.price ? (
            <Text style={[styles.mrp, { color: theme.textMuted }]}>
              ₹{primaryVariant.mrp}
            </Text>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 9,
    marginBottom: 11,
    shadowColor: '#18181B',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  pressedCard: {
    opacity: 0.92,
  },
  imageArea: {
    position: 'relative',
    marginBottom: 14,
  },
  imageBox: {
    height: 108,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  artBackdrop: {
    position: 'absolute',
    width: 72,
    height: 72,
    borderRadius: 36,
    opacity: 0.72,
  },
  imageOutOfStock: {
    opacity: 0.65,
  },
  badgePill: {
    position: 'absolute',
    top: 6,
    left: 6,
    paddingHorizontal: 6,
    paddingVertical: 2.5,
    borderRadius: 6,
    maxWidth: '68%',
  },
  badgeText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  favBtn: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dietBox: {
    position: 'absolute',
    bottom: 8,
    left: 6,
    width: 14,
    height: 14,
    borderRadius: 3,
    borderWidth: 1.2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dietDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  floatingCtaAnchor: {
    position: 'absolute',
    bottom: -11,
    right: 6,
    maxWidth: '88%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 3,
  },
  addButton: {
    borderWidth: 1.5,
    borderRadius: 9,
    paddingHorizontal: 16,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonText: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  notifyButton: {
    borderWidth: 1,
    borderRadius: 9,
    paddingHorizontal: 10,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifyButtonText: {
    fontSize: 11,
    fontWeight: '800',
  },
  pressedSoft: {
    opacity: 0.82,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 9,
    height: 30,
    paddingHorizontal: 4,
    minWidth: 78,
    justifyContent: 'space-between',
  },
  stepperTouch: {
    paddingHorizontal: 7,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperTouchDisabled: {
    opacity: 0.4,
  },
  stepperSymbol: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  stepperQty: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '800',
  },
  meta: {
    flex: 1,
    justifyContent: 'space-between',
  },
  etaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 4,
    marginBottom: 4,
  },
  etaChip: {
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    flexShrink: 1,
  },
  etaText: {
    fontSize: 9,
    fontWeight: '800',
  },
  ratingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    flexShrink: 0,
  },
  ratingText: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  brandText: {
    fontSize: 9.5,
    fontWeight: '700',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    marginBottom: 1,
  },
  title: {
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 16.5,
    minHeight: 33,
    marginBottom: 2,
  },
  weightText: {
    fontSize: 11,
    fontWeight: '500',
    marginBottom: 4,
  },
  stockWarnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginBottom: 4,
  },
  stockWarn: {
    fontSize: 10,
    fontWeight: '800',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 2,
  },
  price: {
    fontSize: 14.5,
    fontWeight: '800',
  },
  mrp: {
    fontSize: 11,
    textDecorationLine: 'line-through',
  },
});
