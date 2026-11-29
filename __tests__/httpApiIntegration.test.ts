import { createAppContainer } from '../src/core/di/container';
import { appStorage } from '../src/core/storage/appStorage';
import {
  HttpCatalogRemoteDataSource,
  HttpClientError,
  HttpOrderRemoteDataSource,
  HttpQuickDropApi,
  setApiAuthToken,
} from '../src/data/datasources';
import { createMockFetch, TEST_PRODUCTS } from './helpers/mockApiFetch';
import { mapBackendProductToMobile } from '../src/data/mappers/backendMappers';

describe('HTTP REST API Integration (Storefront, Auth, Payments & Account)', () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    setApiAuthToken(null);
    globalThis.fetch = originalFetch;
  });

  test('HttpQuickDropApi calls storefront, auth, payment, and account endpoints accurately', async () => {
    const calls: { url: string; method: string; auth?: string }[] = [];

    globalThis.fetch = (async (input: string | URL, init?: RequestInit) => {
      const url = String(input);
      const method = init?.method ?? 'GET';
      const headers = (init?.headers ?? {}) as Record<string, string>;
      calls.push({ url, method, auth: headers.Authorization });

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
                  imageUrl: 'https://cdn.example.com/dairy.png',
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
                  imageUrl: 'https://cdn.example.com/milk.png',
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
              token: 'jwt-test-token-123',
              user: {
                id: 'usr-99',
                fullName: 'Aarav Rao',
                phone: '9876500011',
                email: 'aarav@quickdrop.in',
                walletBalance: 250,
                loyaltyCoins: 80,
                isPassMember: true,
              },
            },
          }),
          { status: 200 },
        );
      }

      if (url.endsWith('/api/v1/payments/verify')) {
        return new Response(
          JSON.stringify({
            data: {
              verified: true,
              transactionId: 'PAY-1001',
              signature: 'sig-abc',
            },
          }),
          { status: 200 },
        );
      }

      if (url.endsWith('/api/v1/account/wallet/topup')) {
        return new Response(
          JSON.stringify({
            data: {
              walletBalance: 450,
              transaction: {
                id: 'wtx-1',
                userId: 'usr-99',
                title: 'Added ₹200',
                subtitle: 'Verified UPI top-up',
                amount: 200,
                type: 'credit',
                createdAt: '2026-11-29T10:00:00Z',
              },
            },
          }),
          { status: 201 },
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
    expect(home.products[0].imageUrl).toBe('https://cdn.example.com/milk.png');

    const auth = await api.verifyOtpLogin({
      phone: '9876500011',
      otp: '1234',
      fullName: 'Aarav Rao',
    });
    expect(auth.verified).toBe(true);
    expect(auth.token).toBe('jwt-test-token-123');

    setApiAuthToken(auth.token ?? null);

    const payment = await api.verifyPayment({
      paymentMethod: 'upi',
      amount: 299,
      orderRef: 'QD-90001',
    });
    expect(payment.verified).toBe(true);
    expect(payment.transactionId).toBe('PAY-1001');

    const topup = await api.topUpWallet({ userId: 'usr-99', amount: 200 });
    expect(topup.walletBalance).toBe(450);

    await api.deleteAddress('usr-99', 'addr-1');
    const delCall = calls.find(c => c.method === 'DELETE');
    expect(delCall?.url).toContain('/api/v1/account/addresses/addr-1');
    expect(delCall?.auth).toBe('Bearer jwt-test-token-123');

    appStorage.setJson('test_prefs', { dark: true });
    expect(appStorage.getJson('test_prefs', { dark: false })).toEqual({
      dark: true,
    });

    const syncedCart = await api.replaceUserCart('usr-99', [
      { productId: 'prod-1', variantId: 'v-1', quantity: 2 },
    ]);
    expect(Array.isArray(syncedCart)).toBe(true);

    const stores = await api.listDarkStores();
    expect(Array.isArray(stores)).toBe(true);

    const savedSub = await api.saveSubscription({
      id: 'sub-99',
      userId: 'usr-99',
      productId: 'prod-amul-milk',
      variantId: 'v-amul-500',
      frequency: 'Daily',
      slotLabel: '7:00 AM Morning Drop',
      paused: false,
      nextDelivery: 'Tomorrow, 7:00 AM',
    });
    expect(savedSub).toBeTruthy();

    const container = createAppContainer('remote_http', api);
    const sampleProducts = TEST_PRODUCTS.map(mapBackendProductToMobile);
    const surgeTotals = container.cartUseCases.calculateTotals({
      cartItems: [
        {
          productId: sampleProducts[0].id,
          variantId: sampleProducts[0].variants[0].id,
          quantity: 1,
        },
      ],
      products: sampleProducts,
      appliedCouponCode: null,
      tip: 0,
      surgeFee: 15,
      isPassMember: false,
    });
    expect(surgeTotals.surgeFee).toBe(15);
  });

  test('HttpRemoteDataSources hydrate full catalog and surface backend network errors explicitly', async () => {
    globalThis.fetch = createMockFetch();
    const api = new HttpQuickDropApi();
    const catalogDs = new HttpCatalogRemoteDataSource(api);
    const orderDs = new HttpOrderRemoteDataSource(api);

    const feed = await catalogDs.fetchHomeFeed();
    expect(feed.products.length).toBeGreaterThan(5);
    expect(feed.categories.length).toBeGreaterThan(3);

    const orders = await orderDs.fetchOrders();
    expect(orders.length).toBeGreaterThanOrEqual(1);

    globalThis.fetch = (async () => {
      throw new Error('ECONNREFUSED');
    }) as typeof fetch;

    await expect(catalogDs.fetchHomeFeed()).rejects.toThrow('ECONNREFUSED');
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
