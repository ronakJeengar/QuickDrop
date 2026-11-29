/**
 * QuickDrop — 10-Minute Quick Commerce App (Static Data + Backend-Ready Services)
 *
 * @format
 */

import React from 'react';
import { StatusBar, StyleSheet, View } from 'react-native';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { AddressModal } from './src/components/AddressModal';
import { AuthModal } from './src/components/AuthModal';
import { BottomTabBar } from './src/components/BottomTabBar';
import { CmsCrmModal } from './src/components/CmsCrmModal';
import { CouponModal } from './src/components/CouponModal';
import { ErrorBoundary } from './src/components/ErrorBoundary';
import { FavoritesModal } from './src/components/FavoritesModal';
import { FloatingCartBar } from './src/components/FloatingCartBar';
import { InvoiceModal } from './src/components/InvoiceModal';
import { PassModal } from './src/components/PassModal';
import { ProductDetailModal } from './src/components/ProductDetailModal';
import { RewardsModal } from './src/components/RewardsModal';
import { ShoppingListsModal } from './src/components/ShoppingListsModal';
import { SplashOverlay } from './src/components/SplashOverlay';
import { SubscriptionsModal } from './src/components/SubscriptionsModal';
import { SupportModal } from './src/components/SupportModal';
import { ToastBanner } from './src/components/ToastBanner';
import { WalletModal } from './src/components/WalletModal';
import { AccountScreen } from './src/screens/AccountScreen';
import { CartScreen } from './src/screens/CartScreen';
import { CategoriesScreen } from './src/screens/CategoriesScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { OrdersScreen } from './src/screens/OrdersScreen';
import { OrderTrackingScreen } from './src/screens/OrderTrackingScreen';
import { SearchScreen } from './src/screens/SearchScreen';
import { AppStoreProvider, useAppStore } from './src/store/AppStore';
import { DARK_APP_THEME, FOOD_APP_THEME } from './src/theme';

function App() {
  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <AppStoreProvider>
          <AppShell />
        </AppStoreProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}

function AppShell() {
  const safeAreaInsets = useSafeAreaInsets();
  const { activeTab, isDarkMode } = useAppStore();
  const theme = isDarkMode ? DARK_APP_THEME : FOOD_APP_THEME;

  return (
    <View
      style={[
        styles.root,
        {
          backgroundColor: theme.screenBg,
          paddingLeft: safeAreaInsets.left,
          paddingRight: safeAreaInsets.right,
        },
      ]}>
      <StatusBar barStyle="light-content" />
      <View style={styles.content}>
        {activeTab === 'home' ? (
          <HomeScreen theme={theme} topInset={safeAreaInsets.top} />
        ) : null}
        {activeTab === 'categories' ? (
          <CategoriesScreen theme={theme} topInset={safeAreaInsets.top} />
        ) : null}
        {activeTab === 'orders' ? (
          <OrdersScreen theme={theme} topInset={safeAreaInsets.top} />
        ) : null}
        {activeTab === 'account' ? (
          <AccountScreen theme={theme} topInset={safeAreaInsets.top} />
        ) : null}
      </View>

      <FloatingCartBar theme={theme} />
      <BottomTabBar theme={theme} bottomInset={safeAreaInsets.bottom} />

      {/* Overlays & Modals */}
      <SearchScreen
        theme={theme}
        topInset={safeAreaInsets.top}
        bottomInset={safeAreaInsets.bottom}
      />
      <CartScreen
        theme={theme}
        topInset={safeAreaInsets.top}
        bottomInset={safeAreaInsets.bottom}
      />
      <OrderTrackingScreen
        theme={theme}
        topInset={safeAreaInsets.top}
        bottomInset={safeAreaInsets.bottom}
      />
      <ProductDetailModal theme={theme} />
      <AddressModal theme={theme} />
      <CouponModal theme={theme} />
      <FavoritesModal theme={theme} />
      <WalletModal theme={theme} />
      <PassModal theme={theme} />
      <SupportModal theme={theme} />
      <InvoiceModal theme={theme} />
      <ShoppingListsModal theme={theme} />
      <CmsCrmModal theme={theme} />
      <SubscriptionsModal theme={theme} />
      <RewardsModal theme={theme} />
      <AuthModal theme={theme} />

      <ToastBanner theme={theme} topInset={safeAreaInsets.top} />
      <SplashOverlay theme={theme} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
});

export default App;
