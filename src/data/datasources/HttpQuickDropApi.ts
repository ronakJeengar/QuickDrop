import { httpRequest } from './httpClient';
import {
  BackendAddressDto,
  BackendBannerDto,
  BackendCategoryDto,
  BackendCollectionDto,
  BackendComboDto,
  BackendCouponDto,
  BackendDarkStoreDto,
  BackendOrderDto,
  BackendProductDto,
  BackendShoppingListDto,
  BackendStorefrontConfigDto,
  BackendSubscriptionDto,
  BackendTicketDto,
  BackendWalletTxDto,
} from '../mappers/backendMappers';
import {
  CartItem,
  DailyReward,
  PaymentMethodId,
} from '../../domain/entities/commerce';

export interface CustomerProfileDto {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  walletBalance: number;
  loyaltyCoins: number;
  isPassMember: boolean;
  preferredHub?: string | null;
}

export interface PlaceOrderApiPayload {
  userId?: string;
  customerName: string;
  customerPhone: string;
  hubName: string;
  addressSummary: string;
  paymentMethod: PaymentMethodId;
  couponCode?: string | null;
  tip?: number;
  deliveryNote?: string;
  deliverySlot?: string;
  noCarryBag?: boolean;
  redeemCoins?: boolean;
  isGiftOrder?: boolean;
  giftMessage?: string;
  items: { productId: string; variantId: string; quantity: number }[];
}

export interface VerifyOtpPayload {
  phone: string;
  otp?: string;
  fullName?: string;
  email?: string;
  preferredHub?: string;
  authProvider?: string;
}

/**
 * Consumer Storefront REST API client (/api/health and /api/v1/*).
 * Admin CMS & Order CRM operations live strictly in the Web Dashboard (/admin).
 */
export class HttpQuickDropApi {
  async checkHealth(): Promise<{ status: string; database: string; timestamp: string }> {
    return httpRequest('/api/health');
  }

  async getHomeCatalog(): Promise<{
    categories: BackendCategoryDto[];
    banners: BackendBannerDto[];
    products: BackendProductDto[];
    darkStores?: BackendDarkStoreDto[];
    collections?: BackendCollectionDto[];
    combos?: BackendComboDto[];
    coupons?: BackendCouponDto[];
    storefrontConfig?: BackendStorefrontConfigDto;
  }> {
    const res = await httpRequest<{
      data: {
        categories: BackendCategoryDto[];
        banners: BackendBannerDto[];
        products: BackendProductDto[];
        darkStores?: BackendDarkStoreDto[];
        collections?: BackendCollectionDto[];
        combos?: BackendComboDto[];
        coupons?: BackendCouponDto[];
        storefrontConfig?: BackendStorefrontConfigDto;
      };
    }>('/api/v1/catalog/home');
    return res.data;
  }

  async getStorefrontConfig(): Promise<BackendStorefrontConfigDto> {
    const res = await httpRequest<{ data: BackendStorefrontConfigDto }>(
      '/api/v1/storefront/config',
    );
    return res.data;
  }

  async listDarkStores(): Promise<BackendDarkStoreDto[]> {
    const res = await httpRequest<{ data: BackendDarkStoreDto[] }>(
      '/api/v1/stores',
    );
    return res.data;
  }

  async searchCatalog(
    query: string,
    categoryId?: string,
  ): Promise<BackendProductDto[]> {
    const params = new URLSearchParams();
    if (query.trim()) {
      params.set('q', query.trim());
    }
    if (categoryId) {
      params.set('categoryId', categoryId);
    }
    const qs = params.toString();
    const res = await httpRequest<{ data: BackendProductDto[] }>(
      `/api/v1/catalog/search${qs ? `?${qs}` : ''}`,
    );
    return res.data;
  }

  async getCoupons(): Promise<BackendCouponDto[]> {
    const res = await httpRequest<{ data: BackendCouponDto[] }>(
      '/api/v1/coupons',
    );
    return res.data;
  }

  async validateCoupon(
    code: string,
    itemTotal: number,
  ): Promise<{ valid: boolean; coupon?: BackendCouponDto; message: string }> {
    return httpRequest('/api/v1/coupons/validate', {
      method: 'POST',
      body: { code, itemTotal },
    });
  }

