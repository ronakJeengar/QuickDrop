import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { FloatingCartBar } from '../components/FloatingCartBar';
import { ProductCard } from '../components/ProductCard';
import { QuickDropIcon } from '../components/svg/QuickDropIcons';
import {
  CategorySvgIcon,
  EmptyStateSvg,
} from '../components/svg/QuickDropIllustrations';
import { catalogService } from '../services/quickDropApi';
import { useAppStore } from '../store/AppStore';
import {
  MODAL_SUPPORTED_ORIENTATIONS,
  ThemePalette,
  useResponsive,
} from '../theme';
import { SortOption } from '../types/commerce';

const SEARCH_SORTS: { id: SortOption; label: string }[] = [
  { id: 'relevance', label: 'Relevance' },
  { id: 'price_asc', label: 'Price: Low-High' },
  { id: 'price_desc', label: 'Price: High-Low' },
  { id: 'discount', label: 'Top Discount' },
];

interface SearchScreenProps {
  theme: ThemePalette;
  topInset: number;
  bottomInset: number;
}

export function SearchScreen({
  theme,
  topInset,
  bottomInset,
}: SearchScreenProps) {
  const r = useResponsive();
  const {
    isSearchOpen,
    setSearchOpen,
    searchQuery,
    setSearchQuery,
    recentSearches,
    addRecentSearch,
    clearRecentSearches,
    products,
    categories,
    openCategory,
    vegOnly,
    storefrontConfig,
  } = useAppStore();
  const trendingSearches = storefrontConfig.trendingSearches;

  const [sortBy, setSortBy] = useState<SortOption>('relevance');

  const results = useMemo(() => {
    const matched = catalogService.searchProducts(searchQuery, undefined, products);
    const vegFiltered = vegOnly ? matched.filter(p => p.isVeg) : matched;
    return catalogService.sortProducts(vegFiltered, sortBy);
  }, [searchQuery, products, vegOnly, sortBy]);

  const handleSelectChip = (term: string) => {
    setSearchQuery(term);
    addRecentSearch(term);
  };

  return (
    <Modal
      visible={isSearchOpen}
      animationType="slide"
      supportedOrientations={MODAL_SUPPORTED_ORIENTATIONS}
      onRequestClose={() => setSearchOpen(false)}>
      <View
        testID="search-screen"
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
              styles.searchBarRow,
              styles.responsiveShell,
              { maxWidth: r.pageMaxWidth },
            ]}>
            <Pressable
              testID="search-back-btn"
              onPress={() => setSearchOpen(false)}
              style={styles.backBtn}>
              <QuickDropIcon
                name="arrow-left"
                size={21}
                color="#FFFFFF"
                strokeWidth={2.3}
              />
            </Pressable>

            <View
              style={[
                styles.inputWrap,
                { backgroundColor: theme.screenBg },
              ]}>
              <QuickDropIcon
                name="search"
                size={16}
                color={theme.brandOrange}
              />
              <TextInput
                testID="search-input"
                value={searchQuery}
                onChangeText={setSearchQuery}
                onSubmitEditing={() => addRecentSearch(searchQuery)}
                placeholder="Search milk, eggs, chips, coffee..."
                placeholderTextColor={theme.textMuted}
                autoFocus
                returnKeyType="search"
                style={[styles.input, { color: theme.textPrimary }]}
              />
              {searchQuery.length > 0 ? (
                <Pressable
                  testID="search-clear-btn"
                  onPress={() => setSearchQuery('')}
                  style={styles.clearBtn}>
                  <QuickDropIcon
                    name="close"
                    size={15}
                    color={theme.textMuted}
                  />
                </Pressable>
              ) : null}
            </View>
          </View>
        </View>

        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentInsetAdjustmentBehavior="never"
          overScrollMode="never"
          scrollEventThrottle={16}
          contentContainerStyle={[
            styles.body,
            styles.responsiveShell,
            {
              maxWidth: r.pageMaxWidth,
              paddingLeft: r.pagePaddingX + r.safeLeft,
              paddingRight: r.pagePaddingX + r.safeRight,
            },
          ]}>
          {searchQuery.trim().length === 0 ? (
            <>
              {recentSearches.length > 0 ? (
                <View style={styles.chipSection}>
                  <View style={styles.recentHeaderRow}>
                    <Text
                      style={[
                        styles.sectionLabel,
                        { color: theme.textSecondary },
                      ]}>
                      Recent Searches
                    </Text>
                    <Pressable
                      testID="clear-recent-searches-btn"
                      onPress={clearRecentSearches}>
                      <Text
                        style={[
                          styles.clearRecentText,
                          { color: theme.brandOrange },
                        ]}>
                        Clear
                      </Text>
                    </Pressable>
                  </View>
                  <View style={styles.chipsWrap}>
                    {recentSearches.map(term => (
                      <Pressable
                        key={term}
                        testID={`recent-chip-${term}`}
                        onPress={() => handleSelectChip(term)}
                        style={[
                          styles.chip,
                          {
                            backgroundColor: theme.chipBg,
                            borderColor: theme.chipBorder,
                          },
                        ]}>
                        <QuickDropIcon
                          name="clock"
                          size={12}
                          color={theme.textSecondary}
                        />
                        <Text
                          style={[
                            styles.chipText,
                            { color: theme.textPrimary },
                          ]}>
                          {term}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
              ) : null}

              <View style={styles.chipSection}>
                <Text
                  style={[
                    styles.sectionLabel,
                    { color: theme.textSecondary },
                  ]}>
                  Trending Near You
                </Text>
                <View style={styles.chipsWrap}>
                  {trendingSearches.map(term => (
                    <Pressable
                      key={term}
                      testID={`trending-chip-${term}`}
                      onPress={() => handleSelectChip(term)}
                      style={[
                        styles.chip,
                        {
                          backgroundColor: theme.accentSoft,
                          borderColor: theme.accentBorder,
                        },
                      ]}>
                      <QuickDropIcon
                        name="flame"
                        size={12}
                        color={theme.brandOrangeDark}
                        filled
                      />
                      <Text
                        style={[
                          styles.chipText,
                          { color: theme.brandOrangeDark },
                        ]}>
                        {term}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              <View style={styles.chipSection}>
                <Text
                  style={[
                    styles.sectionLabel,
                    { color: theme.textSecondary },
                  ]}>
                  Browse Categories
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.catJumpRow}>
                  {categories.map(cat => (
                    <Pressable
                      key={cat.id}
                      testID={`search-cat-${cat.id}`}
                      onPress={() => {
                        setSearchOpen(false);
                        openCategory(cat.id);
                      }}
                      style={[
                        styles.catJumpChip,
                        {
                          backgroundColor: cat.tintBg,
                          borderColor: theme.divider,
                        },
                      ]}>
                      <CategorySvgIcon categoryId={cat.id} size={18} />
                      <Text
                        style={[
                          styles.catJumpText,
                          { color: theme.textPrimary },
                        ]}>
                        {cat.shortName}
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>
              </View>
            </>
          ) : null}

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.sortRow}>
            {SEARCH_SORTS.map(opt => {
              const active = sortBy === opt.id;
              return (
                <Pressable
                  key={opt.id}
                  onPress={() => setSortBy(opt.id)}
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
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <Text style={[styles.resultsTitle, { color: theme.textPrimary }]}>
            {searchQuery.trim()
              ? `${results.length} results for “${searchQuery.trim()}”`
              : 'Popular Products'}
          </Text>

          {results.length === 0 ? (
            <View style={styles.emptyBox}>
              <EmptyStateSvg kind="search" size={96} />
              <Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>
                No matches found
              </Text>
              <Text style={[styles.emptySub, { color: theme.textSecondary }]}>
                Try searching for milk, banana, lays, maggi or coffee.
              </Text>
            </View>
          ) : (
            <View style={[styles.grid, { gap: r.gridGap }]}>
              {results.map(product => (
                <ProductCard
                  key={product.id}
                  product={product}
                  theme={theme}
                  width={r.productCardWidth}
                />
              ))}
            </View>
          )}
        </ScrollView>

        <View style={{ paddingBottom: Math.max(bottomInset, 6) }}>
          <FloatingCartBar theme={theme} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 14,
    paddingBottom: 14,
  },
  searchBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  backBtn: {
    width: 38,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputWrap: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  input: {
    flex: 1,
    fontSize: 14.5,
    fontWeight: '500',
    paddingVertical: 6,
  },
  clearBtn: {
    paddingHorizontal: 4,
  },
  body: {
    padding: 16,
    paddingBottom: 28,
  },
  chipSection: {
    marginBottom: 16,
  },
  recentHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  clearRecentText: {
    fontSize: 12,
    fontWeight: '700',
  },
  sectionLabel: {
    fontSize: 12.5,
    fontWeight: '700',
    marginBottom: 8,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  chipText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  catJumpRow: {
    gap: 8,
  },
  catJumpChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 12,
    borderWidth: 1,
  },
  catJumpText: {
    fontSize: 12,
    fontWeight: '700',
  },
  sortRow: {
    gap: 8,
    marginBottom: 12,
  },
  resultsTitle: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 12,
  },
  responsiveShell: {
    width: '100%',
    alignSelf: 'center',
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
