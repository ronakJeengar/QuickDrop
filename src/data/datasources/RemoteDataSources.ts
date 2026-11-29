import {
  AddressModel,
  CategoryModel,
  ComboBundleModel,
  CouponModel,
  DailyRewardModel,
  DeliverySlotModel,
  DeliverySubscriptionModel,
  OrderModel,
  PaymentOptionModel,
  ProductModel,
  PromoBannerModel,
  ShoppingListModel,
  StoreCollectionModel,
  UserProfileModel,
  WalletTransactionModel,
} from '../models';

export interface CatalogRemoteDataSource {
  fetchHomeFeed(): Promise<{
    categories: CategoryModel[];
    banners: PromoBannerModel[];
    stores: StoreCollectionModel[];
    products: ProductModel[];
  }>;
  getSeedCategories(): CategoryModel[];
  getSeedProducts(): ProductModel[];
  getSeedBundles(): ComboBundleModel[];
  getSeedCoupons(): CouponModel[];
  getSeedBanners(): PromoBannerModel[];
  getSeedStores(): StoreCollectionModel[];
}

export interface OrderRemoteDataSource {
  fetchOrders(): Promise<OrderModel[]>;
  fetchPaymentOptions(): Promise<PaymentOptionModel[]>;
  getSeedOrders(): OrderModel[];
  getSeedDeliverySlots(): DeliverySlotModel[];
}

export interface AuthRemoteDataSource {
  fetchCurrentSession(): Promise<UserProfileModel>;
  getSeedUser(): UserProfileModel;
}

export interface AccountRemoteDataSource {
  fetchAddresses(): Promise<AddressModel[]>;
  getSeedAddresses(): AddressModel[];
  getSeedWalletTransactions(): WalletTransactionModel[];
  getSeedShoppingLists(): ShoppingListModel[];
  getSeedSubscriptions(): DeliverySubscriptionModel[];
  getSeedDailyRewards(): DailyRewardModel[];
}
