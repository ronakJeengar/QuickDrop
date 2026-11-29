import {
  AccountRepository,
  CreateAddressInput,
  CreateSupportTicketInput,
} from '../repositories/AccountRepository';

export class AccountUseCases {
  constructor(private readonly accountRepo: AccountRepository) {}

  listAddresses(userId: string) {
    return this.accountRepo.listAddresses(userId);
  }

  listWalletTransactions(userId: string) {
    return this.accountRepo.listWalletTransactions(userId);
  }

  listShoppingLists(userId: string) {
    return this.accountRepo.listShoppingLists(userId);
  }

  listSubscriptions(userId: string) {
    return this.accountRepo.listSubscriptions(userId);
  }

  listSupportTickets() {
    return this.accountRepo.listSupportTickets();
  }

  createAddress(input: CreateAddressInput) {
    return this.accountRepo.createAddress(input);
  }

  createSupportTicket(input: CreateSupportTicketInput) {
    return this.accountRepo.createSupportTicket(input);
  }
}
