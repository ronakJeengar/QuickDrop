import React, { useEffect, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import QuickDropLogoSvg from '../assets/svg/quickdrop-logo.svg';
import { ProductCard } from '../components/ProductCard';
import { ProductSvgArt } from '../components/svg/ProductSvgArt';
import { QuickDropIcon, QuickDropIconName } from '../components/svg/QuickDropIcons';
import {
  CategorySvgIcon,
  ComboSvgIcon,
  MysteryBoxSvg,
  PromoBannerSvg,
  StoreSvgIcon,
} from '../components/svg/QuickDropIllustrations';
import {
  COMBO_BUNDLES,
  PROMO_BANNERS,
  STORE_COLLECTIONS,
} from '../data/mockCatalog';
import { useAppStore } from '../store/AppStore';
import { ThemePalette } from '../theme/colors';

interface HomeScreenProps {
  theme: ThemePalette;
  topInset: number;
}

function formatCountdown(secondsLeft: number): string {
  const hrs = Math.floor(secondsLeft / 3600);
  const mins = Math.floor((secondsLeft % 3600) / 60);
  const secs = secondsLeft % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
}

export function HomeScreen({ theme, topInset }: HomeScreenProps) {
  const {
    categories,
    products,
    orders,
    selectedAddress,
    setAddressModalOpen,
    setSearchOpen,
    openCategory,
    vegOnly,
    setVegOnly,
    setActiveTab,
    setActiveTrackingOrderId,
    reorderOrder,
    addComboToCart,
    recentlyViewedIds,
    dailyRewardClaimed,
    setRewardsModalOpen,
    setListsModalOpen,
    setWalletModalOpen,
    setSubscriptionsModalOpen,
    setFavoritesModalOpen,
    setCartOpen,
    openAuthModal,
    totals,
    user,
  } = useAppStore();

  const [flashSeconds, setFlashSeconds] = useState(6138);
  const [quickTag, setQuickTag] = useState<
    'all' | 'under49' | 'protein' | 'chilled' | 'toprated' | 'wellness'
  >('all');

  useEffect(() => {
    const interval = setInterval(() => {
      setFlashSeconds(prev => (prev > 0 ? prev - 1 : 6138));
    }, 1000);
    if (typeof interval === 'object' && interval !== null && 'unref' in interval) {
      (interval as { unref: () => void }).unref();
    }
    return () => clearInterval(interval);
  }, []);

  const visibleProducts = vegOnly
    ? products.filter(p => p.isVeg)
    : products;

  const bestsellers = visibleProducts.filter(p =>
    p.tags.includes('bestseller'),
  );
  const deals = visibleProducts.filter(p => p.tags.includes('deal'));
  const breakfast = visibleProducts.filter(p =>
    p.tags.includes('breakfast'),
  );
  const recentlyViewed = recentlyViewedIds
    .map(id => visibleProducts.find(p => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const quickPickProducts =
    quickTag === 'under49'
      ? visibleProducts.filter(p => p.variants[0].price <= 49)
      : quickTag === 'protein'
        ? visibleProducts.filter(
            p =>
              p.id === 'prod-farm-eggs' ||
              p.id === 'prod-paneer' ||
              p.id === 'prod-amul-milk' ||
              p.id === 'prod-avocado' ||
              p.id === 'prod-peanut-butter' ||
              p.id === 'prod-greek-yogurt' ||
              p.id === 'prod-rolled-oats',
          )
        : quickTag === 'chilled'
          ? visibleProducts.filter(
              p =>
                p.categoryId === 'cold-drinks' ||
                p.id === 'prod-ice-cream' ||
                p.id === 'prod-greek-yogurt',
            )
          : quickTag === 'toprated'
            ? visibleProducts.filter(p => p.rating >= 4.8)
            : quickTag === 'wellness'
              ? visibleProducts.filter(
                  p =>
                    p.categoryId === 'pharma-wellness' ||
                    p.categoryId === 'electronics-stationery',
                )
              : [];

  const liveOrder =
    orders.find(o => o.stage !== 'delivered' && o.stage !== 'cancelled') ??
    null;
  const lastDeliveredOrder =
    orders.find(o => o.stage === 'delivered') ?? null;

  const initials = user.fullName
    .split(' ')
    .map(part => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <ScrollView
      testID="home-screen"
      showsVerticalScrollIndicator={false}
      style={{ backgroundColor: theme.screenBg }}
      contentContainerStyle={styles.scrollContent}>
      {/* Orange Hero Header — aligned with QuickDrop DemoApp UI */}
      <View
        style={[
          styles.heroHeader,
          {
            backgroundColor: theme.heroOrange,
            paddingTop: topInset + 10,
          },
        ]}>
        <View pointerEvents="none" style={styles.heroGlowCircle} />
        <View pointerEvents="none" style={styles.heroGlowCircleSmall} />

        {/* Brand & ETA Bar */}
        <View style={styles.topBar}>
          <View style={styles.brandLeft}>
            <View style={styles.markBox}>
              <QuickDropLogoSvg width={24} height={24} />
            </View>
            <View style={styles.brandTextWrap}>
              <View style={styles.brandTitleRow}>
                <Text style={styles.brandName}>QuickDrop</Text>
                <View
                  style={[
                    styles.etaBadge,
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
                      styles.etaBadgeText,
                      { color: theme.badgeYellowText },
                    ]}>
                    {selectedAddress.etaMins} MINS
                  </Text>
                </View>
              </View>
              <Pressable
                testID="home-address-trigger"
                onPress={() => setAddressModalOpen(true)}
                style={styles.locationRow}>
                <Text numberOfLines={1} style={styles.locationText}>
                  {selectedAddress.label} · {selectedAddress.area}
                </Text>
                <QuickDropIcon
                  name="chevron-down"
                  size={13}
                  color="#FFFFFF"
                />
              </Pressable>
            </View>
          </View>

          <View style={styles.heroRightActions}>
            {user.isLoggedIn ? (
              <Pressable
                onPress={() => setWalletModalOpen(true)}
                style={styles.walletPill}>
                <Text style={styles.walletPillText}>₹{user.walletBalance}</Text>
              </Pressable>
            ) : null}
            <Pressable
              testID="home-cart-btn"
              onPress={() => setCartOpen(true)}
              style={styles.cartIconBtn}>
              <QuickDropIcon name="bag" size={17} color="#FFFFFF" />
              {totals.itemCount > 0 ? (
                <View
                  style={[
                    styles.cartBadge,
                    { backgroundColor: theme.badgeYellowBg },
                  ]}>
                  <Text
                    style={[
                      styles.cartBadgeText,
                      { color: theme.badgeYellowText },
                    ]}>
                    {totals.itemCount}
                  </Text>
                </View>
              ) : null}
            </Pressable>
            <Pressable
              testID="home-profile-btn"
              onPress={() =>
                user.isLoggedIn
                  ? setActiveTab('account')
                  : openAuthModal('login')
              }
              style={styles.avatarBtn}>
              {user.isLoggedIn ? (
                <Text style={styles.avatarText}>{initials || 'QD'}</Text>
              ) : (
                <QuickDropIcon name="account" size={16} color="#FFFFFF" />
              )}
            </Pressable>
          </View>
        </View>

        {/* Search Bar + Veg Mode */}
        <View style={styles.searchRow}>
          <Pressable
            testID="home-search-bar"
            onPress={() => setSearchOpen(true)}
            style={[styles.searchBox, { backgroundColor: theme.screenBg }]}>
            <QuickDropIcon
              name="search"
              size={16}
              color={theme.brandOrange}
            />
            <Text
              numberOfLines={1}
              style={[styles.searchPlaceholder, { color: theme.textMuted }]}>
              Search “milk”, “eggs”, “chips”, “avocado”...
            </Text>
          </Pressable>

          <Pressable
            testID="home-veg-toggle"
            onPress={() => setVegOnly(!vegOnly)}
            style={[
              styles.vegPill,
              vegOnly
                ? {
                    backgroundColor: theme.badgeYellowBg,
                    borderColor: theme.badgeYellowBg,
                  }
                : styles.vegPillInactive,
            ]}>
            <View
              style={[
                styles.vegSquare,
                vegOnly
                  ? {
                      borderColor: theme.vegGreen,
                      backgroundColor: theme.screenBg,
                    }
                  : styles.vegSquareInactive,
              ]}>
              <View
                style={[
                  styles.vegDot,
                  vegOnly
                    ? { backgroundColor: theme.vegGreen }
                    : styles.vegDotInactive,
                ]}
              />
            </View>
            <Text
              style={[
                styles.vegPillText,
                vegOnly
                  ? { color: theme.badgeYellowText }
                  : styles.vegPillTextInactive,
              ]}>
              VEG
            </Text>
          </Pressable>
        </View>

        {/* Live Dark-Store Promise Strip */}
        <View style={styles.slaHeroStrip}>
          <View style={styles.slaHeroItem}>
            <QuickDropIcon
              name="shield"
              size={12}
              color={theme.badgeYellowBg}
              filled
            />
            <Text style={styles.slaHeroText}>Cold-chain sealed</Text>
          </View>
          <View style={styles.slaHeroDot} />
          <View style={styles.slaHeroItem}>
            <QuickDropIcon
              name="scooter"
              size={12}
              color={theme.badgeYellowBg}
            />
            <Text style={styles.slaHeroText}>
              {selectedAddress.area.split(',')[0]} hub · 0.8 km
            </Text>
          </View>
        </View>
      </View>

      {/* Rounded White Sheet Body */}
      <View style={[styles.sheetBody, { backgroundColor: theme.screenBg }]}>
        {!user.isLoggedIn ? (
          <View
            testID="home-auth-banner"
            style={[
              styles.authWelcomeCard,
              {
                backgroundColor: theme.heroDeep,
                borderColor: theme.brandOrange,
              },
            ]}>
            <View style={styles.authWelcomeTextCol}>
              <View style={styles.authWelcomeBadgeRow}>
                <QuickDropIcon
                  name="sparkles"
                  size={12}
                  color={theme.badgeYellowBg}
                  filled
                />
                <Text
                  style={[
                    styles.authWelcomeEyebrow,
                    { color: theme.badgeYellowBg },
                  ]}>
                  SIGN IN FOR EXPRESS PERKS
                </Text>
              </View>
              <Text style={styles.authWelcomeTitle}>
                Get ₹50 bonus + instant reorder
              </Text>
            </View>
            <View style={styles.authWelcomeBtns}>
              <Pressable
                testID="home-login-btn"
                onPress={() => openAuthModal('login')}
                style={[
                  styles.authWelcomePrimary,
                  { backgroundColor: theme.brandOrange },
                ]}>
                <Text style={styles.authWelcomePrimaryText}>Login</Text>
              </Pressable>
              <Pressable
                testID="home-signup-btn"
                onPress={() => openAuthModal('signup')}
                style={styles.authWelcomeSecondary}>
                <Text style={styles.authWelcomeSecondaryText}>Sign Up</Text>
              </Pressable>
            </View>
          </View>
        ) : null}
        {/* Quick Feature Shortcuts */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.shortcutsRow}>
          {[
            {
              id: 'sc-rewards',
              icon: 'gift' as QuickDropIconName,
              label: 'Rewards',
              onPress: () => setRewardsModalOpen(true),
            },
            {
              id: 'sc-lists',
              icon: 'list' as QuickDropIconName,
              label: 'Smart Lists',
              onPress: () => setListsModalOpen(true),
            },
            {
              id: 'sc-daily',
              icon: 'milk' as QuickDropIconName,
              label: 'Daily Drop',
              onPress: () => setSubscriptionsModalOpen(true),
            },
            {
              id: 'sc-saved',
              icon: 'heart' as QuickDropIconName,
              label: 'Saved Items',
              onPress: () => setFavoritesModalOpen(true),
            },
          ].map(item => (
            <Pressable
              key={item.id}
              onPress={item.onPress}
              style={[
                styles.shortcutPill,
                {
                  backgroundColor: theme.surfaceAlt,
                  borderColor: theme.divider,
                },
              ]}>
              <QuickDropIcon
                name={item.icon}
                size={15}
                color={theme.brandOrange}
                filled
              />
              <Text
                style={[styles.shortcutLabel, { color: theme.textPrimary }]}>
                {item.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Live Active Order Banner */}
        {liveOrder ? (
          <Pressable
            testID="home-live-order-banner"
            onPress={() => setActiveTrackingOrderId(liveOrder.id)}
            style={[
              styles.liveOrderCard,
              {
                backgroundColor: theme.accentSoft,
                borderColor: theme.brandOrange,
              },
            ]}>
            <View style={styles.liveOrderLeft}>
              <View
                style={[
                  styles.liveBadge,
                  { backgroundColor: theme.brandOrange },
                ]}>
                <Text style={styles.liveBadgeText}>LIVE</Text>
              </View>
              <View>
                <Text
                  style={[styles.liveTitle, { color: theme.textPrimary }]}>
                  Order #{liveOrder.orderNumber} arriving in {liveOrder.etaMins}{' '}
                  mins
                </Text>
                <View style={styles.liveSubRow}>
                  <QuickDropIcon
                    name="scooter"
                    size={13}
                    color={theme.brandOrangeDark}
                  />
                  <Text
                    numberOfLines={1}
                    style={[styles.liveSub, { color: theme.textSecondary }]}>
                    {liveOrder.riderName} ·{' '}
                    {(liveOrder.riderDistanceKm ?? 1.2).toFixed(1)} km ·{' '}
                    {liveOrder.riderCheckpoint ?? 'On the way'}
                  </Text>
                </View>
              </View>
            </View>
            <Text style={[styles.liveAction, { color: theme.brandOrange }]}>
              Track →
            </Text>
          </Pressable>
        ) : null}

        {/* Promo Carousel */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.bannersRow}>
          {PROMO_BANNERS.map(banner => (
            <Pressable
              key={banner.id}
              onPress={() => openCategory(banner.categoryId)}
              style={[
                styles.bannerCard,
                { backgroundColor: banner.accentBg },
              ]}>
              <View pointerEvents="none" style={styles.bannerGlow} />
              <View style={styles.bannerTextCol}>
                <View
                  style={[
                    styles.eyebrowPill,
                    { backgroundColor: theme.badgeYellowBg },
                  ]}>
                  <Text
                    style={[
                      styles.eyebrowText,
                      { color: theme.badgeYellowText },
                    ]}>
                    {banner.eyebrow}
                  </Text>
                </View>
                <Text style={styles.bannerTitle}>{banner.title}</Text>
                <Text style={styles.bannerSub}>{banner.subtitle}</Text>
                <View
                  style={[
                    styles.bannerCta,
                    { backgroundColor: theme.brandOrange },
                  ]}>
                  <Text style={styles.bannerCtaText}>{banner.ctaText} →</Text>
                </View>
              </View>
              <PromoBannerSvg bannerId={banner.id} size={74} />
            </Pressable>
          ))}
        </ScrollView>

        {/* Shop by Category Grid (4 columns) */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
            Shop by Category
          </Text>
          <Pressable onPress={() => setActiveTab('categories')}>
            <Text style={[styles.seeAll, { color: theme.brandOrange }]}>
              See all
            </Text>
          </Pressable>
        </View>

        <View style={styles.categoryGrid}>
          {categories.map(cat => (
            <Pressable
              key={cat.id}
              testID={`home-cat-${cat.id}`}
              onPress={() => openCategory(cat.id)}
              style={styles.catTile}>
              <View
                style={[styles.catIconBox, { backgroundColor: cat.tintBg }]}>
                <CategorySvgIcon categoryId={cat.id} size={40} />
              </View>
              <Text
                numberOfLines={2}
                style={[styles.catName, { color: theme.textPrimary }]}>
                {cat.shortName}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* 1-Tap Order Again Card */}
        {lastDeliveredOrder ? (
          <View
            testID="home-reorder-card"
            style={[
              styles.reorderCard,
              {
                backgroundColor: theme.surfaceAlt,
                borderColor: theme.divider,
              },
            ]}>
            <View style={styles.reorderLeft}>
              <View style={styles.reorderEmojis}>
                {lastDeliveredOrder.items.slice(0, 3).map(item => (
                  <View
                    key={`${item.productId}-${item.variantId}`}
                    style={[
                      styles.reorderEmojiChip,
                      { backgroundColor: theme.screenBg },
                    ]}>
                    <ProductSvgArt productId={item.productId} size={20} />
                  </View>
                ))}
              </View>
              <View style={styles.reorderMeta}>
                <Text
                  style={[styles.reorderTitle, { color: theme.textPrimary }]}>
                  Order Again · ₹{lastDeliveredOrder.itemTotal}
                </Text>
                <Text
                  numberOfLines={1}
                  style={[styles.reorderSub, { color: theme.textSecondary }]}>
                  {lastDeliveredOrder.items.map(i => i.name).join(', ')}
                </Text>
              </View>
            </View>
            <Pressable
              testID="home-reorder-btn"
              onPress={() => reorderOrder(lastDeliveredOrder)}
              style={[
                styles.reorderBtn,
                { backgroundColor: theme.brandOrange },
              ]}>
              <Text style={styles.reorderBtnText}>Reorder</Text>
            </Pressable>
          </View>
        ) : null}

        {/* Bestsellers Shelf */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
              Bestsellers in 10 mins
            </Text>
            <Text style={[styles.sectionSub, { color: theme.textSecondary }]}>
              Most reordered essentials around{' '}
              {selectedAddress.area.split(',')[0]}
            </Text>
          </View>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.productRail}>
          {bestsellers.map(product => (
            <ProductCard
              key={product.id}
              product={product}
              theme={theme}
              width={156}
            />
          ))}
        </ScrollView>

        {/* Explore Stores */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
            Explore QuickDrop Stores
          </Text>
        </View>
        <View style={styles.storesGrid}>
          {STORE_COLLECTIONS.map(store => (
            <Pressable
              key={store.id}
              onPress={() => openCategory(store.categoryId)}
              style={[
                styles.storeCard,
                {
                  backgroundColor: store.tintBg,
                  borderColor: theme.divider,
                },
              ]}>
              <View style={styles.storeTop}>
                <StoreSvgIcon storeId={store.id} size={30} />
                <View
                  style={[
                    styles.storeBadge,
                    { backgroundColor: theme.screenBg },
                  ]}>
                  <Text
                    style={[
                      styles.storeBadgeText,
                      { color: theme.brandOrangeDark },
                    ]}>
                    {store.badge}
                  </Text>
                </View>
              </View>
              <Text style={[styles.storeTitle, { color: theme.textPrimary }]}>
                {store.title}
              </Text>
              <Text
                numberOfLines={1}
                style={[styles.storeSub, { color: theme.textSecondary }]}>
                {store.subtitle}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* 1-Tap Combo Bundles */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
              Smart 1-Tap Combos
            </Text>
            <Text style={[styles.sectionSub, { color: theme.textSecondary }]}>
              Curated kits from {selectedAddress.area.split(',')[0]} Dark Store
            </Text>
          </View>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.combosRail}>
          {COMBO_BUNDLES.map(combo => (
            <View
              key={combo.id}
              testID={`combo-card-${combo.id}`}
              style={[
                styles.comboCard,
                {
                  backgroundColor: combo.tintBg,
                  borderColor: theme.divider,
                },
              ]}>
              <View style={styles.comboTop}>
                <ComboSvgIcon comboId={combo.id} size={34} />
                <View
                  style={[
                    styles.comboBadge,
                    { backgroundColor: theme.badgeYellowBg },
                  ]}>
                  <Text
                    style={[
                      styles.comboBadgeText,
                      { color: theme.badgeYellowText },
                    ]}>
                    {combo.comboSavingsLabel}
                  </Text>
                </View>
              </View>
              <Text style={[styles.comboTitle, { color: theme.textPrimary }]}>
                {combo.title}
              </Text>
              <Text
                numberOfLines={2}
                style={[styles.comboSub, { color: theme.textSecondary }]}>
                {combo.subtitle}
              </Text>
              <Pressable
                testID={`add-combo-${combo.id}`}
                onPress={() => addComboToCart(combo.id)}
                style={[
                  styles.comboBtn,
                  { backgroundColor: theme.brandOrange },
                ]}>
                <Text style={styles.comboBtnText}>+ Add All to Cart</Text>
              </Pressable>
            </View>
          ))}
        </ScrollView>

        {/* Flash Deals Shelf with Live Countdown */}
        <View style={styles.sectionHeader}>
          <View style={styles.flashHeaderLeft}>
            <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
              Crazy Flash Deals
            </Text>
            <View
              style={[
                styles.timerBadge,
                { backgroundColor: theme.badgeYellowBg },
              ]}>
              <Text
                style={[styles.timerText, { color: theme.badgeYellowText }]}>
                ENDS IN {formatCountdown(flashSeconds)}
              </Text>
            </View>
          </View>
          <Pressable onPress={() => openCategory('fruits-veg')}>
            <Text style={[styles.seeAll, { color: theme.brandOrange }]}>
              Explore
            </Text>
          </Pressable>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.productRail}>
          {deals.map(product => (
            <ProductCard
              key={product.id}
              product={product}
              theme={theme}
              width={156}
            />
          ))}
        </ScrollView>

        {/* Morning Breakfast Shelf */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
            Morning Breakfast Rush
          </Text>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.productRail}>
          {breakfast.map(product => (
            <ProductCard
              key={product.id}
              product={product}
              theme={theme}
              width={156}
            />
          ))}
        </ScrollView>

        {/* Quick Discovery Pills + Instant Grid */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
            Quick Picks For You
          </Text>
          <Pressable onPress={() => setListsModalOpen(true)}>
            <Text style={[styles.seeAll, { color: theme.brandOrange }]}>
              Smart Lists ›
            </Text>
          </Pressable>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.quickTagsRow}>
          {[
            {
              id: 'under49' as const,
              icon: 'bolt' as QuickDropIconName,
              label: 'Under ₹49',
            },
            {
              id: 'protein' as const,
              icon: 'protein' as QuickDropIconName,
              label: 'High Protein',
            },
            {
              id: 'chilled' as const,
              icon: 'snowflake' as QuickDropIconName,
              label: 'Ice Cold',
            },
            {
              id: 'toprated' as const,
              icon: 'star' as QuickDropIconName,
              label: 'Top Rated 4.8+',
            },
            {
              id: 'wellness' as const,
              icon: 'plug' as QuickDropIconName,
              label: 'Care & Tech',
            },
          ].map(tag => {
            const active = quickTag === tag.id;
            return (
              <Pressable
                key={tag.id}
                testID={`quick-tag-${tag.id}`}
                onPress={() => setQuickTag(active ? 'all' : tag.id)}
                style={[
                  styles.quickTagChip,
                  {
                    backgroundColor: active
                      ? theme.brandOrange
                      : theme.chipBg,
                    borderColor: active
                      ? theme.brandOrange
                      : theme.chipBorder,
                  },
                ]}>
                <QuickDropIcon
                  name={tag.icon}
                  size={13}
                  color={active ? '#FFFFFF' : theme.brandOrange}
                  filled={tag.icon === 'bolt'}
                />
                <Text
                  style={[
                    styles.quickTagText,
                    active
                      ? styles.quickTagTextActive
                      : { color: theme.textPrimary },
                  ]}>
                  {tag.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {quickPickProducts.length > 0 ? (
          <View style={styles.quickPickGrid}>
            {quickPickProducts.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                theme={theme}
              />
            ))}
          </View>
        ) : null}

        {/* Daily Drop Scratch & Win Banner */}
        <Pressable
          testID="home-rewards-banner"
          onPress={() => setRewardsModalOpen(true)}
          style={[
            styles.rewardBanner,
            {
              backgroundColor: theme.brandDeep,
            },
          ]}>
          <View style={styles.rewardLeft}>
            <MysteryBoxSvg
              size={38}
              state={dailyRewardClaimed ? 'winner' : 'sealed'}
            />
            <View style={styles.rewardMeta}>
              <Text style={styles.rewardTitle}>
                {dailyRewardClaimed
                  ? 'Daily Drop Reward Claimed!'
                  : 'Spin & Win Daily QuickDrop Cash'}
              </Text>
              <Text style={styles.rewardSub}>
                {dailyRewardClaimed
                  ? 'Come back tomorrow for your next mystery box'
                  : 'Tap to open today’s guaranteed mystery reward'}
              </Text>
            </View>
          </View>
          <View
            style={[
              styles.rewardBadge,
              { backgroundColor: theme.badgeYellowBg },
            ]}>
            <Text
              style={[
                styles.rewardBadgeText,
                { color: theme.badgeYellowText },
              ]}>
              {dailyRewardClaimed ? 'OPENED' : 'CLAIM'}
            </Text>
          </View>
        </Pressable>

        {/* Recently Viewed Shelf */}
        {recentlyViewed.length > 0 ? (
          <>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
                Recently Viewed
              </Text>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.productRail}>
              {recentlyViewed.map(product => (
                <ProductCard
                  key={product.id}
                  product={product}
                  theme={theme}
                  width={156}
                />
              ))}
            </ScrollView>
          </>
        ) : null}

        {/* Nearest Dark Store Live Telemetry Footer */}
        <View
          style={[
            styles.hubFooterCard,
            {
              backgroundColor: theme.surfaceAlt,
              borderColor: theme.divider,
            },
          ]}>
          <View style={styles.hubFooterTitleRow}>
            <QuickDropIcon
              name="store"
              size={15}
              color={theme.brandOrange}
              filled
            />
            <Text style={[styles.hubFooterTitle, { color: theme.textPrimary }]}>
              {selectedAddress.area.split(',')[0]} Dark Store · Open 24×7
            </Text>
          </View>
          <Text
            style={[styles.hubFooterSub, { color: theme.textSecondary }]}>
            14 riders active nearby · Avg pack time 1m 40s · Cold-chain 4°C
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 28,
  },
  heroHeader: {
    paddingHorizontal: 16,
    paddingBottom: 32,
    position: 'relative',
    overflow: 'hidden',
  },
  heroGlowCircle: {
    position: 'absolute',
    top: -50,
    right: -30,
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  heroGlowCircleSmall: {
    position: 'absolute',
    bottom: -30,
    left: -25,
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: 'rgba(253, 224, 71, 0.14)',
  },
  brandTextWrap: {
    flex: 1,
  },
  heroRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  walletPill: {
    paddingHorizontal: 9,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  walletPillText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  cartIconBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  cartBadge: {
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
  cartBadgeText: {
    fontSize: 9.5,
    fontWeight: '800',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  brandLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    paddingRight: 10,
  },
  markBox: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.28)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brandName: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  etaBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  etaBadgeText: {
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  locationRow: {
    marginTop: 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  locationText: {
    color: 'rgba(255, 255, 255, 0.94)',
    fontSize: 12.5,
    fontWeight: '600',
  },
  avatarBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.34)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchBox: {
    flex: 1,
    height: 46,
    borderRadius: 14,
    paddingHorizontal: 13,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 4,
  },
  searchPlaceholder: {
    fontSize: 13.5,
    fontWeight: '500',
    flex: 1,
  },
  vegPill: {
    height: 44,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  vegPillInactive: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderColor: 'rgba(255,255,255,0.32)',
  },
  vegSquare: {
    width: 12,
    height: 12,
    borderRadius: 3,
    borderWidth: 1.2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vegSquareInactive: {
    borderColor: '#FFFFFF',
    backgroundColor: 'transparent',
  },
  vegDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  vegDotInactive: {
    backgroundColor: '#FFFFFF',
  },
  vegPillText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  vegPillTextInactive: {
    color: '#FFFFFF',
  },
  slaHeroStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 12,
  },
  slaHeroItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  slaHeroText: {
    color: 'rgba(255, 255, 255, 0.92)',
    fontSize: 11,
    fontWeight: '700',
  },
  slaHeroDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: 'rgba(255, 255, 255, 0.55)',
  },
  authWelcomeCard: {
    marginHorizontal: 16,
    marginBottom: 14,
    borderRadius: 16,
    borderWidth: 1,
    padding: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  authWelcomeTextCol: {
    flex: 1,
  },
  authWelcomeBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 2,
  },
  authWelcomeEyebrow: {
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  authWelcomeTitle: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '800',
  },
  authWelcomeBtns: {
    flexDirection: 'row',
    gap: 6,
  },
  authWelcomePrimary: {
    paddingHorizontal: 12,
    height: 34,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  authWelcomePrimaryText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  authWelcomeSecondary: {
    paddingHorizontal: 11,
    height: 34,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.28)',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  authWelcomeSecondaryText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  sheetBody: {
    marginTop: -18,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 14,
  },
  shortcutsRow: {
    paddingHorizontal: 16,
    gap: 8,
    paddingBottom: 14,
  },
  shortcutPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  shortcutLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  liveOrderCard: {
    marginHorizontal: 16,
    marginBottom: 14,
    borderWidth: 1.5,
    borderRadius: 14,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  liveOrderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  liveBadge: {
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 6,
  },
  liveBadgeText: {
    color: '#FFFFFF',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  liveTitle: {
    fontSize: 13.5,
    fontWeight: '800',
  },
  liveSubRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 1,
  },
  liveSub: {
    fontSize: 11.5,
  },
  liveAction: {
    fontSize: 13,
    fontWeight: '800',
  },
  bannersRow: {
    paddingHorizontal: 16,
    gap: 12,
    paddingBottom: 6,
  },
  bannerCard: {
    width: 292,
    borderRadius: 18,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    position: 'relative',
    overflow: 'hidden',
  },
  bannerGlow: {
    position: 'absolute',
    right: -18,
    bottom: -18,
    width: 118,
    height: 118,
    borderRadius: 59,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  bannerTextCol: {
    flex: 1,
    paddingRight: 8,
  },
  eyebrowPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 5,
    marginBottom: 8,
  },
  eyebrowText: {
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  bannerTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
    lineHeight: 20,
    marginBottom: 4,
  },
  bannerSub: {
    color: 'rgba(255,255,255,0.82)',
    fontSize: 11.5,
    marginBottom: 10,
  },
  bannerCta: {
    alignSelf: 'flex-start',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 8,
  },
  bannerCtaText: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '800',
  },
  sectionHeader: {
    paddingHorizontal: 16,
    marginTop: 18,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: 17.5,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  sectionSub: {
    fontSize: 12,
    marginTop: 2,
  },
  seeAll: {
    fontSize: 13,
    fontWeight: '700',
  },
  flashHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  timerBadge: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 5,
  },
  timerText: {
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 12,
  },
  catTile: {
    width: '25%',
    paddingHorizontal: 4,
    marginBottom: 14,
    alignItems: 'center',
  },
  catIconBox: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  catName: {
    fontSize: 11.5,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 14.5,
  },
  reorderCard: {
    marginHorizontal: 16,
    marginTop: 4,
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  reorderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  reorderEmojis: {
    flexDirection: 'row',
    gap: 4,
  },
  reorderEmojiChip: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reorderMeta: {
    flex: 1,
  },
  reorderTitle: {
    fontSize: 13.5,
    fontWeight: '800',
  },
  reorderSub: {
    fontSize: 11.5,
    marginTop: 1,
  },
  reorderBtn: {
    borderRadius: 9,
    paddingHorizontal: 14,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reorderBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '800',
  },
  productRail: {
    paddingHorizontal: 16,
    gap: 10,
  },
  storesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    justifyContent: 'space-between',
    gap: 10,
  },
  storeCard: {
    width: '48.5%',
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
  },
  storeTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  storeBadge: {
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 5,
  },
  storeBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  storeTitle: {
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 2,
  },
  storeSub: {
    fontSize: 11.5,
  },
  combosRail: {
    paddingHorizontal: 16,
    gap: 10,
  },
  comboCard: {
    width: 214,
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
  },
  comboTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  comboBadge: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 5,
  },
  comboBadgeText: {
    fontSize: 9.5,
    fontWeight: '800',
  },
  comboTitle: {
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 3,
  },
  comboSub: {
    fontSize: 11.5,
    lineHeight: 15,
    minHeight: 30,
    marginBottom: 10,
  },
  comboBtn: {
    borderRadius: 9,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  comboBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  quickTagsRow: {
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 10,
  },
  quickTagChip: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  quickTagText: {
    fontSize: 12,
    fontWeight: '700',
  },
  quickTagTextActive: {
    color: '#FFFFFF',
  },
  quickPickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  rewardBanner: {
    marginHorizontal: 16,
    marginTop: 18,
    borderRadius: 16,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  rewardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  rewardMeta: {
    flex: 1,
  },
  rewardTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  rewardSub: {
    color: 'rgba(255,255,255,0.82)',
    fontSize: 11.5,
    marginTop: 2,
  },
  rewardBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  rewardBadgeText: {
    fontSize: 11,
    fontWeight: '800',
  },
  hubFooterCard: {
    marginHorizontal: 16,
    marginTop: 20,
    borderWidth: 1,
    borderRadius: 14,
    padding: 13,
  },
  hubFooterTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  hubFooterTitle: {
    fontSize: 13.5,
    fontWeight: '800',
  },
  hubFooterSub: {
    fontSize: 11.5,
    marginTop: 2,
  },
});
