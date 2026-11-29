import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAppStore } from '../store/AppStore';
import { ThemePalette } from '../theme';
import { BottomSheetModal } from './BottomSheetModal';

interface WalletModalProps {
  theme: ThemePalette;
}

const TOP_UP_AMOUNTS = [100, 250, 500, 1000];

export function WalletModal({ theme }: WalletModalProps) {
  const {
    isWalletModalOpen,
    setWalletModalOpen,
    user,
    walletTransactions,
    topUpWallet,
  } = useAppStore();

  return (
    <BottomSheetModal
      visible={isWalletModalOpen}
      onClose={() => setWalletModalOpen(false)}
      title="QuickDrop Wallet"
      subtitle="1-tap instant payments & cancellation refunds"
      theme={theme}
      testID="wallet-modal"
      closeTestID="close-wallet-modal"
      maxHeightPct="85%">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.body}>
            {/* Balance Banner */}
            <View
              style={[
                styles.balanceCard,
                { backgroundColor: theme.heroOrange },
              ]}>
              <Text style={styles.balanceLabel}>AVAILABLE QUICKDROP CASH</Text>
              <Text testID="wallet-balance-text" style={styles.balanceValue}>
                ₹{user.walletBalance}
              </Text>
              <View
                style={[
                  styles.passChip,
                  { backgroundColor: theme.badgeYellowBg },
                ]}>
                <Text
                  style={[
                    styles.passChipText,
                    { color: theme.badgeYellowText },
                  ]}>
                  INSTANT CHECKOUT ENABLED
                </Text>
              </View>
            </View>

            {/* Quick Top-Up */}
            <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
              Add Money (Instant Demo)
            </Text>
            <View style={styles.topUpRow}>
              {TOP_UP_AMOUNTS.map(amt => (
                <Pressable
                  key={amt}
                  testID={`topup-${amt}`}
                  onPress={() => topUpWallet(amt)}
                  style={[
                    styles.topUpBtn,
                    {
                      backgroundColor: theme.accentSoft,
                      borderColor: theme.brandOrange,
                    },
                  ]}>
                  <Text
                    style={[styles.topUpText, { color: theme.brandOrange }]}>
                    +₹{amt}
                  </Text>
                </Pressable>
              ))}
            </View>

            {/* Passbook History */}
            <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
              Recent Passbook Activity
            </Text>
            <View
              style={[
                styles.txBox,
                {
                  borderColor: theme.divider,
                  backgroundColor: theme.screenBg,
                },
              ]}>
              {walletTransactions.map((tx, idx) => {
                const isCredit = tx.type === 'credit';
                return (
                  <View key={tx.id}>
                    {idx > 0 ? (
                      <View
                        style={[
                          styles.divider,
                          { backgroundColor: theme.divider },
                        ]}
                      />
                    ) : null}
                    <View style={styles.txRow}>
                      <View style={styles.txMeta}>
                        <Text
                          style={[
                            styles.txTitle,
                            { color: theme.textPrimary },
                          ]}>
                          {tx.title}
                        </Text>
                        <Text
                          style={[
                            styles.txSub,
                            { color: theme.textSecondary },
                          ]}>
                          {tx.subtitle} · {tx.date}
                        </Text>
                      </View>
                      <Text
                        style={[
                          styles.txAmt,
                          {
                            color: isCredit ? theme.success : theme.textPrimary,
                          },
                        ]}>
                        {isCredit ? `+₹${tx.amount}` : `−₹${tx.amount}`}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          </ScrollView>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  body: {
    paddingHorizontal: 18,
    paddingBottom: 28,
  },
  balanceCard: {
    borderRadius: 16,
    padding: 18,
    marginBottom: 18,
  },
  balanceLabel: {
    color: 'rgba(255,255,255,0.88)',
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 0.7,
    marginBottom: 4,
  },
  balanceValue: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -0.6,
    marginBottom: 10,
  },
  passChip: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  passChipText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  sectionTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    marginBottom: 10,
  },
  topUpRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 20,
  },
  topUpBtn: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topUpText: {
    fontSize: 13.5,
    fontWeight: '800',
  },
  txBox: {
    borderWidth: 1,
    borderRadius: 14,
    overflow: 'hidden',
  },
  divider: {
    height: 1,
  },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 13,
    gap: 10,
  },
  txMeta: {
    flex: 1,
  },
  txTitle: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  txSub: {
    fontSize: 11.5,
    marginTop: 2,
  },
  txAmt: {
    fontSize: 14,
    fontWeight: '800',
  },
});
