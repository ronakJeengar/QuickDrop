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

interface ShoppingListsModalProps {
  theme: ThemePalette;
}

export function ShoppingListsModal({ theme }: ShoppingListsModalProps) {
  const r = useResponsive();
  const {
    isListsModalOpen,
    setListsModalOpen,
    shoppingLists,
    products,
    cartItems,
    addListToCart,
    saveCartAsList,
  } = useAppStore();

  const [newListName, setNewListName] = useState('');

  const handleSaveCart = () => {
    saveCartAsList(newListName);
    setNewListName('');
  };

  return (
    <Modal
      visible={isListsModalOpen}
      transparent
      animationType="slide"
      supportedOrientations={MODAL_SUPPORTED_ORIENTATIONS}
      onRequestClose={() => setListsModalOpen(false)}>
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
          testID="shopping-lists-modal"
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
                Smart Shopping Lists
              </Text>
              <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
                1-tap baskets for recurring & curated runs
              </Text>
            </View>
            <Pressable
              testID="close-lists-modal"
              onPress={() => setListsModalOpen(false)}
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
            {cartItems.length > 0 ? (
              <View
                style={[
                  styles.saveBox,
                  {
                    backgroundColor: theme.accentSoft,
                    borderColor: theme.accentBorder,
                  },
                ]}>
                <Text
                  style={[styles.saveTitle, { color: theme.brandOrangeDark }]}>
                  Save Current Cart ({cartItems.length} items) as List
                </Text>
                <View style={styles.saveRow}>
                  <TextInput
                    testID="new-list-name-input"
                    value={newListName}
                    onChangeText={setNewListName}
                    placeholder="e.g. Monthly Groceries"
                    placeholderTextColor={theme.textMuted}
                    style={[
                      styles.saveInput,
                      {
                        backgroundColor: theme.screenBg,
                        borderColor: theme.inputBorder,
                        color: theme.textPrimary,
                      },
                    ]}
                  />
                  <Pressable
                    testID="save-cart-as-list-btn"
                    onPress={handleSaveCart}
                    style={[
                      styles.saveBtn,
                      { backgroundColor: theme.brandOrange },
                    ]}>
                    <Text style={styles.saveBtnText}>Save</Text>
                  </Pressable>
                </View>
              </View>
            ) : null}

            {shoppingLists.map(list => {
              const total = list.items.reduce((sum, li) => {
                const p = products.find(pr => pr.id === li.productId);
                const v = p?.variants.find(vr => vr.id === li.variantId);
                return sum + (v ? v.price * li.quantity : 0);
              }, 0);

              return (
                <View
                  key={list.id}
                  testID={`shopping-list-${list.id}`}
                  style={[
                    styles.listCard,
                    {
                      borderColor: theme.divider,
                      backgroundColor: theme.screenBg,
                    },
                  ]}>
                  <View style={styles.listTop}>
                    <View style={styles.listTitleRow}>
                      <Text style={styles.listEmoji}>{list.emoji}</Text>
                      <View style={styles.listTextCol}>
                        <Text
                          style={[
                            styles.listTitle,
                            { color: theme.textPrimary },
                          ]}>
                          {list.title}
                        </Text>
                        <Text
                          style={[
                            styles.listSub,
                            { color: theme.textSecondary },
                          ]}>
                          {list.items.length} items · ₹{total} · {list.subtitle}
                        </Text>
                      </View>
                    </View>
                  </View>

                  <Pressable
                    testID={`add-list-${list.id}`}
                    onPress={() => addListToCart(list.id)}
                    style={[
                      styles.addListBtn,
                      { backgroundColor: theme.brandOrange },
                    ]}>
                    <Text style={styles.addListBtnText}>
                      + Add Entire List to Cart
                    </Text>
                  </Pressable>
                </View>
              );
            })}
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
    gap: 12,
  },
  saveBox: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
  },
  saveTitle: {
    fontSize: 13,
    fontWeight: '800',
    marginBottom: 8,
  },
  saveRow: {
    flexDirection: 'row',
    gap: 8,
  },
  saveInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    height: 40,
    paddingHorizontal: 10,
    fontSize: 13.5,
  },
  saveBtn: {
    borderRadius: 10,
    paddingHorizontal: 16,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  listCard: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
  },
  listTop: {
    marginBottom: 10,
  },
  listTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  listEmoji: {
    fontSize: 28,
  },
  listTextCol: {
    flex: 1,
  },
  listTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  listSub: {
    fontSize: 12,
    marginTop: 2,
  },
  addListBtn: {
    borderRadius: 10,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addListBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
});
