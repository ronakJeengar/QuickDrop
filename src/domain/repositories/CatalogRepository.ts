import { AsyncResult } from '../../core/types/Result';
import {
  Category,
  ComboBundle,
  Coupon,
  DarkStore,
  Product,
  PromoBanner,
  SortOption,
  StoreCollection,
  StorefrontConfig,
} from '../entities/commerce';

export interface HomeFeedData {
  categories: Category[];
  banners: PromoBanner[];
  stores: StoreCollection[];
  products: Product[];
  darkStores: DarkStore[];
  bundles: ComboBundle[];
  coupons: Coupon[];
  storefrontConfig: StorefrontConfig;
}

export interface CatalogRepository {
  getHomeFeed(): AsyncResult<HomeFeedData>;
  getCoupons(): AsyncResult<Coupon[]>;
  searchProducts(query: string, categoryId?: string, products?: Product[]): Product[];
  sortProducts(list: Product[], sortBy: SortOption): Product[];
}
