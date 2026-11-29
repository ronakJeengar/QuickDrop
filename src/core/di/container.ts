import {
  DummyAccountRemoteDataSource,
  DummyAuthRemoteDataSource,
  DummyCatalogRemoteDataSource,
  DummyOrderRemoteDataSource,
} from '../../data/datasources';
import {
  AccountRepositoryImpl,
  AuthRepositoryImpl,
  CartRepositoryImpl,
  CatalogRepositoryImpl,
  OrderRepositoryImpl,
} from '../../data/repositories';
import {
  AccountUseCases,
  AuthUseCases,
  CartUseCases,
  CatalogUseCases,
  OrderUseCases,
} from '../../domain/usecases';

export interface AppContainer {
  catalogUseCases: CatalogUseCases;
  cartUseCases: CartUseCases;
  orderUseCases: OrderUseCases;
  authUseCases: AuthUseCases;
  accountUseCases: AccountUseCases;
}

/**
 * Composition root wiring RemoteDataSources -> RepositoryImpls -> UseCases.
 * Replace Dummy*RemoteDataSources here when integrating real HTTP/Firebase backends.
 */
export function createAppContainer(): AppContainer {
  const catalogDataSource = new DummyCatalogRemoteDataSource();
  const orderDataSource = new DummyOrderRemoteDataSource();
  const authDataSource = new DummyAuthRemoteDataSource();
  const accountDataSource = new DummyAccountRemoteDataSource();

  const catalogRepo = new CatalogRepositoryImpl(catalogDataSource);
  const cartRepo = new CartRepositoryImpl(catalogDataSource);
  const orderRepo = new OrderRepositoryImpl(orderDataSource);
  const authRepo = new AuthRepositoryImpl(authDataSource);
  const accountRepo = new AccountRepositoryImpl(accountDataSource);

  return {
    catalogUseCases: new CatalogUseCases(catalogRepo),
    cartUseCases: new CartUseCases(cartRepo),
    orderUseCases: new OrderUseCases(orderRepo),
    authUseCases: new AuthUseCases(authRepo),
    accountUseCases: new AccountUseCases(accountRepo),
  };
}

export const appContainer = createAppContainer();
