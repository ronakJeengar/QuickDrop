import { httpRequest } from './httpClient';
import {
  BackendBannerDto,
  BackendCategoryDto,
  BackendCouponDto,
  BackendOrderDto,
  BackendProductDto,
  BackendTicketDto,
} from '../mappers/backendMappers';
import { OrderStage, PaymentMethodId } from '../../domain/entities/commerce';

export interface CrmDashboardDto {
  totalRevenue: number;
  totalOrders: number;
  liveOrders: number;
  deliveredOrders: number;
  cancelledOrders: number;
  openTickets: number;
  lowStockProducts: number;
  publishedProducts: number;
}

export interface CrmCustomerDto {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  walletBalance: number;
  loyaltyCoins: number;
  isPassMember: boolean;
  preferredHub?: string | null;
  orderCount: number;
  totalSpent: number;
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

export interface SaveProductPayload {
  id: string;
  categoryId: string;
  subCategory: string;
  name: string;
  brand: string;
  emoji: string;
  badgeText?: string | null;
  deliveryMins?: number;
  isVeg?: boolean;
  description?: string;
  highlights?: string[];
  shelfLife?: string;
  tags?: string[];
  stockLeft?: number | null;
  isPublished?: boolean;
  variants: { id: string; label: string; price: number; mrp: number }[];
}

export interface SaveCategoryPayload {
  id: string;
  name: string;
  shortName: string;
  emoji?: string;
  tintBg?: string;
  tagline?: string;
  subCategories?: string[];
  sortOrder?: number;
  isActive?: boolean;
}

export interface SaveBannerPayload {
  id: string;
  eyebrow: string;
  title: string;
  subtitle?: string;
  ctaText?: string;
  categoryId: string;
  accentBg?: string;
  emoji?: string;
  isActive?: boolean;
  sortOrder?: number;
}

export interface SaveCouponPayload {
  code: string;
  title: string;
  description?: string;
  minOrder?: number;
  discountType: 'flat' | 'percent';
  discountValue: number;
  maxDiscount?: number | null;
  isActive?: boolean;
}

/**
 * Unified REST API client covering Storefront (/api/v1), CMS (/api/cms), and CRM (/api/crm).
 */
export class HttpQuickDropApi {
  // ---------------- Health & Storefront (/api/v1) ----------------

  async checkHealth(): Promise<{ status: string; database: string; timestamp: string }> {
    return httpRequest('/api/health');
  }

