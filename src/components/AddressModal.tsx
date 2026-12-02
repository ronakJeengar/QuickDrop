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
import { AddressLabel } from '../types/commerce';

interface AddressModalProps {
  theme: ThemePalette;
}

const LABELS: AddressLabel[] = ['Home', 'Work', 'Other'];

export function AddressModal({ theme }: AddressModalProps) {
  const r = useResponsive();
  const {
    isAddressModalOpen,
    setAddressModalOpen,
    addresses,
    selectedAddress,
    selectAddress,
    addAddress,
    deleteAddress,
    storefrontConfig,
  } = useAppStore();
  const launchHubs = storefrontConfig.launchHubs;

  const [showForm, setShowForm] = useState(false);
  const [label, setLabel] = useState<AddressLabel>('Home');
  const [flatDetails, setFlatDetails] = useState('');
  const [landmark, setLandmark] = useState('');
  const [area, setArea] = useState(launchHubs[0] ?? '');
  const [error, setError] = useState('');

  const handleSave = () => {
    if (flatDetails.trim().length < 4) {
      setError('Enter your flat / house number and street');
      return;
    }
    if (area.trim().length < 3) {
      setError('Enter your neighbourhood or select a hub below');
      return;
    }
    addAddress({ label, flatDetails, landmark, area });
    setFlatDetails('');
    setLandmark('');
    setError('');
    setShowForm(false);
    setAddressModalOpen(false);
  };

  return (
    <Modal
      visible={isAddressModalOpen}
      transparent
      animationType="slide"
      supportedOrientations={MODAL_SUPPORTED_ORIENTATIONS}
      onRequestClose={() => setAddressModalOpen(false)}>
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
          testID="address-modal"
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
                Select Delivery Location
              </Text>
              <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
                10-minute delivery across active QuickDrop hubs
              </Text>
            </View>
            <Pressable
              testID="close-address-modal"
              onPress={() => setAddressModalOpen(false)}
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
            {/* Saved Addresses */}
            {!showForm ? (
              <>
                {addresses.map(addr => {
                  const isActive = addr.id === selectedAddress?.id;
                  return (
                    <Pressable
                      key={addr.id}
                      testID={`address-option-${addr.id}`}
                      onPress={() => {
                        selectAddress(addr.id);
                        setAddressModalOpen(false);
                      }}
                      style={[
                        styles.addrCard,
                        {
                          backgroundColor: isActive
                            ? theme.accentSoft
                            : theme.screenBg,
                          borderColor: isActive
                            ? theme.brandOrange
                            : theme.divider,
                        },
                      ]}>
                      <View style={styles.addrTop}>
                        <View style={styles.addrTagRow}>
                          <QuickDropIcon
                            name={
                              addr.label === 'Home'
                                ? 'home'
                                : addr.label === 'Work'
                                  ? 'bag'
                                  : 'pin'
                            }
                            size={15}
                            color={
                              isActive ? theme.brandOrange : theme.textSecondary
                            }
                            filled={isActive}
                          />
                          <Text
                            style={[
                              styles.addrLabel,
                              { color: theme.textPrimary },
                            ]}>
                            {addr.label}
                          </Text>
                          {isActive ? (
                            <View
                              style={[
                                styles.activeTag,
                                { backgroundColor: theme.badgeYellowBg },
                              ]}>
                              <Text
                                style={[
                                  styles.activeTagText,
                                  { color: theme.badgeYellowText },
                                ]}>
                                SELECTED
                              </Text>
                            </View>
                          ) : null}
                        </View>
                        <View style={styles.etaRow}>
                          <QuickDropIcon
                            name="bolt"
                            size={11}
                            color={theme.brandOrange}
                            filled
                          />
                          <Text
                            style={[
                              styles.etaText,
                              { color: theme.brandOrange },
                            ]}>
                            {addr.etaMins} mins
                          </Text>
                          {addresses.length > 1 ? (
                            <Pressable
                              testID={`delete-address-${addr.id}`}
                              hitSlop={8}
                              onPress={() => deleteAddress(addr.id)}
                              style={[
                                styles.deleteAddrBtn,
                                { backgroundColor: theme.chipBg },
                              ]}>
                              <QuickDropIcon
                                name="close"
                                size={11}
                                color={theme.textSecondary}
                              />
                            </Pressable>
                          ) : null}
                        </View>
                      </View>
                      <Text
                        style={[
                          styles.addrText,
                          { color: theme.textSecondary },
                        ]}>
                        {addr.flatDetails}
                        {addr.landmark ? `, ${addr.landmark}` : ''}
                      </Text>
                      <Text
                        style={[styles.addrArea, { color: theme.textMuted }]}>
                        {addr.area}
                      </Text>
                    </Pressable>
                  );
                })}

                <Pressable
                  testID="add-new-address-toggle"
                  onPress={() => setShowForm(true)}
                  style={[
                    styles.addBtn,
                    {
                      borderColor: theme.brandOrange,
                      backgroundColor: theme.accentSoft,
                    },
                  ]}>
                  <Text
                    style={[styles.addBtnText, { color: theme.brandOrange }]}>
                    + Add New Delivery Address
                  </Text>
                </Pressable>
              </>
            ) : (
              /* Add New Address Form (QuickDrop grouped style) */
              <View>
                <View style={styles.labelChipsRow}>
                  {LABELS.map(item => {
                    const selected = label === item;
                    return (
                      <Pressable
                        key={item}
                        onPress={() => setLabel(item)}
                        style={[
                          styles.labelChip,
                          {
                            backgroundColor: selected
                              ? theme.chipSelectedBg
                              : theme.chipBg,
                            borderColor: selected
                              ? theme.brandOrange
                              : theme.chipBorder,
                          },
                        ]}>
                        <Text
                          style={[
                            styles.labelChipText,
                            {
                              color: selected
                                ? theme.brandOrangeDark
                                : theme.textSecondary,
                            },
                          ]}>
                          {item}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                <View
                  style={[
                    styles.groupedBox,
                    {
                      backgroundColor: theme.inputBg,
                      borderColor: error ? theme.error : theme.inputBorder,
                    },
                  ]}>
                  <View style={styles.groupRow}>
                    <Text
                      style={[
                        styles.microLabel,
                        { color: theme.textSecondary },
                      ]}>
                      FLAT / HOUSE NO. & BUILDING
                    </Text>
                    <TextInput
                      testID="input-flat-details"
                      value={flatDetails}
                      onChangeText={v => {
                        setFlatDetails(v);
                        setError('');
                      }}
                      placeholder="Flat 301, Green View Apartments"
                      placeholderTextColor={theme.textMuted}
                      style={[styles.rowInput, { color: theme.textPrimary }]}
                    />
                  </View>
                  <View
                    style={[
                      styles.rowDivider,
                      { backgroundColor: theme.divider },
                    ]}
                  />
                  <View style={styles.groupRow}>
                    <Text
                      style={[
                        styles.microLabel,
                        { color: theme.textSecondary },
                      ]}>
                      LANDMARK (OPTIONAL)
                    </Text>
                    <TextInput
                      value={landmark}
                      onChangeText={setLandmark}
                      placeholder="Near Metro Pillar 42"
                      placeholderTextColor={theme.textMuted}
                      style={[styles.rowInput, { color: theme.textPrimary }]}
                    />
                  </View>
                  <View
                    style={[
                      styles.rowDivider,
                      { backgroundColor: theme.divider },
                    ]}
                  />
                  <View style={styles.groupRow}>
                    <Text
                      style={[
                        styles.microLabel,
                        { color: theme.textSecondary },
                      ]}>
                      AREA / HUB
                    </Text>
                    <TextInput
                      value={area}
                      onChangeText={v => {
                        setArea(v);
                        setError('');
                      }}
                      placeholder="Indiranagar, Bengaluru"
                      placeholderTextColor={theme.textMuted}
                      style={[styles.rowInput, { color: theme.textPrimary }]}
                    />
                  </View>
                </View>

                {error ? (
                  <Text style={[styles.errorText, { color: theme.error }]}>
                    {error}
                  </Text>
                ) : null}

                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.hubsRow}>
                  {launchHubs.map(hub => {
                    const selected = area.trim() === hub;
                    return (
                      <Pressable
                        key={hub}
                        onPress={() => setArea(hub)}
                        style={[
                          styles.hubChip,
                          {
                            backgroundColor: selected
                              ? theme.chipSelectedBg
                              : theme.chipBg,
                            borderColor: selected
                              ? theme.brandOrange
                              : theme.chipBorder,
                          },
                        ]}>
                        <Text
                          style={[
                            styles.hubChipText,
                            {
                              color: selected
                                ? theme.brandOrangeDark
                                : theme.textSecondary,
                            },
                          ]}>
                          {hub}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>

                <View style={styles.formActions}>
                  <Pressable
                    onPress={() => {
                      setShowForm(false);
                      setError('');
                    }}
                    style={[
                      styles.cancelBtn,
                      {
                        backgroundColor: theme.chipBg,
                        borderColor: theme.chipBorder,
                      },
                    ]}>
                    <Text
                      style={[
                        styles.cancelBtnText,
                        { color: theme.textSecondary },
                      ]}>
                      Back
                    </Text>
                  </Pressable>
                  <Pressable
                    testID="save-address-btn"
                    onPress={handleSave}
                    style={[
                      styles.saveBtn,
                      { backgroundColor: theme.brandOrange },
                    ]}>
                    <Text style={styles.saveBtnText}>Save Address</Text>
                  </Pressable>
                </View>
              </View>
            )}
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
    maxHeight: '85%',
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
    letterSpacing: -0.3,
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
  addrCard: {
    borderWidth: 1.5,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
  },
  addrTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  addrTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  addrLabel: {
    fontSize: 14.5,
    fontWeight: '800',
  },
  activeTag: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  activeTagText: {
    fontSize: 9.5,
    fontWeight: '800',
  },
  etaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  deleteAddrBtn: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 4,
  },
  etaText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  addrText: {
    fontSize: 13,
    lineHeight: 18,
  },
  addrArea: {
    fontSize: 12,
    marginTop: 2,
    fontWeight: '600',
  },
  addBtn: {
    borderWidth: 1,
    borderRadius: 12,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  addBtnText: {
    fontSize: 14,
    fontWeight: '800',
  },
  labelChipsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  labelChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  labelChipText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  groupedBox: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
  },
  groupRow: {
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  rowDivider: {
    height: 1,
  },
  microLabel: {
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 0.7,
    marginBottom: 3,
  },
  rowInput: {
    fontSize: 14.5,
    paddingVertical: 3,
    fontWeight: '500',
  },
  errorText: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 6,
  },
  hubsRow: {
    gap: 8,
    marginTop: 12,
    paddingBottom: 4,
  },
  hubChip: {
    paddingHorizontal: 12,
    paddingVertical: 6.5,
    borderRadius: 999,
    borderWidth: 1,
  },
  hubChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  formActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  cancelBtn: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 12,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  saveBtn: {
    flex: 2,
    borderRadius: 12,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 14.5,
    fontWeight: '800',
  },
});
