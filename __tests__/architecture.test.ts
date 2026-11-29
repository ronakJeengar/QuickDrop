import { createAppContainer } from '../src/core/di/container';
import {
  DummyAccountRemoteDataSource,
  DummyAuthRemoteDataSource,
  DummyCatalogRemoteDataSource,
  DummyOrderRemoteDataSource,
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

describe('Clean Architecture Layers & DI Container', () => {
  test('wires RemoteDataSources -> RepositoryImpls -> UseCases with dummy data', async () => {
    const container = createAppContainer();

    expect(container.catalogUseCases).toBeInstanceOf(CatalogUseCases);
    expect(container.cartUseCases).toBeInstanceOf(CartUseCases);
    expect(container.orderUseCases).toBeInstanceOf(OrderUseCases);
    expect(container.authUseCases).toBeInstanceOf(AuthUseCases);
    expect(container.accountUseCases).toBeInstanceOf(AccountUseCases);

    const feedRes = await container.catalogUseCases.getHomeFeed();
    expect(feedRes.ok).toBe(true);
    if (feedRes.ok) {
      expect(feedRes.meta.source).toBe('static_mock');
      expect(feedRes.data.products.length).toBeGreaterThan(20);
      expect(feedRes.data.categories.length).toBeGreaterThan(5);
    }

    const ordersRes = await container.orderUseCases.listOrders();
    expect(ordersRes.ok).toBe(true);

    const sessionRes = await container.authUseCases.getSession();
    expect(sessionRes.ok).toBe(true);

    const addrRes = await container.accountUseCases.listAddresses();
    expect(addrRes.ok).toBe(true);
  });

  test('executes AuthUseCases and OrderUseCases independently via repositories', () => {
    const authUseCases = new AuthUseCases(
      new AuthRepositoryImpl(new DummyAuthRemoteDataSource()),
    );
    const catalogUseCases = new CatalogUseCases(
      new CatalogRepositoryImpl(new DummyCatalogRemoteDataSource()),
    );
    const cartUseCases = new CartUseCases(
      new CartRepositoryImpl(new DummyCatalogRemoteDataSource()),
    );
    const orderUseCases = new OrderUseCases(
      new OrderRepositoryImpl(new DummyOrderRemoteDataSource()),
    );
    const accountUseCases = new AccountUseCases(
      new AccountRepositoryImpl(new DummyAccountRemoteDataSource()),
    );

    const initialUser = authUseCases.getInitialUser();
    const loggedOut = authUseCases.logout(initialUser);
    expect(loggedOut.isLoggedIn).toBe(false);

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
    expect(signedUp.user.walletBalance).toBe(initialUser.walletBalance + 50);

    const catalog = catalogUseCases.getInitialCatalog();
    const addresses = accountUseCases.getInitialAccountData().addresses;
    const items = [
      {
        productId: catalog.products[0].id,
        variantId: catalog.products[0].variants[0].id,
        quantity: 2,
      },
    ];
    const totals = cartUseCases.calculateTotals({
      cartItems: items,
      products: catalog.products,
      appliedCouponCode: null,
      tip: 10,
      isPassMember: false,
    });

    const placed = orderUseCases.placeOrderFromCart({
      cartItems: items,
      products: catalog.products,
      address: addresses[0],
      totals,
      paymentMethod: 'upi',
      couponCode: null,
    });
    expect(placed.stage).toBe('confirmed');
    const packing = orderUseCases.advanceOrderStage(placed);
    expect(packing.stage).toBe('packing');
  });
});