  async getHomeCatalog(): Promise<{
    categories: BackendCategoryDto[];
    banners: BackendBannerDto[];
    products: BackendProductDto[];
  }> {
    const res = await httpRequest<{
      data: {
        categories: BackendCategoryDto[];
        banners: BackendBannerDto[];
        products: BackendProductDto[];
      };
    }>('/api/v1/catalog/home');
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

  async verifyOtpLogin(
    payload: VerifyOtpPayload,
  ): Promise<{ user: CrmCustomerDto; verified: boolean }> {
    const res = await httpRequest<{
      data: { user: CrmCustomerDto; verified: boolean };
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
  ): Promise<CrmCustomerDto> {
    const res = await httpRequest<{ data: CrmCustomerDto }>(
      `/api/v1/auth/profile/${encodeURIComponent(userId)}`,
      {
        method: 'PATCH',
        body: patch,
      },
    );
    return res.data;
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

  // ---------------- CMS (/api/cms) ----------------

  async cmsListCategories(): Promise<BackendCategoryDto[]> {
    const res = await httpRequest<{ data: BackendCategoryDto[] }>(
      '/api/cms/categories',
    );
    return res.data;
  }

  async cmsSaveCategory(
    payload: SaveCategoryPayload,
  ): Promise<BackendCategoryDto> {
    const res = await httpRequest<{ data: BackendCategoryDto }>(
      '/api/cms/categories',
      { method: 'POST', body: payload },
    );
    return res.data;
  }

  async cmsListProducts(filters?: {
    categoryId?: string;
    query?: string;
  }): Promise<BackendProductDto[]> {
    const params = new URLSearchParams();
    if (filters?.categoryId) {
      params.set('categoryId', filters.categoryId);
    }
    if (filters?.query) {
      params.set('q', filters.query);
    }
    const qs = params.toString();
    const res = await httpRequest<{ data: BackendProductDto[] }>(
      `/api/cms/products${qs ? `?${qs}` : ''}`,
    );
    return res.data;
  }

  async cmsSaveProduct(
    payload: SaveProductPayload,
  ): Promise<BackendProductDto> {
    const res = await httpRequest<{ data: BackendProductDto }>(
      '/api/cms/products',
      { method: 'POST', body: payload },
    );
    return res.data;
  }

  async cmsPatchProduct(
    productId: string,
    patch: { stockLeft?: number | null; isPublished?: boolean },
  ): Promise<BackendProductDto> {
    const res = await httpRequest<{ data: BackendProductDto }>(
      `/api/cms/products/${encodeURIComponent(productId)}`,
      { method: 'PATCH', body: patch },
    );
    return res.data;
  }

  async cmsDeleteProduct(productId: string): Promise<void> {
    await httpRequest<void>(
      `/api/cms/products/${encodeURIComponent(productId)}`,
      { method: 'DELETE' },
    );
  }

  async cmsListBanners(): Promise<BackendBannerDto[]> {
    const res = await httpRequest<{ data: BackendBannerDto[] }>(
      '/api/cms/banners',
    );
    return res.data;
  }

  async cmsSaveBanner(payload: SaveBannerPayload): Promise<BackendBannerDto> {
    const res = await httpRequest<{ data: BackendBannerDto }>(
      '/api/cms/banners',
      { method: 'POST', body: payload },
    );
    return res.data;
  }

  async cmsDeleteBanner(bannerId: string): Promise<void> {
    await httpRequest<void>(
      `/api/cms/banners/${encodeURIComponent(bannerId)}`,
      { method: 'DELETE' },
    );
  }

  async cmsListCoupons(): Promise<BackendCouponDto[]> {
    const res = await httpRequest<{ data: BackendCouponDto[] }>(
      '/api/cms/coupons',
    );
    return res.data;
  }

  async cmsSaveCoupon(payload: SaveCouponPayload): Promise<BackendCouponDto> {
    const res = await httpRequest<{ data: BackendCouponDto }>(
      '/api/cms/coupons',
      { method: 'POST', body: payload },
    );
    return res.data;
  }

  async cmsDeleteCoupon(code: string): Promise<void> {
    await httpRequest<void>(
      `/api/cms/coupons/${encodeURIComponent(code)}`,
      { method: 'DELETE' },
    );
  }

  // ---------------- CRM (/api/crm) ----------------

  async crmGetDashboard(): Promise<CrmDashboardDto> {
    const res = await httpRequest<{ data: CrmDashboardDto }>(
      '/api/crm/dashboard',
    );
    return res.data;
  }

  async crmListOrders(filters?: {
    stage?: string;
    query?: string;
  }): Promise<BackendOrderDto[]> {
    const params = new URLSearchParams();
    if (filters?.stage && filters.stage !== 'all') {
      params.set('stage', filters.stage);
    }
    if (filters?.query) {
      params.set('q', filters.query);
    }
    const qs = params.toString();
    const res = await httpRequest<{ data: BackendOrderDto[] }>(
      `/api/crm/orders${qs ? `?${qs}` : ''}`,
    );
    return res.data;
  }

  async crmGetOrderDetail(orderId: string): Promise<BackendOrderDto> {
    const res = await httpRequest<{ data: BackendOrderDto }>(
      `/api/crm/orders/${encodeURIComponent(orderId)}`,
    );
    return res.data;
  }

  async crmPatchOrder(
    orderId: string,
    patch: {
      stage?: OrderStage;
      riderName?: string;
      riderPhone?: string;
      etaMins?: number;
      riderCheckpoint?: string;
      cancelReason?: string;
    },
  ): Promise<BackendOrderDto> {
    const res = await httpRequest<{ data: BackendOrderDto }>(
      `/api/crm/orders/${encodeURIComponent(orderId)}`,
      { method: 'PATCH', body: patch },
    );
    return res.data;
  }

  async crmSendOrderMessage(
    orderId: string,
    sender: 'user' | 'rider' | 'crm_agent',
    text: string,
  ): Promise<BackendOrderDto> {
    const res = await httpRequest<{ data: BackendOrderDto }>(
      `/api/crm/orders/${encodeURIComponent(orderId)}/messages`,
      { method: 'POST', body: { sender, text } },
    );
    return res.data;
  }

  async crmListCustomers(): Promise<CrmCustomerDto[]> {
    const res = await httpRequest<{ data: CrmCustomerDto[] }>(
      '/api/crm/customers',
    );
    return res.data;
  }

  async crmPatchCustomer(
    userId: string,
    patch: {
      fullName?: string;
      email?: string;
      preferredHub?: string;
      isPassMember?: boolean;
      walletDelta?: number;
      loyaltyDelta?: number;
    },
  ): Promise<CrmCustomerDto> {
    const res = await httpRequest<{ data: CrmCustomerDto }>(
      `/api/crm/customers/${encodeURIComponent(userId)}`,
      { method: 'PATCH', body: patch },
    );
    return res.data;
  }

  async crmListTickets(status = 'all'): Promise<BackendTicketDto[]> {
    const qs =
      status && status !== 'all'
        ? `?status=${encodeURIComponent(status)}`
        : '';
    const res = await httpRequest<{ data: BackendTicketDto[] }>(
      `/api/crm/tickets${qs}`,
    );
    return res.data;
  }

  async crmResolveTicket(
    ticketId: string,
    resolutionNote: string,
  ): Promise<BackendTicketDto> {
    const res = await httpRequest<{ data: BackendTicketDto }>(
      `/api/crm/tickets/${encodeURIComponent(ticketId)}/resolve`,
      { method: 'PATCH', body: { resolutionNote } },
    );
    return res.data;
  }
}

export const quickDropApi = new HttpQuickDropApi();
