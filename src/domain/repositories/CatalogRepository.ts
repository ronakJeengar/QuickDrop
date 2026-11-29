import { AsyncResult } from '../../core/types/Result';
import {
  Category,
  ComboBundle,
  Coupon,
  Product,
  PromoBanner,
  SortOption,
  StoreCollection,
} from '../entities/commerce';

export interface HomeFeedData {
  categories: Category[];
  banners: PromoBanner[];
  stores: StoreCollection[];
  products: Product[];
}

export interface CatalogRepository {
  getHomeFeed(): AsyncResult<HomeFeedData>;
  getCategories(): Category[];
  getProducts(): Product[];
  getBundles(): ComboBundle[];
  getCoupons(): Coupon[];
  getBanners(): PromoBanner[];
  searchProducts(query: string, categoryId?: string, products?: Product[]): Product[];
  sortProducts(list: Product[], sortBy: SortOption): Product[];
}
