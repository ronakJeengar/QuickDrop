import { AsyncResult } from '../../core/types/Result';
import {
  Address,
  AddressLabel,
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
  listAddresses(userId: string): AsyncResult<Address[]>;
  listWalletTransactions(userId: string): AsyncResult<WalletTransaction[]>;
  listShoppingLists(userId: string): AsyncResult<ShoppingList[]>;
  listSubscriptions(userId: string): AsyncResult<DeliverySubscription[]>;
  listSupportTickets(): AsyncResult<SupportTicket[]>;
  createAddress(input: CreateAddressInput): Address;
  createSupportTicket(input: CreateSupportTicketInput): SupportTicket;
}
