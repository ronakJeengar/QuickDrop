import { useCallback, useMemo, useState } from 'react';
import { AppContainer } from '../../core/di/container';
import { Product } from '../../domain/entities/commerce';

export function useCatalogState(
  container: AppContainer,
  trendingSearches: string[],
  showToast: (msg: string) => void,
) {
  const initialCatalog = useMemo(
    () => container.catalogUseCases.getInitialCatalog(),
    [container],
  );

  const [products, setProducts] = useState<Product[]>(initialCatalog.products);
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

  return {
    categories: initialCatalog.categories,
    bundles: initialCatalog.bundles,
    coupons: initialCatalog.coupons,
    products,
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
  };
}
