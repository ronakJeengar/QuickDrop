import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { QuickDropIcon } from './svg/QuickDropIcons';
import { useAppStore } from '../store/AppStore';
import {
  MODAL_SUPPORTED_ORIENTATIONS,
  ThemePalette,
  useResponsive,
} from '../theme';

interface SupportModalProps {
  theme: ThemePalette;
}

export function SupportModal({ theme }: SupportModalProps) {
  const r = useResponsive();
  const {
    isSupportModalOpen,
    setSupportModalOpen,
    orders,
    supportTickets,
    createSupportTicket,
    storefrontConfig,
  } = useAppStore();
  const supportIssues = storefrontConfig.supportIssues;
  const faqItems = storefrontConfig.faqItems;

  const [selectedOrderNo, setSelectedOrderNo] = useState<string>(
    orders[0]?.orderNumber ?? 'General',
  );
  const [selectedIssue, setSelectedIssue] = useState<string>(
    supportIssues[0] ?? 'Missing or wrong item',
  );
  const [note, setNote] = useState<string>('');

  const handleSubmit = () => {
    createSupportTicket({
      orderNumber: selectedOrderNo || orders[0]?.orderNumber || 'General',
      issueType: selectedIssue || supportIssues[0] || 'General inquiry',
      message: note,
    });
    setNote('');
  };

  return (
    <Modal
      visible={isSupportModalOpen}
      transparent
      animationType="slide"
      supportedOrientations={MODAL_SUPPORTED_ORIENTATIONS}
      onRequestClose={() => setSupportModalOpen(false)}>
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
          testID="support-modal"
          style={[
            styles.sheet,
            {
              backgroundColor: theme.screenBg,
              maxWidth: r.sheetMaxWidth,
              maxHeight: r.sheetMaxHeight,
            },
          ]}>
          <View style={styles.header}>
            <View style={styles.headerMeta}>
              <Text style={[styles.title, { color: theme.textPrimary }]}>
                Help & Support
              </Text>
              <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
                24×7 order support & instant resolution
              </Text>
            </View>
            <Pressable
              testID="close-support-modal"
              onPress={() => setSupportModalOpen(false)}
              style={[styles.closeBtn, { backgroundColor: theme.chipBg }]}>
              <QuickDropIcon
                name="close"
                size={15}
                color={theme.textPrimary}
              />
            </Pressable>
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.body}>
            {/* Select Order */}
            <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
              1. Select Order
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipsRow}>
              {orders.slice(0, 4).map(ord => {
                const active = selectedOrderNo === ord.orderNumber;
                return (
                  <Pressable
                    key={ord.id}
                    onPress={() => setSelectedOrderNo(ord.orderNumber)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: active
                          ? theme.chipSelectedBg
                          : theme.chipBg,
                        borderColor: active
                          ? theme.brandOrange
                          : theme.chipBorder,
                      },
                    ]}>
                    <Text
                      style={[
                        styles.chipText,
                        {
                          color: active
                            ? theme.brandOrangeDark
                            : theme.textPrimary,
                        },
                      ]}>
                      #{ord.orderNumber} · ₹{ord.grandTotal}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {/* Select Issue */}
            <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
              2. What can we help with?
            </Text>
            <View style={styles.issuesWrap}>
              {supportIssues.map(issue => {
                const active = selectedIssue === issue;
                return (
                  <Pressable
                    key={issue}
                    onPress={() => setSelectedIssue(issue)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: active
                          ? theme.chipSelectedBg
                          : theme.chipBg,
                        borderColor: active
                          ? theme.brandOrange
                          : theme.chipBorder,
                      },
                    ]}>
                    <Text
                      style={[
                        styles.chipText,
                        {
                          color: active
                            ? theme.brandOrangeDark
                            : theme.textSecondary,
                        },
                      ]}>
                      {issue}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Note Input */}
            <View
              style={[
                styles.noteBox,
                { borderColor: theme.inputBorder, backgroundColor: theme.inputBg },
              ]}>
              <Text
                style={[styles.microLabel, { color: theme.textSecondary }]}>
                ADDITIONAL DETAILS (OPTIONAL)
              </Text>
              <TextInput
                testID="support-note-input"
                value={note}
                onChangeText={setNote}
                placeholder="Describe missing item or delivery issue..."
                placeholderTextColor={theme.textMuted}
                multiline
                style={[styles.noteInput, { color: theme.textPrimary }]}
              />
            </View>

            <Pressable
              testID="submit-support-ticket"
              onPress={handleSubmit}
              style={[
                styles.submitBtn,
                { backgroundColor: theme.brandOrange },
              ]}>
              <Text style={styles.submitBtnText}>Raise Support Ticket</Text>
            </Pressable>

            {/* Active Tickets */}
            {supportTickets.length > 0 ? (
              <View style={styles.ticketsSection}>
                <Text
                  style={[styles.sectionTitle, { color: theme.textPrimary }]}>
                  Your Tickets ({supportTickets.length})
                </Text>
                {supportTickets.map(ticket => (
                  <View
                    key={ticket.id}
                    testID={`ticket-${ticket.id}`}
                    style={[
                      styles.ticketCard,
                      {
                        borderColor: theme.divider,
                        backgroundColor: theme.surfaceAlt,
                      },
                    ]}>
                    <View style={styles.ticketTop}>
                      <Text
                        style={[
                          styles.ticketId,
                          { color: theme.textPrimary },
                        ]}>
                        {ticket.id} · #{ticket.orderNumber}
                      </Text>
                      <View
                        style={[
                          styles.ticketBadge,
                          { backgroundColor: theme.badgeYellowBg },
                        ]}>
                        <Text
                          style={[
                            styles.ticketBadgeText,
                            { color: theme.badgeYellowText },
                          ]}>
                          {ticket.status.toUpperCase()}
                        </Text>
                      </View>
                    </View>
                    <Text
                      style={[
                        styles.ticketMsg,
                        { color: theme.textSecondary },
                      ]}>
                      {ticket.issueType}
                    </Text>
                  </View>
                ))}
              </View>
            ) : null}

            {/* Quick FAQs */}
            <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
              Quick Answers
            </Text>
            <View
              style={[
                styles.faqBox,
                { borderColor: theme.divider, backgroundColor: theme.screenBg },
              ]}>
              {faqItems.map((faq, idx) => (
                <View key={faq.q}>
                  {idx > 0 ? (
                    <View
                      style={[
                        styles.divider,
                        { backgroundColor: theme.divider },
                      ]}
                    />
                  ) : null}
                  <View style={styles.faqItem}>
                    <Text
                      style={[styles.faqQ, { color: theme.textPrimary }]}>
                      {faq.q}
                    </Text>
                    <Text
                      style={[styles.faqA, { color: theme.textSecondary }]}>
                      {faq.a}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  sheet: {
    width: '100%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '88%',
    paddingTop: 18,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
    paddingHorizontal: 18,
    marginBottom: 14,
  },
  headerMeta: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    fontSize: 19,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 12.5,
    marginTop: 2,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  body: {
    paddingHorizontal: 18,
    paddingBottom: 28,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 8,
  },
  chipsRow: {
    gap: 8,
    marginBottom: 16,
  },
  issuesWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  chip: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  noteBox: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
  },
  microLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.6,
    marginBottom: 4,
  },
  noteInput: {
    fontSize: 14,
    minHeight: 44,
    textAlignVertical: 'top',
  },
  submitBtn: {
    borderRadius: 12,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  submitBtnText: {
    color: '#FFFFFF',
    fontSize: 14.5,
    fontWeight: '800',
  },
  ticketsSection: {
    marginBottom: 16,
  },
  ticketCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
  ticketTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 3,
  },
  ticketId: {
    fontSize: 13,
    fontWeight: '800',
  },
  ticketBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 5,
  },
  ticketBadgeText: {
    fontSize: 9.5,
    fontWeight: '800',
  },
  ticketMsg: {
    fontSize: 12.5,
  },
  faqBox: {
    borderWidth: 1,
    borderRadius: 14,
    overflow: 'hidden',
  },
  divider: {
    height: 1,
  },
  faqItem: {
    padding: 13,
  },
  faqQ: {
    fontSize: 13.5,
    fontWeight: '700',
    marginBottom: 3,
  },
  faqA: {
    fontSize: 12.5,
    lineHeight: 17,
  },
});
