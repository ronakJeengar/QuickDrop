import { NetworkError } from '../../core/errors/AppError';
import { AsyncResult, errResult, okResult } from '../../core/types/Result';
import { Coupon, Product, SortOption } from '../../domain/entities/commerce';
import {
  CatalogRepository,
  HomeFeedData,
} from '../../domain/repositories/CatalogRepository';
import { CatalogRemoteDataSource } from '../datasources/RemoteDataSources';
import { CatalogMapper } from '../models/CatalogModel';

export class CatalogRepositoryImpl implements CatalogRepository {
  constructor(private readonly remoteDataSource: CatalogRemoteDataSource) {}

  async getHomeFeed(): AsyncResult<HomeFeedData> {
    try {
      const raw = await this.remoteDataSource.fetchHomeFeed();
      return okResult(
        {
          categories: raw.categories.map(CatalogMapper.toCategoryEntity),
          banners: raw.banners,
          stores: raw.stores,
          products: raw.products.map(CatalogMapper.toProductEntity),
          darkStores: raw.darkStores,
          bundles: raw.bundles,
          coupons: raw.coupons.map(CatalogMapper.toCouponEntity),
          storefrontConfig: raw.storefrontConfig,
        },
        'backend_api',
      );
    } catch (err) {
      return errResult(
        new NetworkError(
          err instanceof Error ? err.message : 'Failed to load catalog feed',
        ),
        'backend_api',
      );
    }
  }

  async getCoupons(): AsyncResult<Coupon[]> {
    try {
      const raw = await this.remoteDataSource.fetchCoupons();
      return okResult(raw.map(CatalogMapper.toCouponEntity), 'backend_api');
    } catch (err) {
      return errResult(
        new NetworkError(
          err instanceof Error ? err.message : 'Failed to load coupons',
        ),
        'backend_api',
      );
    }
  }

  searchProducts(
    query: string,
    categoryId?: string,
    products: Product[] = [],
  ): Product[] {
    const q = query.trim().toLowerCase();
    return products.filter(product => {
      if (categoryId && product.categoryId !== categoryId) {
        return false;
      }
      if (!q) {
        return true;
      }
      return (
        product.name.toLowerCase().includes(q) ||
        product.brand.toLowerCase().includes(q) ||
        product.subCategory.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q)
      );
    });
  }

  sortProducts(list: Product[], sortBy: SortOption): Product[] {
    if (sortBy === 'relevance') {
      return list;
    }
    const copy = [...list];
    if (sortBy === 'price_asc') {
      return copy.sort((a, b) => a.variants[0].price - b.variants[0].price);
    }
    if (sortBy === 'price_desc') {
      return copy.sort((a, b) => b.variants[0].price - a.variants[0].price);
    }
    return copy.sort((a, b) => {
      const discA =
        a.variants[0].mrp > 0
          ? (a.variants[0].mrp - a.variants[0].price) / a.variants[0].mrp
          : 0;
      const discB =
        b.variants[0].mrp > 0
          ? (b.variants[0].mrp - b.variants[0].price) / b.variants[0].mrp
          : 0;
      return discB - discA;
    });
  }
}
