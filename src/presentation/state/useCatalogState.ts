import { useCallback, useMemo, useState } from 'react';
import { AppContainer } from '../../core/di/container';
import { STORE_COLLECTIONS } from '../../data/mockCatalog';
import {
  Category,
  Coupon,
  DarkStore,
  Product,
  PromoBanner,
  StoreCollection,
} from '../../domain/entities/commerce';

export function useCatalogState(
  container: AppContainer,
  trendingSearches: string[],
  showToast: (msg: string) => void,
) {
  const initialCatalog = useMemo(
    () => container.catalogUseCases.getInitialCatalog(),
    [container],
  );

  const [categories, setCategories] = useState<Category[]>(
    initialCatalog.categories,
  );
  const [banners, setBanners] = useState<PromoBanner[]>(initialCatalog.banners);
  const [coupons, setCoupons] = useState<Coupon[]>(initialCatalog.coupons);
  const [products, setProducts] = useState<Product[]>(initialCatalog.products);
  const [darkStores, setDarkStores] = useState<DarkStore[]>([]);
  const [collections, setCollections] =
    useState<StoreCollection[]>(STORE_COLLECTIONS);
  const [searchQuery, setSearchQuery] = useState('');
  const [recentSearches, setRecentSearches] = useState<string[]>(
    trendingSearches.slice(0, 4),
  );
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>([
    'prod-avocado',
    'prod-cold-coffee',
  ]);
  const [vegOnly, setVegOnly] = useState<boolean>(false);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([
    'prod-amul-milk',
    'prod-avocado',
  ]);
  const [notifyMeIds, setNotifyMeIds] = useState<string[]>([]);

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
      coupons?: Coupon[];
      products?: Product[];
      darkStores?: DarkStore[];
      collections?: StoreCollection[];
    }) => {
      if (next.categories && next.categories.length > 0) {
        setCategories(next.categories);
      }
      if (next.banners && next.banners.length > 0) {
        setBanners(next.banners);
      }
      if (next.coupons && next.coupons.length > 0) {
        setCoupons(next.coupons);
      }
      if (next.products && next.products.length > 0) {
        setProducts(next.products);
      }
      if (next.darkStores && next.darkStores.length > 0) {
        setDarkStores(next.darkStores);
      }
      if (next.collections && next.collections.length > 0) {
        setCollections(next.collections);
      }
    },
    [],
  );

  return {
    categories,
    banners,
    bundles: initialCatalog.bundles,
    coupons,
    products,
    darkStores,
    collections,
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
  };
}
