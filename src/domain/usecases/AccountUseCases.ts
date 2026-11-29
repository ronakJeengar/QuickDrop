import {
  AccountRepository,
  CreateAddressInput,
  CreateSupportTicketInput,
} from '../repositories/AccountRepository';

export class AccountUseCases {
  constructor(private readonly accountRepo: AccountRepository) {}

  getInitialAccountData() {
    return {
      addresses: this.accountRepo.getInitialAddresses(),
      walletTransactions: this.accountRepo.getInitialWalletTransactions(),
      shoppingLists: this.accountRepo.getInitialShoppingLists(),
      subscriptions: this.accountRepo.getInitialSubscriptions(),
      dailyRewards: this.accountRepo.getDailyRewards(),
    };
  }

  listAddresses() {
    return this.accountRepo.listAddresses();
  }

  createAddress(input: CreateAddressInput) {
    return this.accountRepo.createAddress(input);
  }

  createSupportTicket(input: CreateSupportTicketInput) {
    return this.accountRepo.createSupportTicket(input);
  }
}
