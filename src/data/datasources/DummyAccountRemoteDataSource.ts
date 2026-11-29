import {
  DAILY_REWARDS,
  INITIAL_ADDRESSES,
  INITIAL_SHOPPING_LISTS,
  INITIAL_SUBSCRIPTIONS,
  INITIAL_WALLET_TRANSACTIONS,
} from '../mockCatalog';
import {
  AddressModel,
  DailyRewardModel,
  DeliverySubscriptionModel,
  ShoppingListModel,
  WalletTransactionModel,
} from '../models';
import { AccountRemoteDataSource } from './RemoteDataSources';

export class DummyAccountRemoteDataSource implements AccountRemoteDataSource {
  async fetchAddresses(): Promise<AddressModel[]> {
    return this.getSeedAddresses();
  }

  getSeedAddresses(): AddressModel[] {
    return INITIAL_ADDRESSES;
  }

  getSeedWalletTransactions(): WalletTransactionModel[] {
    return INITIAL_WALLET_TRANSACTIONS;
  }

  getSeedShoppingLists(): ShoppingListModel[] {
    return INITIAL_SHOPPING_LISTS;
  }

  getSeedSubscriptions(): DeliverySubscriptionModel[] {
    return INITIAL_SUBSCRIPTIONS;
  }

  getSeedDailyRewards(): DailyRewardModel[] {
    return DAILY_REWARDS;
  }
}
