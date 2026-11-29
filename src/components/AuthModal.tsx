import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { QuickDropIcon } from './svg/QuickDropIcons';
import { formatIndianPhoneInput } from '../services/quickDropApi';
import { useAppStore } from '../store/AppStore';
import { ThemePalette } from '../theme/colors';

interface AuthModalProps {
  theme: ThemePalette;
}

const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;

export function AuthModal({ theme }: AuthModalProps) {
  const {
    isAuthModalOpen,
    setAuthModalOpen,
    user,
    updateUserProfile,
  } = useAppStore();

  const [fullName, setFullName] = useState(user.fullName);
  const [email, setEmail] = useState(user.email);
  const [phone, setPhone] = useState(formatIndianPhoneInput(user.phone));
  const [otpStep, setOtpStep] = useState(false);
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');

  const handleContinue = () => {
    const digits = phone.replace(/\D/g, '');
    if (fullName.trim().length < 2) {
      setError('Please enter your full name');
      return;
    }
    if (!INDIAN_MOBILE_REGEX.test(digits)) {
      setError('Enter a valid 10-digit Indian mobile number');
      return;
    }
    setError('');
    if (!otpStep) {
      setOtpStep(true);
      return;
    }
    if (otp.trim().length < 4) {
      setError('Enter 4-digit OTP (use 1234 for demo)');
      return;
    }
    updateUserProfile({
      fullName: fullName.trim(),
      email: email.trim() || user.email,
      phone: digits,
      isLoggedIn: true,
    });
    setOtp('');
    setOtpStep(false);
    setAuthModalOpen(false);
  };

  return (
    <Modal
      visible={isAuthModalOpen}
      transparent
      animationType="fade"
      onRequestClose={() => setAuthModalOpen(false)}>
      <View
        style={[
          styles.backdrop,
          { backgroundColor: theme.overlayBackdrop },
        ]}>
        <View
          testID="auth-modal"
          style={[styles.card, { backgroundColor: theme.screenBg }]}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: theme.textPrimary }]}>
              {otpStep ? 'Verify OTP' : 'QuickDrop Account'}
            </Text>
            <Pressable
              onPress={() => {
                setOtpStep(false);
                setError('');
                setAuthModalOpen(false);
              }}>
              <QuickDropIcon
                name="close"
                size={17}
                color={theme.textSecondary}
              />
            </Pressable>
          </View>

          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            {otpStep
              ? `Enter the 4-digit demo code (1234) sent to +91 ${phone}`
              : 'Update your details or sign in with your mobile number.'}
          </Text>

          <View
            style={[
              styles.groupedBox,
              {
                borderColor: error ? theme.error : theme.inputBorder,
              },
            ]}>
            {!otpStep ? (
              <>
                <View style={styles.row}>
                  <Text
                    style={[
                      styles.microLabel,
                      { color: theme.textSecondary },
                    ]}>
                    NAME
                  </Text>
                  <TextInput
                    value={fullName}
                    onChangeText={v => {
                      setFullName(v);
                      setError('');
                    }}
                    placeholder="Rohan Verma"
                    placeholderTextColor={theme.textMuted}
                    style={[styles.input, { color: theme.textPrimary }]}
                  />
                </View>
                <View
                  style={[styles.divider, { backgroundColor: theme.divider }]}
                />
                <View style={styles.row}>
                  <Text
                    style={[
                      styles.microLabel,
                      { color: theme.textSecondary },
                    ]}>
                    EMAIL
                  </Text>
                  <TextInput
                    value={email}
                    onChangeText={setEmail}
                    placeholder="rohan@gmail.com"
                    placeholderTextColor={theme.textMuted}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    style={[styles.input, { color: theme.textPrimary }]}
                  />
                </View>
                <View
                  style={[styles.divider, { backgroundColor: theme.divider }]}
                />
                <View style={styles.row}>
                  <Text
                    style={[
                      styles.microLabel,
                      { color: theme.textSecondary },
                    ]}>
                    MOBILE
                  </Text>
                  <View style={styles.phoneInline}>
                    <Text
                      style={[
                        styles.prefix,
                        { color: theme.textPrimary },
                      ]}>
                      +91
                    </Text>
                    <View
                      style={[
                        styles.phoneSep,
                        { backgroundColor: theme.divider },
                      ]}
                    />
                    <TextInput
                      value={phone}
                      onChangeText={v => {
                        setPhone(formatIndianPhoneInput(v));
                        setError('');
                      }}
                      placeholder="98765 43210"
                      placeholderTextColor={theme.textMuted}
                      keyboardType="phone-pad"
                      maxLength={11}
                      style={[styles.phoneInput, { color: theme.textPrimary }]}
                    />
                  </View>
                </View>
              </>
            ) : (
              <View style={styles.row}>
                <Text
                  style={[styles.microLabel, { color: theme.textSecondary }]}>
                  4-DIGIT OTP
                </Text>
                <TextInput
                  value={otp}
                  onChangeText={v => {
                    setOtp(v.replace(/\D/g, '').slice(0, 4));
                    setError('');
                  }}
                  placeholder="1234"
                  placeholderTextColor={theme.textMuted}
                  keyboardType="number-pad"
                  maxLength={4}
                  style={[styles.input, { color: theme.textPrimary }]}
                />
              </View>
            )}
          </View>

          {error ? (
            <Text style={[styles.errorText, { color: theme.error }]}>
              {error}
            </Text>
          ) : null}

          <Pressable
            onPress={handleContinue}
            style={[styles.btn, { backgroundColor: theme.brandOrange }]}>
            <Text style={styles.btnText}>
              {otpStep ? 'Verify & Continue' : 'Continue'}
            </Text>
          </Pressable>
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
    borderRadius: 18,
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 14,
  },
  groupedBox: {
    borderWidth: 1,
    borderRadius: 14,
    overflow: 'hidden',
  },
  row: {
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  divider: {
    height: 1,
  },
  microLabel: {
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 0.7,
    marginBottom: 3,
  },
  input: {
    fontSize: 15,
    paddingVertical: 3,
    fontWeight: '500',
  },
  phoneInline: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  prefix: {
    fontSize: 15,
    fontWeight: '700',
  },
  phoneSep: {
    width: 1,
    height: 16,
    marginHorizontal: 10,
  },
  phoneInput: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 3,
    fontWeight: '500',
  },
  errorText: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 6,
  },
  btn: {
    marginTop: 16,
    borderRadius: 12,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
});