  async getAuthProfile(userId: string): Promise<CustomerProfileDto> {
    const res = await httpRequest<{ data: CustomerProfileDto }>(
      `/api/v1/auth/profile/${encodeURIComponent(userId)}`,
    );
    return res.data;
  }

  async verifyOtpLogin(
    payload: VerifyOtpPayload,
  ): Promise<{ user: CustomerProfileDto; verified: boolean; token?: string }> {
    const res = await httpRequest<{
      data: { user: CustomerProfileDto; verified: boolean; token?: string };
    }>('/api/v1/auth/otp/verify', {
      method: 'POST',
      body: payload,
    });
    return res.data;
  }

  async updateAuthProfile(
    userId: string,
    patch: {
      fullName?: string;
      email?: string;
      preferredHub?: string;
      isPassMember?: boolean;
      walletDelta?: number;
      loyaltyDelta?: number;
    },
  ): Promise<CustomerProfileDto> {
    const res = await httpRequest<{ data: CustomerProfileDto }>(
      `/api/v1/auth/profile/${encodeURIComponent(userId)}`,
      {
        method: 'PATCH',
        body: patch,
      },
    );
    return res.data;
  }

  async verifyPayment(payload: {
    paymentMethod: PaymentMethodId;
    amount: number;
    orderRef?: string;
    transactionId?: string;
  }): Promise<{
    verified: boolean;
    transactionId: string;
    signature: string;
  }> {
    const res = await httpRequest<{
      data: { verified: boolean; transactionId: string; signature: string };
    }>('/api/v1/payments/verify', {
      method: 'POST',
      body: payload,
    });
    return res.data;
  }

  async listAddresses(userId: string): Promise<BackendAddressDto[]> {
    const res = await httpRequest<{ data: BackendAddressDto[] }>(
      `/api/v1/account/addresses?userId=${encodeURIComponent(userId)}`,
    );
    return res.data;
  }

  async saveAddress(payload: BackendAddressDto): Promise<BackendAddressDto> {
    const res = await httpRequest<{ data: BackendAddressDto }>(
      '/api/v1/account/addresses',
      { method: 'POST', body: payload },
    );
    return res.data;
  }

  async deleteAddress(userId: string, addressId: string): Promise<void> {
    await httpRequest<void>(
      `/api/v1/account/addresses/${encodeURIComponent(addressId)}?userId=${encodeURIComponent(userId)}`,
      { method: 'DELETE' },
    );
  }

  async listWalletTransactions(
    userId: string,
  ): Promise<BackendWalletTxDto[]> {
    const res = await httpRequest<{ data: BackendWalletTxDto[] }>(
      `/api/v1/account/wallet/transactions?userId=${encodeURIComponent(userId)}`,
    );
    return res.data;
  }

  async topUpWallet(payload: {
    userId: string;
    amount: number;
    title?: string;
    subtitle?: string;
  }): Promise<{ walletBalance: number; transaction: BackendWalletTxDto }> {
    const res = await httpRequest<{
      data: { walletBalance: number; transaction: BackendWalletTxDto };
    }>('/api/v1/account/wallet/topup', {
      method: 'POST',
      body: payload,
    });
    return res.data;
  }

  async getUserCart(userId: string): Promise<CartItem[]> {
    const res = await httpRequest<{ data: CartItem[] }>(
      `/api/v1/account/cart?userId=${encodeURIComponent(userId)}`,
    );
    return res.data;
  }

  async replaceUserCart(userId: string, items: CartItem[]): Promise<CartItem[]> {
    const res = await httpRequest<{ data: CartItem[] }>('/api/v1/account/cart', {
      method: 'PUT',
      body: { userId, items },
    });
    return res.data;
  }

  async listShoppingLists(userId: string): Promise<BackendShoppingListDto[]> {
    const res = await httpRequest<{ data: BackendShoppingListDto[] }>(
      `/api/v1/account/lists?userId=${encodeURIComponent(userId)}`,
    );
    return res.data;
  }

  async saveShoppingList(
    payload: BackendShoppingListDto,
  ): Promise<BackendShoppingListDto> {
    const res = await httpRequest<{ data: BackendShoppingListDto }>(
      '/api/v1/account/lists',
      { method: 'POST', body: payload },
    );
    return res.data;
  }

