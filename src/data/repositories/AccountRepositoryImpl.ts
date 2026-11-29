import { NetworkError } from '../../core/errors/AppError';
import { AsyncResult, errResult, okResult } from '../../core/types/Result';
import {
  Address,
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

  async listAddresses(userId: string): AsyncResult<Address[]> {
    try {
      const models = await this.remoteDataSource.fetchAddresses(userId);
      return okResult(models.map(AccountMapper.toAddressEntity), 'backend_api');
    } catch (err) {
      return errResult(
        new NetworkError(
          err instanceof Error ? err.message : 'Failed to load addresses',
        ),
        'backend_api',
      );
    }
  }

  async listWalletTransactions(
    userId: string,
  ): AsyncResult<WalletTransaction[]> {
    try {
      const models =
        await this.remoteDataSource.fetchWalletTransactions(userId);
      return okResult(
        models.map(AccountMapper.toWalletTxEntity),
        'backend_api',
      );
    } catch (err) {
      return errResult(
        new NetworkError(
          err instanceof Error ? err.message : 'Failed to load wallet ledger',
        ),
        'backend_api',
      );
    }
  }

  async listShoppingLists(userId: string): AsyncResult<ShoppingList[]> {
    try {
      const lists = await this.remoteDataSource.fetchShoppingLists(userId);
      return okResult(lists, 'backend_api');
    } catch (err) {
      return errResult(
        new NetworkError(
          err instanceof Error ? err.message : 'Failed to load shopping lists',
        ),
        'backend_api',
      );
    }
  }

  async listSubscriptions(
    userId: string,
  ): AsyncResult<DeliverySubscription[]> {
    try {
      const subs = await this.remoteDataSource.fetchSubscriptions(userId);
      return okResult(subs, 'backend_api');
    } catch (err) {
      return errResult(
        new NetworkError(
          err instanceof Error ? err.message : 'Failed to load subscriptions',
        ),
        'backend_api',
      );
    }
  }

  async listSupportTickets(): AsyncResult<SupportTicket[]> {
    try {
      const tickets = await this.remoteDataSource.fetchSupportTickets();
      return okResult(tickets, 'backend_api');
    } catch (err) {
      return errResult(
        new NetworkError(
          err instanceof Error ? err.message : 'Failed to load support tickets',
        ),
        'backend_api',
      );
    }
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
