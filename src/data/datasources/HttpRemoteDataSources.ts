import {
  mapBackendAddressToMobile,
  mapBackendBannerToMobile,
  mapBackendCategoryToMobile,
  mapBackendCollectionToMobile,
  mapBackendComboToMobile,
  mapBackendCouponToMobile,
  mapBackendDarkStoreToMobile,
  mapBackendOrderToMobile,
  mapBackendProductToMobile,
  mapBackendShoppingListToMobile,
  mapBackendStorefrontConfigToMobile,
  mapBackendSubscriptionToMobile,
  mapBackendTicketToMobile,
  mapBackendWalletTxToMobile,
} from '../mappers/backendMappers';
import {
  AddressModel,
  CouponModel,
  DeliverySlotModel,
  DeliverySubscriptionModel,
  OrderModel,
  PaymentOptionModel,
  ShoppingListModel,
  UserProfileModel,
  WalletTransactionModel,
} from '../models';
import { SupportTicket } from '../../domain/entities/commerce';
import {
  AccountRemoteDataSource,
  AuthRemoteDataSource,
  CatalogRemoteDataSource,
  OrderRemoteDataSource,
  RemoteHomeFeedPayload,
} from './RemoteDataSources';
import { HttpQuickDropApi, quickDropApi } from './HttpQuickDropApi';

/**
 * HTTP-backed CatalogRemoteDataSource reading directly from PostgreSQL APIs.
 */
export class HttpCatalogRemoteDataSource implements CatalogRemoteDataSource {
  constructor(private readonly api: HttpQuickDropApi = quickDropApi) {}

  async fetchHomeFeed(): Promise<RemoteHomeFeedPayload> {
    const remote = await this.api.getHomeCatalog();
    return {
      categories: remote.categories.map(mapBackendCategoryToMobile),
      banners: remote.banners.map(mapBackendBannerToMobile),
      stores: (remote.collections ?? []).map(mapBackendCollectionToMobile),
      products: remote.products.map(mapBackendProductToMobile),
      darkStores: (remote.darkStores ?? []).map(mapBackendDarkStoreToMobile),
      bundles: (remote.combos ?? []).map(mapBackendComboToMobile),
      coupons: (remote.coupons ?? []).map(mapBackendCouponToMobile),
      storefrontConfig: mapBackendStorefrontConfigToMobile(
        remote.storefrontConfig,
      ),
    };
  }

  async fetchCoupons(): Promise<CouponModel[]> {
    const remote = await this.api.getCoupons();
    return remote.map(mapBackendCouponToMobile);
  }
}

/**
 * HTTP-backed OrderRemoteDataSource querying `/api/v1/orders` and storefront config.
 */
export class HttpOrderRemoteDataSource implements OrderRemoteDataSource {
  constructor(private readonly api: HttpQuickDropApi = quickDropApi) {}

  async fetchOrders(filters?: {
    phone?: string;
    userId?: string;
  }): Promise<OrderModel[]> {
    const remote = await this.api.listUserOrders(filters);
    return remote.map(o => mapBackendOrderToMobile(o));
  }

  async fetchPaymentOptions(): Promise<PaymentOptionModel[]> {
    const cfg = await this.api.getStorefrontConfig();
    return mapBackendStorefrontConfigToMobile(cfg).paymentOptions;
  }

  async fetchDeliverySlots(): Promise<DeliverySlotModel[]> {
    const cfg = await this.api.getStorefrontConfig();
    return mapBackendStorefrontConfigToMobile(cfg).deliverySlots;
  }
}

/**
 * HTTP-backed AuthRemoteDataSource loading profile directly from PostgreSQL.
 */
export class HttpAuthRemoteDataSource implements AuthRemoteDataSource {
  constructor(private readonly api: HttpQuickDropApi = quickDropApi) {}

  async fetchCurrentSession(
    userId = 'usr-rohan',
  ): Promise<UserProfileModel> {
    const remote = await this.api.getAuthProfile(userId);
    return {
      fullName: remote.fullName,
      phone: remote.phone,
      email: remote.email,
      walletBalance: Number(remote.walletBalance ?? 0),
      loyaltyCoins: Number(remote.loyaltyCoins ?? 0),
      isPassMember: Boolean(remote.isPassMember),
      isLoggedIn: true,
      preferredHub: remote.preferredHub ?? undefined,
      authProvider: 'mobile',
    };
  }
}

/**
 * HTTP-backed AccountRemoteDataSource loading addresses, wallet, lists, subscriptions & tickets from PostgreSQL.
 */
export class HttpAccountRemoteDataSource implements AccountRemoteDataSource {
  constructor(private readonly api: HttpQuickDropApi = quickDropApi) {}

  async fetchAddresses(userId: string): Promise<AddressModel[]> {
    const remote = await this.api.listAddresses(userId);
    return remote.map(mapBackendAddressToMobile);
  }

  async fetchWalletTransactions(
    userId: string,
  ): Promise<WalletTransactionModel[]> {
    const remote = await this.api.listWalletTransactions(userId);
    return remote.map(mapBackendWalletTxToMobile);
  }

  async fetchShoppingLists(userId: string): Promise<ShoppingListModel[]> {
    const remote = await this.api.listShoppingLists(userId);
    return remote.map(mapBackendShoppingListToMobile);
  }

  async fetchSubscriptions(
    userId: string,
  ): Promise<DeliverySubscriptionModel[]> {
    const remote = await this.api.listSubscriptions(userId);
    return remote.map(mapBackendSubscriptionToMobile);
  }

  async fetchSupportTickets(): Promise<SupportTicket[]> {
    const remote = await this.api.listSupportTickets();
    return remote.map(mapBackendTicketToMobile);
  }
}
