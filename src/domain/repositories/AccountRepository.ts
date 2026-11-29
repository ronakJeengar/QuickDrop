import { AsyncResult } from '../../core/types/Result';
import {
  Address,
  AddressLabel,
  DailyReward,
  DeliverySubscription,
  ShoppingList,
  SupportTicket,
  WalletTransaction,
} from '../entities/commerce';

export interface CreateAddressInput {
  label: AddressLabel;
  flatDetails: string;
  landmark?: string;
  area: string;
}

export interface CreateSupportTicketInput {
  orderNumber: string;
  issueType: string;
  message: string;
}

export interface AccountRepository {
  listAddresses(): AsyncResult<Address[]>;
  getInitialAddresses(): Address[];
  getInitialWalletTransactions(): WalletTransaction[];
  getInitialShoppingLists(): ShoppingList[];
  getInitialSubscriptions(): DeliverySubscription[];
  getDailyRewards(): DailyReward[];
  createAddress(input: CreateAddressInput): Address;
  createSupportTicket(input: CreateSupportTicketInput): SupportTicket;
}
