import { API_RUNTIME_CONFIG, ApiDataMode } from '../config/apiConfig';
import {
  AccountRemoteDataSource,
  AuthRemoteDataSource,
  CatalogRemoteDataSource,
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
 * Composition root wiring live Http*RemoteDataSources -> RepositoryImpls -> UseCases.
 */
export function createAppContainer(
  _mode: ApiDataMode = API_RUNTIME_CONFIG.mode,
  api: HttpQuickDropApi = quickDropApi,
): AppContainer {
  const catalogDataSource: CatalogRemoteDataSource =
    new HttpCatalogRemoteDataSource(api);
  const orderDataSource: OrderRemoteDataSource = new HttpOrderRemoteDataSource(
    api,
  );
  const authDataSource: AuthRemoteDataSource = new HttpAuthRemoteDataSource(
    api,
  );
  const accountDataSource: AccountRemoteDataSource =
    new HttpAccountRemoteDataSource(api);

  const catalogRepo = new CatalogRepositoryImpl(catalogDataSource);
  const cartRepo = new CartRepositoryImpl();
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
