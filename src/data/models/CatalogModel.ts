import {
  Category,
  ComboBundle,
  Coupon,
  Product,
  PromoBanner,
  StoreCollection,
} from '../../domain/entities/commerce';

/**
 * Data Transfer Object (Model) for remote API payloads,
 * decoupled from pure Domain entities via explicit mappers.
 */
export interface ProductModel extends Product {
  fetchedAt?: string;
}

export interface CategoryModel extends Category {}

export interface CouponModel extends Coupon {}

export interface PromoBannerModel extends PromoBanner {}

export interface StoreCollectionModel extends StoreCollection {}

export interface ComboBundleModel extends ComboBundle {}

export const CatalogMapper = {
  toProductEntity(model: ProductModel): Product {
    return {
      id: model.id,
      categoryId: model.categoryId,
      subCategory: model.subCategory,
      name: model.name,
      brand: model.brand,
      emoji: model.emoji,
      imageUrl: model.imageUrl,
      badgeText: model.badgeText,
      deliveryMins: model.deliveryMins,
      isVeg: model.isVeg,
      rating: model.rating,
      ratingCount: model.ratingCount,
      description: model.description,
      highlights: [...model.highlights],
      shelfLife: model.shelfLife,
      variants: model.variants.map(v => ({ ...v })),
      tags: [...model.tags],
      stockLeft: model.stockLeft,
    };
  },

  toCategoryEntity(model: CategoryModel): Category {
    return {
      ...model,
      subCategories: [...model.subCategories],
    };
  },

  toCouponEntity(model: CouponModel): Coupon {
    return { ...model };
  },
};
