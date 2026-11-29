import {
  Address,
  DailyReward,
  DeliverySubscription,
  ShoppingList,
  UserProfile,
  WalletTransaction,
} from '../../domain/entities/commerce';

export interface UserProfileModel extends UserProfile {}

export interface AddressModel extends Address {}

export interface WalletTransactionModel extends WalletTransaction {}

export interface ShoppingListModel extends ShoppingList {}

export interface DeliverySubscriptionModel extends DeliverySubscription {}

export interface DailyRewardModel extends DailyReward {}

export const AccountMapper = {
  toUserEntity(model: UserProfileModel): UserProfile {
    return { ...model };
  },

  toAddressEntity(model: AddressModel): Address {
    return { ...model };
  },

  toWalletTxEntity(model: WalletTransactionModel): WalletTransaction {
    return { ...model };
  },
};
