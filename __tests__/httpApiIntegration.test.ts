import { createAppContainer } from '../src/core/di/container';
import {
  HttpCatalogRemoteDataSource,
  HttpClientError,
  HttpOrderRemoteDataSource,
  HttpQuickDropApi,
} from '../src/data/datasources';

describe('HTTP REST API Integration (Storefront, CMS & CRM)', () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  test('HttpQuickDropApi calls storefront, CMS, and CRM endpoints accurately', async () => {
    const calls: { url: string; method: string; body?: string }[] = [];

    globalThis.fetch = (async (input: string | URL, init?: RequestInit) => {
      const url = String(input);
      const method = init?.method ?? 'GET';
      const body = typeof init?.body === 'string' ? init.body : undefined;
      calls.push({ url, method, body });

      if (url.endsWith('/api/v1/catalog/home')) {
        return new Response(
          JSON.stringify({
            data: {
              categories: [
                {
                  id: 'cat-1',
                  name: 'Dairy',
                  shortName: 'Dairy',
                  emoji: '🥛',
                  tintBg: '#FFF7ED',
                  tagline: 'Fresh',
                  subCategories: ['Milk'],
                },
              ],
              banners: [],
              products: [
                {
                  id: 'prod-remote-1',
                  categoryId: 'cat-1',
                  subCategory: 'Milk',
                  name: 'Remote A2 Milk',
                  brand: 'Amul',
                  emoji: '🥛',
                  deliveryMins: 9,
                  isVeg: true,
                  rating: 4.9,
                  ratingCount: '2k+',
                  description: 'Direct from PostgreSQL',
                  highlights: ['Fresh'],
                  shelfLife: '2 days',
                  tags: ['bestseller'],
                  variants: [{ id: 'v1', label: '500 ml', price: 32, mrp: 35 }],
                },
              ],
            },
          }),
          { status: 200 },
        );
      }

      if (url.endsWith('/api/v1/auth/otp/verify')) {
        return new Response(
          JSON.stringify({
            data: {
              verified: true,
              user: {
                id: 'usr-99',
                fullName: 'Aarav Rao',
                phone: '9876500011',
                email: 'aarav@quickdrop.in',
                walletBalance: 250,
                loyaltyCoins: 80,
                isPassMember: true,
                orderCount: 1,
                totalSpent: 299,
              },
            },
          }),
          { status: 200 },
        );
      }

      if (url.endsWith('/api/crm/dashboard')) {
        return new Response(
          JSON.stringify({
            data: {
              totalRevenue: 4520,
              totalOrders: 14,
              liveOrders: 3,
              deliveredOrders: 10,
              cancelledOrders: 1,
              openTickets: 2,
              lowStockProducts: 1,
              publishedProducts: 18,
            },
          }),
          { status: 200 },
        );
      }

      if (method === 'DELETE') {
        return new Response(null, { status: 204 });
      }

      return new Response(JSON.stringify({ data: [] }), { status: 200 });
    }) as typeof fetch;

    const api = new HttpQuickDropApi();

    const home = await api.getHomeCatalog();
    expect(home.products).toHaveLength(1);
    expect(home.products[0].name).toBe('Remote A2 Milk');

    const auth = await api.verifyOtpLogin({
      phone: '9876500011',
      otp: '1234',
      fullName: 'Aarav Rao',
    });
    expect(auth.verified).toBe(true);
    expect(auth.user.walletBalance).toBe(250);

    const kpi = await api.crmGetDashboard();
    expect(kpi.totalRevenue).toBe(4520);
    expect(kpi.liveOrders).toBe(3);

    await api.cmsDeleteBanner('ban-1');
    expect(calls.some(c => c.method === 'DELETE' && c.url.endsWith('/api/cms/banners/ban-1'))).toBe(true);
  });

  test('HttpRemoteDataSources hydrate from API and gracefully fall back offline', async () => {
    globalThis.fetch = (async () => {
      throw new Error('ECONNREFUSED');
    }) as typeof fetch;

    const api = new HttpQuickDropApi();
    const catalogDs = new HttpCatalogRemoteDataSource(api);
    const orderDs = new HttpOrderRemoteDataSource(api);

    const feed = await catalogDs.fetchHomeFeed();
    expect(feed.products.length).toBeGreaterThan(5);
    expect(feed.categories.length).toBeGreaterThan(3);

    const orders = await orderDs.fetchOrders();
    expect(orders.length).toBeGreaterThanOrEqual(1);

    const remoteContainer = createAppContainer('remote_http', api);
    expect(remoteContainer.api).toBe(api);
  });

  test('HttpQuickDropApi surfaces typed HttpClientError on non-2xx responses', async () => {
    globalThis.fetch = (async () =>
      new Response(
        JSON.stringify({
          error: { message: 'Product not found', code: 'NOT_FOUND' },
        }),
        { status: 404 },
      )) as typeof fetch;

    const api = new HttpQuickDropApi();
    await expect(api.getOrderDetail('missing-id')).rejects.toMatchObject({
      name: 'HttpClientError',
      status: 404,
      code: 'NOT_FOUND',
      message: 'Product not found',
    });
    expect(new HttpClientError(404, 'err').status).toBe(404);
  });
});
