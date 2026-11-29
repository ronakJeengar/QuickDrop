import { SortOption } from '../entities/commerce';
import { CatalogRepository } from '../repositories/CatalogRepository';

export class CatalogUseCases {
  constructor(private readonly catalogRepo: CatalogRepository) {}

  getInitialCatalog() {
    return {
      categories: this.catalogRepo.getCategories(),
      products: this.catalogRepo.getProducts(),
      bundles: this.catalogRepo.getBundles(),
      coupons: this.catalogRepo.getCoupons(),
      banners: this.catalogRepo.getBanners(),
    };
  }

  getHomeFeed() {
    return this.catalogRepo.getHomeFeed();
  }

  searchProducts(query: string, categoryId?: string) {
    return this.catalogRepo.searchProducts(query, categoryId);
  }

  sortProducts<T extends ReturnType<CatalogRepository['getProducts']>>(
    products: T,
    sortBy: SortOption,
  ) {
    return this.catalogRepo.sortProducts(products, sortBy);
  }
}
