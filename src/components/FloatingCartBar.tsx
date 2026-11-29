import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { APP_STRINGS } from '../core/constants';
import { useAppStore } from '../store/AppStore';
import { ThemePalette, useResponsive } from '../theme';
import { AppImage } from './AppImage';
import { QuickDropIcon } from './svg/QuickDropIcons';

interface FloatingCartBarProps {
  theme: ThemePalette;
}

export function FloatingCartBar({ theme }: FloatingCartBarProps) {
  const r = useResponsive();
  const { totals, setCartOpen, cartItems, products } = useAppStore();

  if (totals.itemCount === 0) {
    return null;
  }

  const previewProducts = cartItems
    .slice(0, 3)
    .map(ci => products.find(p => p.id === ci.productId))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <View
      style={[
        styles.wrapper,
        {
          paddingLeft: Math.max(10, r.pagePaddingX - 2) + r.safeLeft,
          paddingRight: Math.max(10, r.pagePaddingX - 2) + r.safeRight,
          maxWidth: r.floatingBarMaxWidth,
        },
      ]}>
      <Pressable
        testID="floating-cart-bar"
        onPress={() => setCartOpen(true)}
        style={({ pressed }) => [
          styles.bar,
          { backgroundColor: theme.brandOrange },
          pressed && styles.pressed,
        ]}>
        <View style={styles.left}>
          <View style={styles.avatarStack}>
            {previewProducts.map((product, idx) => (
              <View
                key={`${product.id}-${idx}`}
                style={[
                  styles.emojiCircle,
                  idx > 0 && styles.emojiCircleStacked,
                  {
                    backgroundColor: theme.screenBg,
                  },
                ]}>
                <AppImage
                  product={{
                    productId: product.id,
                    categoryId: product.categoryId,
                  }}
                  size={22}
                />
              </View>
            ))}
          </View>
          <View style={styles.textCol}>
            <Text numberOfLines={1} style={styles.countText}>
              {totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'} · ₹
              {totals.grandTotal}
            </Text>
            {totals.unlockedGift ? (
              <View style={styles.savingRow}>
                <QuickDropIcon name="gift" size={12} color="#FFFFFF" />
                <Text numberOfLines={1} style={styles.savingText}>
                  Free gift unlocked · Saved ₹{totals.totalSavings}
                </Text>
              </View>
            ) : totals.totalSavings > 0 ? (
              <Text numberOfLines={1} style={styles.savingText}>
                You save ₹{totals.totalSavings}
              </Text>
            ) : (
              <Text numberOfLines={1} style={styles.savingText}>
                10-min express delivery
              </Text>
            )}
          </View>
        </View>

        <View style={[styles.ctaPill, { backgroundColor: theme.screenBg }]}>
          <Text style={[styles.ctaText, { color: theme.brandOrange }]}>
            {APP_STRINGS.common.viewCartCta}
          </Text>
          <QuickDropIcon
            name="arrow-right"
            size={13}
            color={theme.brandOrange}
            strokeWidth={2.4}
          />
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 14,
    paddingBottom: 8,
    width: '100%',
    alignSelf: 'center',
  },
  bar: {
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    shadowColor: '#FC4C02',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 10,
    elevation: 7,
  },
  pressed: {
    opacity: 0.92,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    minWidth: 0,
  },
  textCol: {
    flex: 1,
    minWidth: 0,
  },
  avatarStack: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
  },
  emojiCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FE600D',
  },
  emojiCircleStacked: {
    marginLeft: -10,
  },
  savingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    minWidth: 0,
  },
  countText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  savingText: {
    color: 'rgba(255, 255, 255, 0.92)',
    fontSize: 11,
    fontWeight: '600',
    flexShrink: 1,
  },
  ctaPill: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 11,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flexShrink: 0,
  },
  ctaText: {
    fontSize: 12.5,
    fontWeight: '800',
  },
});
