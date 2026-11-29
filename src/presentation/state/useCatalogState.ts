import { useCallback, useMemo, useRef, useState } from 'react';
import { APP_CONSTANTS } from '../../core/constants/appConstants';
import { AppContainer } from '../../core/di/container';
import {
  Category,
  ComboBundle,
  Coupon,
  DarkStore,
  Product,
  PromoBanner,
  StoreCollection,
  StorefrontConfig,
} from '../../domain/entities/commerce';

const EMPTY_STOREFRONT_CONFIG: StorefrontConfig = {
  pricing: {
    baseDeliveryFee: APP_CONSTANTS.BASE_DELIVERY_FEE,
    freeDeliveryThreshold: APP_CONSTANTS.FREE_DELIVERY_THRESHOLD_REGULAR,
    passFreeDeliveryThreshold: APP_CONSTANTS.FREE_DELIVERY_THRESHOLD_PASS,
    handlingFee: APP_CONSTANTS.HANDLING_FEE,
    carryBagFee: APP_CONSTANTS.CARRY_BAG_FEE,
    passPlanPrice: 49,
  },
  deliverySlots: [],
  paymentOptions: [],
  dailyRewards: [],
  freeGiftTiers: [],
  trendingSearches: [],
  launchHubs: [],
  supportIssues: [],
  faqItems: [],
  deliveryInstructionChips: [],
  tipAmounts: [],
  riderQuickMessages: [],
};

export function useCatalogState(
  container: AppContainer,
  showToast: (msg: string) => void,
) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [banners, setBanners] = useState<PromoBanner[]>([]);
  const [bundles, setBundles] = useState<ComboBundle[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [darkStores, setDarkStores] = useState<DarkStore[]>([]);
  const [collections, setCollections] = useState<StoreCollection[]>([]);
  const [storefrontConfig, setStorefrontConfig] = useState<StorefrontConfig>(
    EMPTY_STOREFRONT_CONFIG,
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>([]);
  const [vegOnly, setVegOnly] = useState<boolean>(false);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [notifyMeIds, setNotifyMeIds] = useState<string[]>([]);
  const recentInitializedRef = useRef(false);

  const productById = useMemo(
    () => new Map(products.map(p => [p.id, p])),
    [products],
  );
  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);

  const addRecentSearch = (term: string) => {
    const clean = term.trim();
    if (!clean) {
      return;
    }
    setRecentSearches(prev =>
      [clean, ...prev.filter(t => t.toLowerCase() !== clean.toLowerCase())].slice(
        0,
        6,
      ),
    );
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    showToast('Recent searches cleared');
  };

  const recordProductView = (productId: string) => {
    setRecentlyViewedIds(prev =>
      [productId, ...prev.filter(id => id !== productId)].slice(0, 6),
    );
  };

  const toggleFavorite = useCallback(
    (productId: string) => {
      const already = favoriteSet.has(productId);
      setFavoriteIds(prev =>
        already ? prev.filter(id => id !== productId) : [productId, ...prev],
      );
      showToast(already ? 'Removed from Saved Items' : 'Saved to Favourites');
    },
    [favoriteSet, showToast],
  );

  const isFavorite = useCallback(
    (productId: string) => favoriteSet.has(productId),
    [favoriteSet],
  );

  const toggleNotifyMe = (productId: string) => {
    const active = notifyMeIds.includes(productId);
    setNotifyMeIds(prev =>
      active ? prev.filter(id => id !== productId) : [...prev, productId],
    );
    showToast(
      active
        ? 'Stock alert removed'
        : 'We will notify you as soon as this item is back!',
    );
  };

  const deductStock = (items: { productId: string; quantity: number }[]) => {
    setProducts(prev =>
      container.cartUseCases.deductStockForOrder(prev, items),
    );
  };

  const restoreStock = (items: { productId: string; quantity: number }[]) => {
    setProducts(prev =>
      container.cartUseCases.restoreStockFromOrder(prev, items),
    );
  };

  const replaceCatalogFromApi = useCallback(
    (next: {
      categories?: Category[];
      banners?: PromoBanner[];
      bundles?: ComboBundle[];
      coupons?: Coupon[];
      products?: Product[];
      darkStores?: DarkStore[];
      collections?: StoreCollection[];
      storefrontConfig?: StorefrontConfig;
    }) => {
      if (next.categories) {
        setCategories(next.categories);
      }
      if (next.banners) {
        setBanners(next.banners);
      }
      if (next.bundles) {
        setBundles(next.bundles);
      }
      if (next.coupons) {
        setCoupons(next.coupons);
      }
      if (next.products) {
        setProducts(next.products);
      }
      if (next.darkStores) {
        setDarkStores(next.darkStores);
      }
      if (next.collections) {
        setCollections(next.collections);
      }
      if (next.storefrontConfig) {
        setStorefrontConfig(next.storefrontConfig);
        if (
          !recentInitializedRef.current &&
          next.storefrontConfig.trendingSearches.length > 0
        ) {
          recentInitializedRef.current = true;
          setRecentSearches(next.storefrontConfig.trendingSearches.slice(0, 4));
        }
      }
    },
    [],
  );

  const resetCatalogState = useCallback(() => {
    setCategories([]);
    setBanners([]);
    setBundles([]);
    setCoupons([]);
    setProducts([]);
    setDarkStores([]);
    setCollections([]);
    setStorefrontConfig(EMPTY_STOREFRONT_CONFIG);
    setSearchQuery('');
    setRecentSearches([]);
    recentInitializedRef.current = false;
    setRecentlyViewedIds([]);
    setVegOnly(false);
    setFavoriteIds([]);
    setNotifyMeIds([]);
  }, []);

  return {
    categories,
    banners,
    bundles,
    coupons,
    products,
    darkStores,
    collections,
    storefrontConfig,
    productById,
    searchQuery,
    setSearchQuery,
    recentSearches,
    addRecentSearch,
    clearRecentSearches,
    recentlyViewedIds,
    recordProductView,
    vegOnly,
    setVegOnly,
    favoriteIds,
    toggleFavorite,
    isFavorite,
    notifyMeIds,
    toggleNotifyMe,
    deductStock,
    restoreStock,
    replaceCatalogFromApi,
    resetCatalogState,
  };
}
