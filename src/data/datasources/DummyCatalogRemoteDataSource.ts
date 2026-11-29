import {
  CATEGORIES,
  COMBO_BUNDLES,
  COUPONS,
  PRODUCTS,
  PROMO_BANNERS,
  STORE_COLLECTIONS,
} from '../mockCatalog';
import {
  CategoryModel,
  ComboBundleModel,
  CouponModel,
  ProductModel,
  PromoBannerModel,
  StoreCollectionModel,
} from '../models';
import { CatalogRemoteDataSource } from './RemoteDataSources';

/**
 * Dummy implementation of CatalogRemoteDataSource backed by static mock data.
 * Swap with HttpCatalogRemoteDataSource when live backend endpoints are available.
 */
export class DummyCatalogRemoteDataSource implements CatalogRemoteDataSource {
  async fetchHomeFeed() {
    return {
      categories: this.getSeedCategories(),
      banners: this.getSeedBanners(),
      stores: this.getSeedStores(),
      products: this.getSeedProducts(),
    };
  }

  getSeedCategories(): CategoryModel[] {
    return CATEGORIES;
  }

  getSeedProducts(): ProductModel[] {
    return PRODUCTS;
  }

  getSeedBundles(): ComboBundleModel[] {
    return COMBO_BUNDLES;
  }

  getSeedCoupons(): CouponModel[] {
    return COUPONS;
  }

  getSeedBanners(): PromoBannerModel[] {
    return PROMO_BANNERS;
  }

  getSeedStores(): StoreCollectionModel[] {
    return STORE_COLLECTIONS;
  }
}
