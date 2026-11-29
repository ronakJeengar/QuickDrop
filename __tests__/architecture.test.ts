import { createAppContainer } from '../src/core/di/container';
import {
  HttpAccountRemoteDataSource,
  HttpAuthRemoteDataSource,
  HttpCatalogRemoteDataSource,
  HttpOrderRemoteDataSource,
  HttpQuickDropApi,
} from '../src/data/datasources';
import {
  AccountRepositoryImpl,
  AuthRepositoryImpl,
  CartRepositoryImpl,
  CatalogRepositoryImpl,
  OrderRepositoryImpl,
} from '../src/data/repositories';
import {
  AccountUseCases,
  AuthUseCases,
  CartUseCases,
  CatalogUseCases,
  OrderUseCases,
} from '../src/domain/usecases';
import { createMockFetch } from './helpers/mockApiFetch';

describe('Clean Architecture Layers & DI Container', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    globalThis.fetch = createMockFetch();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  test('wires HttpRemoteDataSources -> RepositoryImpls -> UseCases directly from API', async () => {
    const container = createAppContainer();

    expect(container.catalogUseCases).toBeInstanceOf(CatalogUseCases);
    expect(container.cartUseCases).toBeInstanceOf(CartUseCases);
    expect(container.orderUseCases).toBeInstanceOf(OrderUseCases);
    expect(container.authUseCases).toBeInstanceOf(AuthUseCases);
    expect(container.accountUseCases).toBeInstanceOf(AccountUseCases);

    const feedRes = await container.catalogUseCases.getHomeFeed();
    expect(feedRes.ok).toBe(true);
    if (feedRes.ok) {
      expect(feedRes.meta.source).toBe('backend_api');
      expect(feedRes.data.products.length).toBeGreaterThan(5);
      expect(feedRes.data.categories.length).toBeGreaterThan(5);
      expect(feedRes.data.bundles.length).toBeGreaterThan(0);
    }

    const ordersRes = await container.orderUseCases.listOrders();
    expect(ordersRes.ok).toBe(true);

    const sessionRes = await container.authUseCases.getSession('usr-rohan');
    expect(sessionRes.ok).toBe(true);

    const addrRes = await container.accountUseCases.listAddresses('usr-rohan');
    expect(addrRes.ok).toBe(true);
  });

  test('executes AuthUseCases and OrderUseCases independently via HTTP repositories', async () => {
    const api = new HttpQuickDropApi();
    const authUseCases = new AuthUseCases(
      new AuthRepositoryImpl(new HttpAuthRemoteDataSource(api)),
    );
    const catalogUseCases = new CatalogUseCases(
      new CatalogRepositoryImpl(new HttpCatalogRemoteDataSource(api)),
    );
    const cartUseCases = new CartUseCases(new CartRepositoryImpl());
    const orderUseCases = new OrderUseCases(
      new OrderRepositoryImpl(new HttpOrderRemoteDataSource(api)),
    );
    const accountUseCases = new AccountUseCases(
      new AccountRepositoryImpl(new HttpAccountRemoteDataSource(api)),
    );

    const sessionRes = await authUseCases.getSession('usr-rohan');
    expect(sessionRes.ok).toBe(true);
    if (!sessionRes.ok) {
      return;
    }

    const loggedOut = authUseCases.logout(sessionRes.data);
    expect(loggedOut.isLoggedIn).toBe(false);
    expect(loggedOut.walletBalance).toBe(0);

    const signedUp = authUseCases.signUp(
      loggedOut,
      {
        fullName: 'Meera Nair',
        phone: '9876501234',
        referralCode: 'QUICKREF50',
      },
      false,
    );
    expect(signedUp.referralApplied).toBe(true);
    expect(signedUp.user.isLoggedIn).toBe(true);
    expect(signedUp.user.walletBalance).toBe(50);

    const feedRes = await catalogUseCases.getHomeFeed();
    const addrRes = await accountUseCases.listAddresses('usr-rohan');
    expect(feedRes.ok).toBe(true);
    expect(addrRes.ok).toBe(true);
    if (!feedRes.ok || !addrRes.ok) {
      return;
    }

    const items = [
      {
        productId: feedRes.data.products[0].id,
        variantId: feedRes.data.products[0].variants[0].id,
        quantity: 2,
      },
    ];
    const totals = cartUseCases.calculateTotals({
      cartItems: items,
      products: feedRes.data.products,
      appliedCouponCode: null,
      tip: 10,
      isPassMember: false,
      coupons: feedRes.data.coupons,
      pricing: feedRes.data.storefrontConfig.pricing,
      freeGiftTiers: feedRes.data.storefrontConfig.freeGiftTiers,
    });

    const placed = orderUseCases.placeOrderFromCart({
      cartItems: items,
      products: feedRes.data.products,
      address: addrRes.data[0],
      totals,
      paymentMethod: 'upi',
      couponCode: null,
    });
    expect(placed.stage).toBe('confirmed');
    const packing = orderUseCases.advanceOrderStage(placed);
    expect(packing.stage).toBe('packing');
  });
});
