import { API_RUNTIME_CONFIG, ApiDataMode } from '../config/apiConfig';
import {
  AccountRemoteDataSource,
  AuthRemoteDataSource,
  CatalogRemoteDataSource,
  DummyAccountRemoteDataSource,
  DummyAuthRemoteDataSource,
  DummyCatalogRemoteDataSource,
  DummyOrderRemoteDataSource,
  HttpAccountRemoteDataSource,
  HttpAuthRemoteDataSource,
  HttpCatalogRemoteDataSource,
  HttpOrderRemoteDataSource,
  HttpQuickDropApi,
  OrderRemoteDataSource,
  quickDropApi,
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
  api: HttpQuickDropApi;
  catalogUseCases: CatalogUseCases;
  cartUseCases: CartUseCases;
  orderUseCases: OrderUseCases;
  authUseCases: AuthUseCases;
  accountUseCases: AccountUseCases;
}

/**
 * Composition root wiring RemoteDataSources -> RepositoryImpls -> UseCases.
 * Uses Http*RemoteDataSource when `mode === 'remote_http'` with graceful dummy fallback.
 */
export function createAppContainer(
  mode: ApiDataMode = API_RUNTIME_CONFIG.mode,
  api: HttpQuickDropApi = quickDropApi,
): AppContainer {
  const isRemote = mode === 'remote_http';

  const catalogDataSource: CatalogRemoteDataSource = isRemote
    ? new HttpCatalogRemoteDataSource(api)
    : new DummyCatalogRemoteDataSource();
  const orderDataSource: OrderRemoteDataSource = isRemote
    ? new HttpOrderRemoteDataSource(api)
    : new DummyOrderRemoteDataSource();
  const authDataSource: AuthRemoteDataSource = isRemote
    ? new HttpAuthRemoteDataSource()
    : new DummyAuthRemoteDataSource();
  const accountDataSource: AccountRemoteDataSource = isRemote
    ? new HttpAccountRemoteDataSource()
    : new DummyAccountRemoteDataSource();

  const catalogRepo = new CatalogRepositoryImpl(catalogDataSource);
  const cartRepo = new CartRepositoryImpl(catalogDataSource);
  const orderRepo = new OrderRepositoryImpl(orderDataSource);
  const authRepo = new AuthRepositoryImpl(authDataSource);
  const accountRepo = new AccountRepositoryImpl(accountDataSource);

  return {
    api,
    catalogUseCases: new CatalogUseCases(catalogRepo),
    cartUseCases: new CartUseCases(cartRepo),
    orderUseCases: new OrderUseCases(orderRepo),
    authUseCases: new AuthUseCases(authRepo),
    accountUseCases: new AccountUseCases(accountRepo),
  };
}

export const appContainer = createAppContainer();