  async listSubscriptions(userId: string): Promise<BackendSubscriptionDto[]> {
    const res = await httpRequest<{ data: BackendSubscriptionDto[] }>(
      `/api/v1/account/subscriptions?userId=${encodeURIComponent(userId)}`,
    );
    return res.data;
  }

  async saveSubscription(
    payload: BackendSubscriptionDto,
  ): Promise<BackendSubscriptionDto> {
    const res = await httpRequest<{ data: BackendSubscriptionDto }>(
      '/api/v1/account/subscriptions',
      { method: 'POST', body: payload },
    );
    return res.data;
  }

  async deleteSubscription(userId: string, subId: string): Promise<void> {
    await httpRequest<void>(
      `/api/v1/account/subscriptions/${encodeURIComponent(subId)}?userId=${encodeURIComponent(userId)}`,
      { method: 'DELETE' },
    );
  }

  async listUserOrders(filters?: {
    phone?: string;
    userId?: string;
  }): Promise<BackendOrderDto[]> {
    const params = new URLSearchParams();
    if (filters?.phone) {
      params.set('phone', filters.phone);
    }
    if (filters?.userId) {
      params.set('userId', filters.userId);
    }
    const qs = params.toString();
    const res = await httpRequest<{ data: BackendOrderDto[] }>(
      `/api/v1/orders${qs ? `?${qs}` : ''}`,
    );
    return res.data;
  }

  async placeOrder(payload: PlaceOrderApiPayload): Promise<BackendOrderDto> {
    const res = await httpRequest<{ data: BackendOrderDto }>('/api/v1/orders', {
      method: 'POST',
      body: payload,
    });
    return res.data;
  }

  async getOrderDetail(orderId: string): Promise<BackendOrderDto> {
    const res = await httpRequest<{ data: BackendOrderDto }>(
      `/api/v1/orders/${encodeURIComponent(orderId)}`,
    );
    return res.data;
  }

  async cancelOrder(
    orderId: string,
    reason: string,
  ): Promise<BackendOrderDto> {
    const res = await httpRequest<{ data: BackendOrderDto }>(
      `/api/v1/orders/${encodeURIComponent(orderId)}/cancel`,
      {
        method: 'POST',
        body: { reason },
      },
    );
    return res.data;
  }

  async rateOrder(orderId: string, rating: number): Promise<BackendOrderDto> {
    const res = await httpRequest<{ data: BackendOrderDto }>(
      `/api/v1/orders/${encodeURIComponent(orderId)}/rate`,
      {
        method: 'POST',
        body: { rating },
      },
    );
    return res.data;
  }

  async postOrderMessage(
    orderId: string,
    sender: 'user' | 'rider',
    text: string,
  ): Promise<BackendOrderDto> {
    const res = await httpRequest<{ data: BackendOrderDto }>(
      `/api/v1/orders/${encodeURIComponent(orderId)}/messages`,
      {
        method: 'POST',
        body: { sender, text },
      },
    );
    return res.data;
  }

  async claimDailyReward(
    userId: string,
    rewardId: string,
  ): Promise<{
    walletBalance: number;
    loyaltyCoins: number;
    transaction?: BackendWalletTxDto;
    reward: DailyReward;
  }> {
    const res = await httpRequest<{
      data: {
        walletBalance: number;
        loyaltyCoins: number;
        transaction?: BackendWalletTxDto;
        reward: DailyReward;
      };
    }>('/api/v1/account/rewards/claim', {
      method: 'POST',
      body: { userId, rewardId },
    });
    return res.data;
  }

  async listSupportTickets(): Promise<BackendTicketDto[]> {
    const res = await httpRequest<{ data: BackendTicketDto[] }>(
      '/api/v1/support/tickets',
    );
    return res.data;
  }

  async createSupportTicket(payload: {
    orderNumber: string;
    customerName?: string;
    issueType: string;
    message: string;
  }): Promise<BackendTicketDto> {
    const res = await httpRequest<{ data: BackendTicketDto }>(
      '/api/v1/support/tickets',
      {
        method: 'POST',
        body: payload,
      },
    );
    return res.data;
  }
}

export const quickDropApi = new HttpQuickDropApi();
