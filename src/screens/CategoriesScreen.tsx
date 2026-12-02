import React, { useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { ProductCard } from '../components/ProductCard';
import { QuickDropIcon } from '../components/svg/QuickDropIcons';
import {
  CategorySvgIcon,
  EmptyStateSvg,
} from '../components/svg/QuickDropIllustrations';
import { catalogService } from '../services/quickDropApi';
import { useAppStore } from '../store/AppStore';
import { getGridCardWidth, ThemePalette, useResponsive } from '../theme';
import { SortOption } from '../types/commerce';

interface CategoriesScreenProps {
  theme: ThemePalette;
  topInset: number;
}

type QuickFilter = 'all' | 'under99' | 'offers' | 'bestsellers';

const FILTERS: { id: QuickFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'under99', label: 'Under ₹99' },
  { id: 'offers', label: '15%+ Off' },
  { id: 'bestsellers', label: 'Bestsellers' },
];

const SORTS: { id: SortOption; label: string }[] = [
  { id: 'relevance', label: 'Relevance' },
  { id: 'price_asc', label: 'Price: Low-High' },
  { id: 'price_desc', label: 'Price: High-Low' },
  { id: 'discount', label: 'Top Discount' },
];

export function CategoriesScreen({ theme, topInset }: CategoriesScreenProps) {
  const r = useResponsive();
  const {
    categories,
    products,
    selectedCategoryId,
    setSelectedCategoryId,
    setSearchOpen,
    setCartOpen,
    totals,
    vegOnly,
  } = useAppStore();

  const [filter, setFilter] = useState<QuickFilter>('all');
  const [selectedSubCat, setSelectedSubCat] = useState<string>('All');
  const [sortBy, setSortBy] = useState<SortOption>('relevance');
  const [rightPaneWidth, setRightPaneWidth] = useState<number>(0);

  const activeCategory =
    categories.find(c => c.id === selectedCategoryId) ?? categories[0] ?? null;
  const activeCategoryId = activeCategory?.id ?? '';

  useEffect(() => {
    setSelectedSubCat('All');
    setFilter('all');
    setSortBy('relevance');
  }, [activeCategoryId]);

  const subCatOptions = useMemo(
    () => ['All', ...(activeCategory?.subCategories ?? [])],
    [activeCategory],
  );

  const filteredProducts = useMemo(() => {
    if (!activeCategoryId) {
      return [];
    }
    const matched = products.filter(p => {
      if (p.categoryId !== activeCategoryId) {
        return false;
      }
      if (selectedSubCat !== 'All' && p.subCategory !== selectedSubCat) {
        return false;
      }
      if (vegOnly && !p.isVeg) {
        return false;
      }
      const primary = p.variants[0];
      if (!primary) {
        return false;
      }
      if (filter === 'under99') {
        return primary.price <= 99;
      }
      if (filter === 'offers') {
        return (
          primary.mrp > primary.price &&
          ((primary.mrp - primary.price) / primary.mrp) * 100 >= 15
        );
      }
      if (filter === 'bestsellers') {
        return p.tags.includes('bestseller');
      }
      return true;
    });
    return catalogService.sortProducts(matched, sortBy);
  }, [products, activeCategoryId, selectedSubCat, vegOnly, filter, sortBy]);

  return (
    <View
      testID="categories-screen"
      style={[styles.root, { backgroundColor: theme.screenBg }]}>
      {/* Orange Header */}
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
            { maxWidth: r.pageMaxWidth },
          ]}>
          <View style={styles.headerMeta}>
            <Text numberOfLines={1} style={[styles.headerTitle, { fontSize: r.fs(19) }]}>
              {activeCategory?.name ?? 'Categories'}
            </Text>
            <Text numberOfLines={1} style={styles.headerSub}>
              {activeCategory?.tagline ?? 'Loading categories from PostgreSQL...'}
            </Text>
          </View>
          <View style={styles.headerActions}>
            <Pressable
              testID="categories-search-btn"
              onPress={() => setSearchOpen(true)}
              style={styles.searchIconBtn}>
              <QuickDropIcon name="search" size={18} color="#FFFFFF" />
            </Pressable>
            <Pressable
              testID="categories-cart-btn"
              onPress={() => setCartOpen(true)}
              style={styles.searchIconBtn}>
              <QuickDropIcon name="bag" size={18} color="#FFFFFF" />
              {totals.itemCount > 0 ? (
                <View
                  style={[
                    styles.headerCartBadge,
                    { backgroundColor: theme.badgeYellowBg },
                  ]}>
                  <Text
                    style={[
                      styles.headerCartBadgeText,
                      { color: theme.badgeYellowText },
                    ]}>
                    {totals.itemCount}
                  </Text>
                </View>
              ) : null}
            </Pressable>
          </View>
        </View>
      </View>

      {/* Dual-Pane Split */}
      <View
        style={[
          styles.splitBody,
          styles.responsiveShell,
          {
            maxWidth: r.pageMaxWidth,
          },
        ]}>
        {/* Left Rail */}
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentInsetAdjustmentBehavior="never"
          overScrollMode="never"
          style={[
            styles.leftRail,
            {
              width: r.categoriesRailWidth + r.safeLeft,
              maxWidth: r.categoriesRailWidth + r.safeLeft,
              paddingLeft: r.safeLeft,
              backgroundColor: theme.surfaceAlt,
              borderRightColor: theme.divider,
            },
          ]}>
          {categories.map(cat => {
            const active = cat.id === activeCategoryId;
            return (
              <Pressable
                key={cat.id}
                testID={`cat-rail-${cat.id}`}
                onPress={() => setSelectedCategoryId(cat.id)}
                style={[
                  styles.railItem,
                  active && { backgroundColor: theme.screenBg },
                ]}>
                {active ? (
                  <View
                    style={[
                      styles.activeBar,
                      { backgroundColor: theme.brandOrange },
                    ]}
                  />
                ) : null}
                <View
                  style={[
                    styles.railEmojiBox,
                    { backgroundColor: cat.tintBg },
                  ]}>
                  <CategorySvgIcon categoryId={cat.id} size={28} />
                </View>
                <Text
                  numberOfLines={2}
                  style={[
                    styles.railLabel,
                    active ? styles.railLabelActive : styles.railLabelInactive,
                    {
                      color: active ? theme.brandOrange : theme.textSecondary,
                    },
                  ]}>
                  {cat.shortName}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Right Product Pane */}
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentInsetAdjustmentBehavior="never"
          overScrollMode="never"
          scrollEventThrottle={16}
          onLayout={e => {
            const w = e.nativeEvent.layout.width;
            if (w > 0 && Math.abs(w - rightPaneWidth) > 1) {
              setRightPaneWidth(w);
            }
          }}
          style={styles.rightPane}
          contentContainerStyle={[
            styles.rightContent,
            {
              paddingTop: r.categoriesPanePadding,
              paddingLeft: r.categoriesPanePadding,
              paddingRight: r.categoriesPanePadding + r.safeRight,
            },
          ]}>
          <View
            style={[
              styles.paneSummaryBar,
              {
                backgroundColor: activeCategory?.tintBg ?? theme.surfaceAlt,
                borderColor: theme.divider,
              },
            ]}>
            <View style={styles.paneSummaryLeft}>
              <CategorySvgIcon categoryId={activeCategoryId} size={20} />
              <Text
                numberOfLines={1}
                style={[styles.paneSummaryTitle, { color: theme.textPrimary }]}>
                {activeCategory?.shortName ?? 'Catalog'}
              </Text>
            </View>
            <View style={styles.paneSummaryRight}>
              <Text style={[styles.paneSummaryCount, { color: theme.textSecondary }]}>
                {filteredProducts.length} items ·
              </Text>
              <QuickDropIcon
                name="bolt"
                size={11}
                color={theme.brandOrange}
                filled
              />
              <Text style={[styles.paneSummaryCount, { color: theme.textSecondary }]}>
                10 mins
              </Text>
            </View>
          </View>

          {/* Sub-Category Chips */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.subCatRow}>
            {subCatOptions.map(sub => {
              const selected = selectedSubCat === sub;
              return (
                <Pressable
                  key={sub}
                  testID={`subcat-chip-${sub}`}
                  onPress={() => setSelectedSubCat(sub)}
                  style={[
                    styles.subCatChip,
                    {
                      backgroundColor: selected
                        ? theme.brandOrange
                        : theme.surfaceAlt,
                      borderColor: selected
                        ? theme.brandOrange
                        : theme.divider,
                    },
                  ]}>
                  <Text
                    style={[
                      styles.subCatText,
                      selected
                        ? styles.subCatTextActive
                        : { color: theme.textPrimary },
                    ]}>
                    {sub}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* Quick Filter & Sort Chips */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterRow}>
            {FILTERS.map(item => {
              const selected = filter === item.id;
              return (
                <Pressable
                  key={item.id}
                  onPress={() => setFilter(item.id)}
                  style={[
                    styles.filterChip,
                    {
                      backgroundColor: selected
                        ? theme.chipSelectedBg
                        : theme.chipBg,
                      borderColor: selected
                        ? theme.brandOrange
                        : theme.chipBorder,
                    },
                  ]}>
                  <Text
                    style={[
                      styles.filterText,
                      {
                        color: selected
                          ? theme.brandOrangeDark
                          : theme.textSecondary,
                      },
                    ]}>
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
            {SORTS.filter(s => s.id !== 'relevance').map(item => {
              const selected = sortBy === item.id;
              return (
                <Pressable
                  key={item.id}
                  testID={`sort-chip-${item.id}`}
                  onPress={() =>
                    setSortBy(selected ? 'relevance' : item.id)
                  }
                  style={[
                    styles.filterChip,
                    {
                      backgroundColor: selected
                        ? theme.badgeYellowBg
                        : theme.chipBg,
                      borderColor: selected
                        ? theme.brandOrange
                        : theme.chipBorder,
                    },
                  ]}>
                  <Text
                    style={[
                      styles.filterText,
                      {
                        color: selected
                          ? theme.badgeYellowText
                          : theme.textSecondary,
                      },
                    ]}>
                    ⇅ {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {filteredProducts.length === 0 ? (
            <View style={styles.emptyBox}>
              <EmptyStateSvg kind="basket" size={96} />
              <Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>
                No products match this filter
              </Text>
              <Pressable
                onPress={() => {
                  setFilter('all');
                  setSelectedSubCat('All');
                }}
                style={[
                  styles.resetBtn,
                  { backgroundColor: theme.accentSoft },
                ]}>
                <Text
                  style={[styles.resetText, { color: theme.brandOrange }]}>
                  Show all in {activeCategory.shortName}
                </Text>
              </Pressable>
            </View>
          ) : (
            <View style={[styles.grid, { gap: r.gridGap }]}>
              {filteredProducts.map(product => {
                const measuredInner =
                  rightPaneWidth > 0
                    ? Math.max(
                        180,
                        rightPaneWidth - r.categoriesPanePadding * 2 - r.safeRight,
                      )
                    : 0;
                const cardW =
                  measuredInner > 0
                    ? getGridCardWidth(
                        measuredInner,
                        r.categoriesColumns,
                        r.gridGap,
                      )
                    : r.categoriesCardWidth;
                return (
                  <ProductCard
                    key={product.id}
                    product={product}
                    theme={theme}
                    width={cardW}
                  />
                );
              })}
            </View>
          )}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  headerMeta: {
    flex: 1,
    minWidth: 0,
    paddingRight: 4,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  headerSub: {
    color: 'rgba(255,255,255,0.88)',
    fontSize: 12,
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 0,
  },
  searchIconBtn: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  headerCartBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  headerCartBadgeText: {
    fontSize: 9.5,
    fontWeight: '800',
  },
  responsiveShell: {
    width: '100%',
    alignSelf: 'center',
  },
  splitBody: {
    flex: 1,
    flexDirection: 'row',
  },
  leftRail: {
    width: 84,
    maxWidth: 84,
    borderRightWidth: 1,
  },
  railItem: {
    paddingVertical: 12,
    paddingHorizontal: 6,
    alignItems: 'center',
    position: 'relative',
  },
  activeBar: {
    position: 'absolute',
    left: 0,
    top: 10,
    bottom: 10,
    width: 3.5,
    borderTopRightRadius: 4,
    borderBottomRightRadius: 4,
  },
  railEmojiBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  railLabel: {
    fontSize: 10.5,
    textAlign: 'center',
    lineHeight: 13.5,
  },
  railLabelActive: {
    fontWeight: '800',
  },
  railLabelInactive: {
    fontWeight: '600',
  },
  rightPane: {
    flex: 1,
  },
  rightContent: {
    padding: 10,
    paddingBottom: 88,
  },
  paneSummaryBar: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  paneSummaryLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
    minWidth: 0,
  },
  paneSummaryRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    flexShrink: 0,
  },
  paneSummaryTitle: {
    fontSize: 12.5,
    fontWeight: '800',
    flexShrink: 1,
  },
  paneSummaryCount: {
    fontSize: 11,
    fontWeight: '600',
  },
  subCatRow: {
    gap: 6,
    paddingBottom: 8,
  },
  subCatChip: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  subCatText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  subCatTextActive: {
    color: '#FFFFFF',
  },
  filterRow: {
    gap: 7,
    paddingBottom: 10,
  },
  filterChip: {
    paddingHorizontal: 11,
    paddingVertical: 5.5,
    borderRadius: 999,
    borderWidth: 1,
  },
  filterText: {
    fontSize: 11,
    fontWeight: '700',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 48,
    paddingHorizontal: 16,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 10,
  },
  resetBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  resetText: {
    fontSize: 13,
    fontWeight: '700',
  },
});
