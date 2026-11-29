import {
  mapBackendBannerToMobile,
  mapBackendCategoryToMobile,
  mapBackendOrderToMobile,
  mapBackendProductToMobile,
} from '../mappers/backendMappers';
import {
  CategoryModel,
  OrderModel,
  PaymentOptionModel,
  ProductModel,
  PromoBannerModel,
  StoreCollectionModel,
} from '../models';
import { DummyAccountRemoteDataSource } from './DummyAccountRemoteDataSource';
import { DummyAuthRemoteDataSource } from './DummyAuthRemoteDataSource';
import { DummyCatalogRemoteDataSource } from './DummyCatalogRemoteDataSource';
import { DummyOrderRemoteDataSource } from './DummyOrderRemoteDataSource';
import { HttpQuickDropApi, quickDropApi } from './HttpQuickDropApi';

/**
 * HTTP-backed CatalogRemoteDataSource with graceful fallback to offline seed data.
 */
export class HttpCatalogRemoteDataSource extends DummyCatalogRemoteDataSource {
  constructor(private readonly api: HttpQuickDropApi = quickDropApi) {
    super();
  }

  override async fetchHomeFeed(): Promise<{
    categories: CategoryModel[];
    banners: PromoBannerModel[];
    stores: StoreCollectionModel[];
    products: ProductModel[];
  }> {
    try {
      const remote = await this.api.getHomeCatalog();
      return {
        categories:
          remote.categories.length > 0
            ? remote.categories.map(mapBackendCategoryToMobile)
            : this.getSeedCategories(),
        banners:
          remote.banners.length > 0
            ? remote.banners.map(mapBackendBannerToMobile)
            : this.getSeedBanners(),
        stores: this.getSeedStores(),
        products:
          remote.products.length > 0
            ? remote.products.map(mapBackendProductToMobile)
            : this.getSeedProducts(),
      };
    } catch {
      return super.fetchHomeFeed();
    }
  }
}

/**
 * HTTP-backed OrderRemoteDataSource querying `/api/v1/orders` with offline fallback.
 */
export class HttpOrderRemoteDataSource extends DummyOrderRemoteDataSource {
  constructor(private readonly api: HttpQuickDropApi = quickDropApi) {
    super();
  }

  override async fetchOrders(): Promise<OrderModel[]> {
    try {
      const remote = await this.api.listUserOrders();
      return remote.map(o => mapBackendOrderToMobile(o));
    } catch {
      return super.fetchOrders();
    }
  }

  override async fetchPaymentOptions(): Promise<PaymentOptionModel[]> {
    return super.fetchPaymentOptions();
  }
}

export class HttpAuthRemoteDataSource extends DummyAuthRemoteDataSource {}

export class HttpAccountRemoteDataSource extends DummyAccountRemoteDataSource {}
