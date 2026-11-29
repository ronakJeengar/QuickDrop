import { useState } from 'react';
import {
  AuthMode,
  MainTab,
  Order,
} from '../../domain/entities/commerce';

export function useNavigationState(initialCategoryId: string) {
  const [activeTab, setActiveTab] = useState<MainTab>('home');
  const [selectedCategoryId, setSelectedCategoryId] =
    useState<string>(initialCategoryId);
  const [isSearchOpen, setSearchOpen] = useState(false);
  const [isCartOpen, setCartOpen] = useState(false);
  const [activeTrackingOrderId, setActiveTrackingOrderId] = useState<
    string | null
  >(null);
  const [detailProductId, setDetailProductId] = useState<string | null>(null);
  const [isAddressModalOpen, setAddressModalOpen] = useState(false);
  const [isCouponModalOpen, setCouponModalOpen] = useState(false);
  const [isAuthModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<AuthMode>('login');
  const [isFavoritesModalOpen, setFavoritesModalOpen] = useState(false);
  const [isWalletModalOpen, setWalletModalOpen] = useState(false);
  const [isPassModalOpen, setPassModalOpen] = useState(false);
  const [isSupportModalOpen, setSupportModalOpen] = useState(false);
  const [isListsModalOpen, setListsModalOpen] = useState(false);
  const [isSubscriptionsModalOpen, setSubscriptionsModalOpen] = useState(false);
  const [isRewardsModalOpen, setRewardsModalOpen] = useState(false);
  const [isAdminConsoleOpen, setAdminConsoleOpen] = useState(false);
  const [invoiceOrder, setInvoiceOrder] = useState<Order | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(false);

  const toggleDarkMode = () => {
    setIsDarkMode(prev => !prev);
  };

  const openCategory = (categoryId: string) => {
    setSelectedCategoryId(categoryId);
    setSearchOpen(false);
    setActiveTab('categories');
  };

  const closeAllOverlays = () => {
    setAuthModalOpen(false);
    setCartOpen(false);
    setSearchOpen(false);
    setDetailProductId(null);
    setActiveTrackingOrderId(null);
    setAddressModalOpen(false);
    setCouponModalOpen(false);
    setFavoritesModalOpen(false);
    setWalletModalOpen(false);
    setPassModalOpen(false);
    setSupportModalOpen(false);
    setListsModalOpen(false);
    setSubscriptionsModalOpen(false);
    setRewardsModalOpen(false);
    setAdminConsoleOpen(false);
    setInvoiceOrder(null);
  };

  return {
    activeTab,
    setActiveTab,
    selectedCategoryId,
    setSelectedCategoryId,
    openCategory,
    isSearchOpen,
    setSearchOpen,
    isCartOpen,
    setCartOpen,
    activeTrackingOrderId,
    setActiveTrackingOrderId,
    detailProductId,
    setDetailProductId,
    isAddressModalOpen,
    setAddressModalOpen,
    isCouponModalOpen,
    setCouponModalOpen,
    isAuthModalOpen,
    setAuthModalOpen,
    authModalMode,
    setAuthModalMode,
    isFavoritesModalOpen,
    setFavoritesModalOpen,
    isWalletModalOpen,
    setWalletModalOpen,
    isPassModalOpen,
    setPassModalOpen,
    isSupportModalOpen,
    setSupportModalOpen,
    isListsModalOpen,
    setListsModalOpen,
    isSubscriptionsModalOpen,
    setSubscriptionsModalOpen,
    isRewardsModalOpen,
    setRewardsModalOpen,
    isAdminConsoleOpen,
    setAdminConsoleOpen,
    invoiceOrder,
    setInvoiceOrder,
    isDarkMode,
    setIsDarkMode,
    toggleDarkMode,
    closeAllOverlays,
  };
}
