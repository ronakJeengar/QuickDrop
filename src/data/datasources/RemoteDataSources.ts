import {
  AddressModel,
  CategoryModel,
  ComboBundleModel,
  CouponModel,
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
import {
  DarkStore,
  StorefrontConfig,
  SupportTicket,
} from '../../domain/entities/commerce';

export interface RemoteHomeFeedPayload {
  categories: CategoryModel[];
  banners: PromoBannerModel[];
  stores: StoreCollectionModel[];
  products: ProductModel[];
  darkStores: DarkStore[];
  bundles: ComboBundleModel[];
  coupons: CouponModel[];
  storefrontConfig: StorefrontConfig;
}

export interface CatalogRemoteDataSource {
  fetchHomeFeed(): Promise<RemoteHomeFeedPayload>;
  fetchCoupons(): Promise<CouponModel[]>;
}

export interface OrderRemoteDataSource {
  fetchOrders(filters?: { phone?: string; userId?: string }): Promise<OrderModel[]>;
  fetchPaymentOptions(): Promise<PaymentOptionModel[]>;
  fetchDeliverySlots(): Promise<DeliverySlotModel[]>;
}

export interface AuthRemoteDataSource {
  fetchCurrentSession(userId?: string): Promise<UserProfileModel>;
}

export interface AccountRemoteDataSource {
  fetchAddresses(userId: string): Promise<AddressModel[]>;
  fetchWalletTransactions(userId: string): Promise<WalletTransactionModel[]>;
  fetchShoppingLists(userId: string): Promise<ShoppingListModel[]>;
  fetchSubscriptions(userId: string): Promise<DeliverySubscriptionModel[]>;
  fetchSupportTickets(): Promise<SupportTicket[]>;
}
