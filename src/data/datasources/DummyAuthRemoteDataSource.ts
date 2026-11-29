import { INITIAL_USER } from '../mockCatalog';
import { UserProfileModel } from '../models';
import { AuthRemoteDataSource } from './RemoteDataSources';

export class DummyAuthRemoteDataSource implements AuthRemoteDataSource {
  async fetchCurrentSession(): Promise<UserProfileModel> {
    return this.getSeedUser();
  }

  getSeedUser(): UserProfileModel {
    return INITIAL_USER;
  }
}
