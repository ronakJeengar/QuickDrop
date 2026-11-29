import React from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { ProductCard } from './ProductCard';
import { QuickDropIcon } from './svg/QuickDropIcons';
import { EmptyStateSvg } from './svg/QuickDropIllustrations';
import { useAppStore } from '../store/AppStore';
import { ThemePalette } from '../theme/colors';

interface FavoritesModalProps {
  theme: ThemePalette;
}

export function FavoritesModal({ theme }: FavoritesModalProps) {
  const {
    isFavoritesModalOpen,
    setFavoritesModalOpen,
    favoriteIds,
    products,
  } = useAppStore();

  const savedProducts = products.filter(p => favoriteIds.includes(p.id));

  return (
    <Modal
      visible={isFavoritesModalOpen}
      transparent
      animationType="slide"
      onRequestClose={() => setFavoritesModalOpen(false)}>
      <View
        style={[
          styles.backdrop,
          { backgroundColor: theme.overlayBackdrop },
        ]}>
        <View
          testID="favorites-modal"
          style={[styles.sheet, { backgroundColor: theme.screenBg }]}>
          <View style={styles.header}>
            <View>
              <Text style={[styles.title, { color: theme.textPrimary }]}>
                Saved Items ({savedProducts.length})
              </Text>
              <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
                Your 1-tap favourites for instant reorders
              </Text>
            </View>
            <Pressable
              testID="close-favorites-modal"
              onPress={() => setFavoritesModalOpen(false)}
              style={[styles.closeBtn, { backgroundColor: theme.chipBg }]}>
              <QuickDropIcon
                name="close"
                size={15}
                color={theme.textPrimary}
              />
            </Pressable>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.body}>
            {savedProducts.length === 0 ? (
              <View style={styles.emptyBox}>
                <EmptyStateSvg kind="basket" size={96} />
                <Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>
                  No saved items yet
                </Text>
                <Text
                  style={[styles.emptySub, { color: theme.textSecondary }]}>
                  Tap the heart icon on any product to save it here.
                </Text>
              </View>
            ) : (
              <View style={styles.grid}>
                {savedProducts.map(product => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    theme={theme}
                  />
                ))}
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '84%',
    paddingTop: 18,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    marginBottom: 14,
  },
  title: {
    fontSize: 19,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 12.5,
    marginTop: 2,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    paddingHorizontal: 16,
    paddingBottom: 28,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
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
