import { Product, SortOption } from '../entities/commerce';
import { CatalogRepository } from '../repositories/CatalogRepository';

export class CatalogUseCases {
  constructor(private readonly catalogRepo: CatalogRepository) {}

  getHomeFeed() {
    return this.catalogRepo.getHomeFeed();
  }

  getCoupons() {
    return this.catalogRepo.getCoupons();
  }

  searchProducts(query: string, categoryId?: string, products: Product[] = []) {
    return this.catalogRepo.searchProducts(query, categoryId, products);
  }

  sortProducts<T extends Product[]>(products: T, sortBy: SortOption) {
    return this.catalogRepo.sortProducts(products, sortBy);
  }
}
