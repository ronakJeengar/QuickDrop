import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAppStore } from '../store/AppStore';
import { ThemePalette, useResponsive } from '../theme';
import { AppImage } from './AppImage';
import { BottomSheetModal } from './BottomSheetModal';
import { ProductCard } from './ProductCard';

interface FavoritesModalProps {
  theme: ThemePalette;
}

export function FavoritesModal({ theme }: FavoritesModalProps) {
  const r = useResponsive();
  const {
    isFavoritesModalOpen,
    setFavoritesModalOpen,
    favoriteIds,
    products,
  } = useAppStore();

  const savedProducts = products.filter(p => favoriteIds.includes(p.id));
  const cardWidth = r.sheetGridCardWidth(32);

  return (
    <BottomSheetModal
      visible={isFavoritesModalOpen}
      onClose={() => setFavoritesModalOpen(false)}
      title={`Saved Items (${savedProducts.length})`}
      subtitle="Your 1-tap favourites for instant reorders"
      theme={theme}
      testID="favorites-modal"
      closeTestID="close-favorites-modal"
      maxHeightPct="84%">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.body}>
        {savedProducts.length === 0 ? (
          <View style={styles.emptyBox}>
            <AppImage illustration="emptyBasket" size={96} />
            <Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>
              No saved items yet
            </Text>
            <Text style={[styles.emptySub, { color: theme.textSecondary }]}>
              Tap the heart icon on any product to save it here.
            </Text>
          </View>
        ) : (
          <View style={[styles.grid, { gap: r.gridGap }]}>
            {savedProducts.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                theme={theme}
                width={cardWidth}
              />
            ))}
          </View>
        )}
      </ScrollView>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  body: {
    paddingHorizontal: 16,
    paddingBottom: 28,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 4,
  },
  emptySub: {
    fontSize: 13,
    textAlign: 'center',
  },
});
