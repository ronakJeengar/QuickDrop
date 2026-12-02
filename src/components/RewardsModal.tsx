import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { QuickDropIcon } from './svg/QuickDropIcons';
import { MysteryBoxSvg } from './svg/QuickDropIllustrations';
import { useAppStore } from '../store/AppStore';
import {
  MODAL_SUPPORTED_ORIENTATIONS,
  ThemePalette,
  useResponsive,
} from '../theme';

interface RewardsModalProps {
  theme: ThemePalette;
}

export function RewardsModal({ theme }: RewardsModalProps) {
  const r = useResponsive();
  const {
    isRewardsModalOpen,
    setRewardsModalOpen,
    dailyRewardClaimed,
    claimedReward,
    claimDailyReward,
    storefrontConfig,
  } = useAppStore();
  const dailyRewards = storefrontConfig.dailyRewards;

  return (
    <Modal
      visible={isRewardsModalOpen}
      transparent
      animationType="fade"
      supportedOrientations={MODAL_SUPPORTED_ORIENTATIONS}
      onRequestClose={() => setRewardsModalOpen(false)}>
      <View
        style={[
          styles.backdrop,
          {
            backgroundColor: theme.overlayBackdrop,
            paddingLeft: r.safeLeft,
            paddingRight: r.safeRight,
          },
        ]}>
        <View
          testID="rewards-modal"
          style={[
            styles.card,
            { backgroundColor: theme.screenBg, maxWidth: r.dialogMaxWidth },
          ]}>
          <View
            style={[styles.hero, { backgroundColor: theme.heroOrange }]}>
            <View style={styles.heroTop}>
              <View
                style={[
                  styles.badge,
                  { backgroundColor: theme.badgeYellowBg },
                ]}>
                <Text
                  style={[styles.badgeText, { color: theme.badgeYellowText }]}>
                  DAILY DROP REWARD
                </Text>
              </View>
              <Pressable
                testID="close-rewards-modal"
                onPress={() => setRewardsModalOpen(false)}>
                <QuickDropIcon name="close" size={18} color="#FFFFFF" />
              </Pressable>
            </View>
            <Text style={styles.heroTitle}>
              {dailyRewardClaimed && claimedReward
                ? `🎉 You Won ${claimedReward.title}!`
                : 'Pick a Mystery Box to Win'}
            </Text>
            <Text style={styles.heroSub}>
              {dailyRewardClaimed && claimedReward
                ? claimedReward.subtitle
                : 'Guaranteed QuickDrop Cash or QuickCoins every day'}
            </Text>
          </View>

          <View style={styles.body}>
            <View style={styles.boxesRow}>
              {dailyRewards.map((reward, idx) => {
                const isWinner = claimedReward?.id === reward.id;
                return (
                  <Pressable
                    key={reward.id}
                    testID={`reward-box-${reward.id}`}
                    disabled={dailyRewardClaimed}
                    onPress={() => claimDailyReward(reward.id)}
                    style={[
                      styles.mysteryBox,
                      {
                        backgroundColor: isWinner
                          ? theme.successSoft
                          : dailyRewardClaimed
                            ? theme.chipBg
                            : theme.accentSoft,
                        borderColor: isWinner
                          ? theme.success
                          : theme.brandOrange,
                      },
                    ]}>
                    <View style={styles.boxSvgWrap}>
                      <MysteryBoxSvg
                        size={52}
                        state={
                          dailyRewardClaimed
                            ? isWinner
                              ? 'winner'
                              : 'opened'
                            : 'sealed'
                        }
                      />
                    </View>
                    <Text
                      style={[styles.boxLabel, { color: theme.textPrimary }]}>
                      {dailyRewardClaimed
                        ? reward.title
                        : `Box ${idx + 1}`}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Pressable
              onPress={() => setRewardsModalOpen(false)}
              style={[
                styles.doneBtn,
                { backgroundColor: theme.brandOrange },
              ]}>
              <Text style={styles.doneBtnText}>
                {dailyRewardClaimed ? 'Awesome, Done!' : 'Close'}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    borderRadius: 20,
    overflow: 'hidden',
  },
  hero: {
    padding: 18,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  boxSvgWrap: {
    marginBottom: 6,
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 4,
  },
  heroSub: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 12.5,
  },
  body: {
    padding: 18,
    gap: 14,
  },
  boxesRow: {
    flexDirection: 'row',
    gap: 8,
  },
  mysteryBox: {
    flex: 1,
    borderWidth: 1.5,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxLabel: {
    fontSize: 11.5,
    fontWeight: '800',
    textAlign: 'center',
  },
  doneBtn: {
    borderRadius: 12,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneBtnText: {
    color: '#FFFFFF',
    fontSize: 14.5,
    fontWeight: '800',
  },
});
