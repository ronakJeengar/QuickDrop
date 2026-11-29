import { AsyncResult, okResult } from '../../core/types/Result';
import {
  Address,
  DailyReward,
  DeliverySubscription,
  ShoppingList,
  SupportTicket,
  WalletTransaction,
} from '../../domain/entities/commerce';
import {
  AccountRepository,
  CreateAddressInput,
  CreateSupportTicketInput,
} from '../../domain/repositories/AccountRepository';
import { AccountRemoteDataSource } from '../datasources/RemoteDataSources';
import { AccountMapper } from '../models/AccountModel';

export class AccountRepositoryImpl implements AccountRepository {
  constructor(private readonly remoteDataSource: AccountRemoteDataSource) {}

  async listAddresses(): AsyncResult<Address[]> {
    const models = await this.remoteDataSource.fetchAddresses();
    return okResult(models.map(AccountMapper.toAddressEntity));
  }

  getInitialAddresses(): Address[] {
    return this.remoteDataSource
      .getSeedAddresses()
      .map(AccountMapper.toAddressEntity);
  }

  getInitialWalletTransactions(): WalletTransaction[] {
    return this.remoteDataSource
      .getSeedWalletTransactions()
      .map(AccountMapper.toWalletTxEntity);
  }

  getInitialShoppingLists(): ShoppingList[] {
    return this.remoteDataSource.getSeedShoppingLists();
  }

  getInitialSubscriptions(): DeliverySubscription[] {
    return this.remoteDataSource.getSeedSubscriptions();
  }

  getDailyRewards(): DailyReward[] {
    return this.remoteDataSource.getSeedDailyRewards();
  }

  createAddress(input: CreateAddressInput): Address {
    return {
      id: `addr-${Date.now()}`,
      label: input.label,
      flatDetails: input.flatDetails.trim(),
      landmark: input.landmark?.trim() || undefined,
      area: input.area.trim(),
      etaMins: 10,
      isDefault: true,
    };
  }

  createSupportTicket(input: CreateSupportTicketInput): SupportTicket {
    return {
      id: `QD-SUP-${Math.floor(1000 + Math.random() * 9000)}`,
      orderNumber: input.orderNumber,
      issueType: input.issueType,
      message: input.message.trim() || input.issueType,
      status: 'Open',
      createdAt: 'Just now',
    };
  }
}
