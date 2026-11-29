import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import QuickDropLogoSvg from '../assets/svg/quickdrop-logo.svg';
import { LAUNCH_HUBS } from '../data/mockCatalog';
import { formatIndianPhoneInput } from '../services/quickDropApi';
import { useAppStore } from '../store/AppStore';
import { ThemePalette } from '../theme/colors';
import { QuickDropIcon } from './svg/QuickDropIcons';

interface AuthModalProps {
  theme: ThemePalette;
}

const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function AuthModal({ theme }: AuthModalProps) {
  const {
    isAuthModalOpen,
    setAuthModalOpen,
    authModalMode,
    setAuthModalMode,
    user,
    vegOnly,
    updateUserProfile,
    loginUser,
    signUpUser,
    showToast,
  } = useAppStore();

  const [loginMethod, setLoginMethod] = useState<'mobile' | 'email'>('mobile');
  const [fullName, setFullName] = useState(user.fullName);
  const [email, setEmail] = useState(user.email);
  const [phone, setPhone] = useState(formatIndianPhoneInput(user.phone));
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [selectedHub, setSelectedHub] = useState(
    user.preferredHub ?? LAUNCH_HUBS[0],
  );
  const [referralCode, setReferralCode] = useState('');
  const [signupPureVeg, setSignupPureVeg] = useState(vegOnly);
  const [otpStep, setOtpStep] = useState(false);
  const [otp, setOtp] = useState('');
  const [resendSeconds, setResendSeconds] = useState(30);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAuthModalOpen) {
      return;
    }
    setOtpStep(false);
    setOtp('');
    setError('');
    setResendSeconds(30);
    if (authModalMode === 'signup') {
      setFullName('');
      setEmail('');
      setPhone('');
      setReferralCode('');
      setSignupPureVeg(vegOnly);
    } else if (authModalMode === 'edit') {
      setFullName(user.fullName);
      setEmail(user.email);
      setPhone(formatIndianPhoneInput(user.phone));
    } else {
      setLoginMethod('mobile');
      setPhone(user.phone ? formatIndianPhoneInput(user.phone) : '');
      setEmail(user.email || '');
      setPassword('');
    }
  }, [isAuthModalOpen, authModalMode, user.fullName, user.email, user.phone, vegOnly]);

  useEffect(() => {
    if (!isAuthModalOpen || !otpStep || resendSeconds <= 0) {
      return;
    }
    const timer = setInterval(() => {
      setResendSeconds(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    if (typeof timer === 'object' && timer !== null && 'unref' in timer) {
      (timer as { unref: () => void }).unref();
    }
    return () => clearInterval(timer);
  }, [isAuthModalOpen, otpStep, resendSeconds]);

  const closeModal = () => {
    setOtpStep(false);
    setOtp('');
    setError('');
    setAuthModalOpen(false);
  };

  const normalizedRef = referralCode.trim().toUpperCase();
  const isReferralValid =
    normalizedRef === 'QUICKREF50' || normalizedRef === 'WELCOME50';

  const handleSubmit = () => {
    const digits = phone.replace(/\D/g, '');

    if (authModalMode === 'edit') {
      if (fullName.trim().length < 2) {
        setError('Please enter your full name');
        return;
      }
      if (!INDIAN_MOBILE_REGEX.test(digits)) {
        setError('Enter a valid 10-digit Indian mobile number');
        return;
      }
      if (email.trim() && !EMAIL_REGEX.test(email.trim())) {
        setError('Enter a valid email address');
        return;
      }
      const phoneChanged = digits !== user.phone;
      if (phoneChanged && !otpStep) {
        setError('');
        setResendSeconds(30);
        setOtpStep(true);
        return;
      }
      if (phoneChanged && otp.trim() !== '1234' && otp.trim().length < 4) {
        setError('Enter 4-digit OTP (use 1234 for demo)');
        return;
      }
      updateUserProfile({
        fullName: fullName.trim(),
        email: email.trim() || user.email,
        phone: digits,
        isLoggedIn: true,
      });
      showToast('Profile details updated');
      closeModal();
      return;
    }

    if (authModalMode === 'login') {
      if (loginMethod === 'email') {
        if (!EMAIL_REGEX.test(email.trim())) {
          setError('Enter a valid email address');
          return;
        }
        if (password.trim().length < 4) {
          setError('Passcode must be at least 4 characters');
          return;
        }
        loginUser({
          email: email.trim(),
          provider: 'email',
        });
        closeModal();
        return;
      }

      if (!INDIAN_MOBILE_REGEX.test(digits)) {
        setError('Enter a valid 10-digit mobile number starting 6–9');
        return;
      }
      if (!otpStep) {
        setError('');
        setResendSeconds(30);
        setOtpStep(true);
        return;
      }
      if (otp.trim().length < 4) {
        setError('Enter 4-digit OTP (use 1234 for demo)');
        return;
      }
      loginUser({
        phone: digits,
        provider: 'mobile',
      });
      closeModal();
      return;
    }

    // Sign Up flow
    if (fullName.trim().length < 2) {
      setError('Enter your full name (min 2 characters)');
      return;
    }
    if (!INDIAN_MOBILE_REGEX.test(digits)) {
      setError('Enter a valid 10-digit mobile number starting 6–9');
      return;
    }
    if (email.trim() && !EMAIL_REGEX.test(email.trim())) {
      setError('Enter a valid email address');
      return;
    }
    if (!otpStep) {
      setError('');
      setResendSeconds(30);
      setOtpStep(true);
      return;
    }
    if (otp.trim().length < 4) {
      setError('Enter 4-digit OTP (use 1234 for demo)');
      return;
    }

    signUpUser({
      fullName: fullName.trim(),
      phone: digits,
      email: email.trim() || undefined,
      preferredHub: selectedHub,
      referralCode: referralCode.trim() || undefined,
      pureVeg: signupPureVeg,
    });
    closeModal();
  };

  const handleQuickSocialLogin = (provider: 'google' | 'mobile') => {
    loginUser({
      fullName:
        user.fullName && user.fullName !== 'Guest Shopper'
          ? user.fullName
          : 'Rohan Verma',
      phone: user.phone || '9876543210',
      email: user.email || 'rohan@gmail.com',
      provider,
    });
    closeModal();
  };

  const otpDigits = [0, 1, 2, 3].map(idx => otp[idx] ?? '');

  const headerTitle = otpStep
    ? 'Verify OTP'
    : authModalMode === 'signup'
      ? 'Create QuickDrop Account'
      : authModalMode === 'edit'
        ? 'Edit Your Profile'
        : 'Welcome Back';

  const headerSub = otpStep
    ? `4-digit demo OTP sent to +91 ${phone || '98765 43210'}`
    : authModalMode === 'signup'
      ? 'Get groceries in 10 mins + ₹50 bonus with QUICKREF50'
      : authModalMode === 'edit'
        ? 'Keep your contact details & delivery preferences up to date'
        : 'Sign in with mobile OTP, email, or 1-tap verified account';

  return (
    <Modal
      visible={isAuthModalOpen}
      transparent
      animationType="slide"
      onRequestClose={closeModal}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[styles.backdrop, { backgroundColor: theme.overlayBackdrop }]}>
        <View
          testID="auth-modal"
          style={[styles.sheet, { backgroundColor: theme.screenBg }]}>
          {/* Branded Deep Obsidian & Orange Header */}
          <View
            style={[styles.heroBanner, { backgroundColor: theme.heroDeep }]}>
            <View
              pointerEvents="none"
              style={[
                styles.heroOrangeOrb,
                { backgroundColor: theme.brandOrange },
              ]}
            />
            <View
              pointerEvents="none"
              style={styles.heroHighlightRing}
            />
            <View style={styles.heroTopRow}>
              <View style={styles.heroBrandRow}>
                <View
                  style={[
                    styles.heroLogoWrap,
                    { backgroundColor: theme.brandOrange },
                  ]}>
                  <QuickDropLogoSvg width={22} height={22} />
                </View>
                <View
                  style={[
                    styles.expressPill,
                    { backgroundColor: theme.badgeYellowBg },
                  ]}>
                  <QuickDropIcon
                    name="bolt"
                    size={10}
                    color={theme.badgeYellowText}
                    filled
                  />
                  <Text
                    style={[
                      styles.expressPillText,
                      { color: theme.badgeYellowText },
                    ]}>
                    10-MIN EXPRESS
                  </Text>
                </View>
              </View>

              <Pressable
                testID="close-auth-modal"
                onPress={closeModal}
                style={styles.closeBtn}>
                <QuickDropIcon name="close" size={16} color="#FFFFFF" />
              </Pressable>
            </View>

            <Text style={styles.heroTitle}>{headerTitle}</Text>
            <Text style={styles.heroSub}>{headerSub}</Text>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.bodyScroll}>
            {/* Mode Switcher (Login vs Sign Up) */}
            {!otpStep ? (
              <View
                style={[
                  styles.modeBar,
                  {
                    backgroundColor: theme.surfaceAlt,
                    borderColor: theme.divider,
                  },
                ]}>
                <Pressable
                  testID="auth-tab-login"
                  onPress={() => {
                    setAuthModalMode('login');
                    setError('');
                  }}
                  style={[
                    styles.modeTab,
                    authModalMode === 'login' && {
                      backgroundColor: theme.screenBg,
                      borderColor: theme.accentBorder,
                    },
                  ]}>
                  <Text
                    style={[
                      styles.modeTabText,
                      {
                        color:
                          authModalMode === 'login'
                            ? theme.brandOrange
                            : theme.textSecondary,
                      },
                    ]}>
                    Login
                  </Text>
                </Pressable>

                <Pressable
                  testID="auth-tab-signup"
                  onPress={() => {
                    setAuthModalMode('signup');
                    setError('');
                  }}
                  style={[
                    styles.modeTab,
                    authModalMode === 'signup' && {
                      backgroundColor: theme.screenBg,
                      borderColor: theme.accentBorder,
                    },
                  ]}>
                  <Text
                    style={[
                      styles.modeTabText,
                      {
                        color:
                          authModalMode === 'signup'
                            ? theme.brandOrange
                            : theme.textSecondary,
                      },
                    ]}>
                    Sign Up
                  </Text>
                </Pressable>

                {user.isLoggedIn ? (
                  <Pressable
                    testID="auth-tab-edit"
                    onPress={() => {
                      setAuthModalMode('edit');
                      setError('');
                    }}
                    style={[
                      styles.modeTab,
                      authModalMode === 'edit' && {
                        backgroundColor: theme.screenBg,
                        borderColor: theme.accentBorder,
                      },
                    ]}>
                    <Text
                      style={[
                        styles.modeTabText,
                        {
                          color:
                            authModalMode === 'edit'
                              ? theme.brandOrange
                              : theme.textSecondary,
                        },
                      ]}>
                      Profile
                    </Text>
                  </Pressable>
                ) : null}
              </View>
            ) : null}

            {/* OTP Verification Step */}
            {otpStep ? (
              <View>
                <View style={styles.otpHeaderRow}>
                  <Text
                    style={[styles.otpLabel, { color: theme.textSecondary }]}>
                    ENTER 4-DIGIT VERIFICATION CODE
                  </Text>
                  <Pressable
                    onPress={() => {
                      setOtpStep(false);
                      setOtp('');
                      setError('');
                    }}>
                    <Text
                      style={[styles.changeLink, { color: theme.brandOrange }]}>
                      Change number
                    </Text>
                  </Pressable>
                </View>

                <View style={styles.otpBoxesRow}>
                  {otpDigits.map((digit, index) => {
                    const isFilled = digit !== '';
                    const isCurrent = otp.length === index;
                    return (
                      <View
                        key={`otp-box-${index}`}
                        style={[
                          styles.otpBox,
                          {
                            backgroundColor: isFilled
                              ? theme.accentSoft
                              : theme.surfaceAlt,
                            borderColor: error
                              ? theme.error
                              : isCurrent || isFilled
                                ? theme.brandOrange
                                : theme.inputBorder,
                          },
                        ]}>
                        <Text
                          style={[
                            styles.otpBoxDigit,
                            { color: theme.textPrimary },
                          ]}>
                          {digit || '•'}
                        </Text>
                      </View>
                    );
                  })}
                </View>

                <TextInput
                  testID="auth-otp-input"
                  value={otp}
                  onChangeText={v => {
                    setOtp(v.replace(/\D/g, '').slice(0, 4));
                    setError('');
                  }}
                  placeholder="Enter 4-digit OTP (1234)"
                  placeholderTextColor={theme.textMuted}
                  keyboardType="number-pad"
                  maxLength={4}
                  style={[
                    styles.otpTextField,
                    {
                      backgroundColor: theme.surfaceAlt,
                      borderColor: error ? theme.error : theme.inputBorder,
                      color: theme.textPrimary,
                    },
                  ]}
                />

                <View style={styles.otpActionsRow}>
                  <Pressable
                    testID="auth-autofill-otp"
                    onPress={() => {
                      setOtp('1234');
                      setError('');
                    }}
                    style={[
                      styles.helperChip,
                      {
                        backgroundColor: theme.accentSoft,
                        borderColor: theme.accentBorder,
                      },
                    ]}>
                    <QuickDropIcon
                      name="sparkles"
                      size={13}
                      color={theme.brandOrange}
                      filled
                    />
                    <Text
                      style={[
                        styles.helperChipText,
                        { color: theme.brandOrangeDark },
                      ]}>
                      Fill demo OTP 1234
                    </Text>
                  </Pressable>

                  <Pressable
                    disabled={resendSeconds > 0}
                    onPress={() => {
                      setResendSeconds(30);
                      showToast('OTP resent (1234)');
                    }}>
                    <Text
                      style={[
                        styles.resendText,
                        {
                          color:
                            resendSeconds > 0
                              ? theme.textMuted
                              : theme.brandOrange,
                        },
                      ]}>
                      {resendSeconds > 0
                        ? `Resend in ${resendSeconds}s`
                        : 'Resend OTP'}
                    </Text>
                  </Pressable>
                </View>
              </View>
            ) : null}

            {/* LOGIN FORM */}
            {!otpStep && authModalMode === 'login' ? (
              <View style={styles.formStack}>
                {/* Method Toggle: Mobile vs Email */}
                <View style={styles.methodToggleRow}>
                  <Pressable
                    testID="login-method-mobile"
                    onPress={() => {
                      setLoginMethod('mobile');
                      setError('');
                    }}
                    style={[
                      styles.methodChip,
                      {
                        backgroundColor:
                          loginMethod === 'mobile'
                            ? theme.chipSelectedBg
                            : theme.chipBg,
                        borderColor:
                          loginMethod === 'mobile'
                            ? theme.brandOrange
                            : theme.chipBorder,
                      },
                    ]}>
                    <QuickDropIcon
                      name="phone"
                      size={14}
                      color={
                        loginMethod === 'mobile'
                          ? theme.brandOrange
                          : theme.textSecondary
                      }
                      filled={loginMethod === 'mobile'}
                    />
                    <Text
                      style={[
                        styles.methodChipText,
                        {
                          color:
                            loginMethod === 'mobile'
                              ? theme.brandOrangeDark
                              : theme.textSecondary,
                        },
                      ]}>
                      Mobile OTP
                    </Text>
                  </Pressable>

                  <Pressable
                    testID="login-method-email"
                    onPress={() => {
                      setLoginMethod('email');
                      setError('');
                    }}
                    style={[
                      styles.methodChip,
                      {
                        backgroundColor:
                          loginMethod === 'email'
                            ? theme.chipSelectedBg
                            : theme.chipBg,
                        borderColor:
                          loginMethod === 'email'
                            ? theme.brandOrange
                            : theme.chipBorder,
                      },
                    ]}>
                    <QuickDropIcon
                      name="mail"
                      size={14}
                      color={
                        loginMethod === 'email'
                          ? theme.brandOrange
                          : theme.textSecondary
                      }
                      filled={loginMethod === 'email'}
                    />
                    <Text
                      style={[
                        styles.methodChipText,
                        {
                          color:
                            loginMethod === 'email'
                              ? theme.brandOrangeDark
                              : theme.textSecondary,
                        },
                      ]}>
                      Email Passcode
                    </Text>
                  </Pressable>
                </View>

                {loginMethod === 'mobile' ? (
                  <View
                    style={[
                      styles.inputCard,
                      {
                        borderColor: error ? theme.error : theme.inputBorder,
                        backgroundColor: theme.inputBg,
                      },
                    ]}>
                    <Text
                      style={[
                        styles.microLabel,
                        { color: theme.textSecondary },
                      ]}>
                      MOBILE NUMBER
                    </Text>
                    <View style={styles.phoneInline}>
                      <View
                        style={[
                          styles.countryPill,
                          { backgroundColor: theme.surfaceAlt },
                        ]}>
                        <Text
                          style={[
                            styles.prefix,
                            { color: theme.textPrimary },
                          ]}>
                          IN +91
                        </Text>
                      </View>
                      <TextInput
                        testID="auth-phone-input"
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
                      <Pressable
                        onPress={() => {
                          setPhone('98765 43210');
                          setError('');
                        }}
                        style={[
                          styles.demoFillBtn,
                          { backgroundColor: theme.accentSoft },
                        ]}>
                        <Text
                          style={[
                            styles.demoFillText,
                            { color: theme.brandOrangeDark },
                          ]}>
                          Demo
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                ) : (
                  <View
                    style={[
                      styles.groupedBox,
                      {
                        borderColor: error ? theme.error : theme.inputBorder,
                      },
                    ]}>
                    <View style={styles.row}>
                      <Text
                        style={[
                          styles.microLabel,
                          { color: theme.textSecondary },
                        ]}>
                        EMAIL ADDRESS
                      </Text>
                      <TextInput
                        testID="auth-email-input"
                        value={email}
                        onChangeText={v => {
                          setEmail(v);
                          setError('');
                        }}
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
                        PASSCODE
                      </Text>
                      <View style={styles.passRow}>
                        <TextInput
                          testID="auth-password-input"
                          value={password}
                          onChangeText={v => {
                            setPassword(v);
                            setError('');
                          }}
                          placeholder="Min 4 characters"
                          placeholderTextColor={theme.textMuted}
                          secureTextEntry={!showPassword}
                          style={[
                            styles.phoneInput,
                            { color: theme.textPrimary },
                          ]}
                        />
                        <Pressable
                          onPress={() => setShowPassword(prev => !prev)}>
                          <Text
                            style={[
                              styles.showToggle,
                              { color: theme.brandOrange },
                            ]}>
                            {showPassword ? 'Hide' : 'Show'}
                          </Text>
                        </Pressable>
                      </View>
                    </View>
                  </View>
                )}
              </View>
            ) : null}

            {/* SIGN UP OR EDIT PROFILE FORM */}
            {!otpStep && (authModalMode === 'signup' || authModalMode === 'edit') ? (
              <View style={styles.formStack}>
                <View
                  style={[
                    styles.groupedBox,
                    {
                      borderColor: error ? theme.error : theme.inputBorder,
                    },
                  ]}>
                  <View style={styles.row}>
                    <Text
                      style={[
                        styles.microLabel,
                        { color: theme.textSecondary },
                      ]}>
                      FULL NAME
                    </Text>
                    <TextInput
                      testID="auth-name-input"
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
                      MOBILE NUMBER
                    </Text>
                    <View style={styles.phoneInline}>
                      <View
                        style={[
                          styles.countryPill,
                          { backgroundColor: theme.surfaceAlt },
                        ]}>
                        <Text
                          style={[
                            styles.prefix,
                            { color: theme.textPrimary },
                          ]}>
                          +91
                        </Text>
                      </View>
                      <TextInput
                        testID="auth-phone-input"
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
                  <View
                    style={[styles.divider, { backgroundColor: theme.divider }]}
                  />
                  <View style={styles.row}>
                    <Text
                      style={[
                        styles.microLabel,
                        { color: theme.textSecondary },
                      ]}>
                      EMAIL {authModalMode === 'signup' ? '(OPTIONAL)' : ''}
                    </Text>
                    <TextInput
                      testID="auth-email-input"
                      value={email}
                      onChangeText={v => {
                        setEmail(v);
                        setError('');
                      }}
                      placeholder="rohan@gmail.com"
                      placeholderTextColor={theme.textMuted}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      style={[styles.input, { color: theme.textPrimary }]}
                    />
                  </View>
                </View>

                {authModalMode === 'signup' ? (
                  <>
                    {/* Preferred Delivery Hub */}
                    <View>
                      <Text
                        style={[
                          styles.sectionMicroLabel,
                          { color: theme.textSecondary },
                        ]}>
                        DELIVERY AREA HUB
                      </Text>
                      <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.hubChipsRow}>
                        {LAUNCH_HUBS.map(hub => {
                          const shortHub = hub.split(',')[0];
                          const active = selectedHub === hub;
                          return (
                            <Pressable
                              key={hub}
                              onPress={() => setSelectedHub(hub)}
                              style={[
                                styles.hubChip,
                                {
                                  backgroundColor: active
                                    ? theme.chipSelectedBg
                                    : theme.chipBg,
                                  borderColor: active
                                    ? theme.brandOrange
                                    : theme.chipBorder,
                                },
                              ]}>
                              <QuickDropIcon
                                name="pin"
                                size={12}
                                color={
                                  active
                                    ? theme.brandOrange
                                    : theme.textSecondary
                                }
                                filled={active}
                              />
                              <Text
                                style={[
                                  styles.hubChipText,
                                  {
                                    color: active
                                      ? theme.brandOrangeDark
                                      : theme.textSecondary,
                                  },
                                ]}>
                                {shortHub}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </ScrollView>
                    </View>

                    {/* Referral & Veg Preference Row */}
                    <View style={styles.signupExtrasRow}>
                      <View
                        style={[
                          styles.referralBox,
                          {
                            borderColor: isReferralValid
                              ? theme.success
                              : theme.inputBorder,
                            backgroundColor: isReferralValid
                              ? theme.successSoft
                              : theme.surfaceAlt,
                          },
                        ]}>
                        <QuickDropIcon
                          name="gift"
                          size={14}
                          color={
                            isReferralValid ? theme.success : theme.brandOrange
                          }
                          filled
                        />
                        <TextInput
                          testID="auth-referral-input"
                          value={referralCode}
                          onChangeText={setReferralCode}
                          placeholder="Referral code (QUICKREF50)"
                          placeholderTextColor={theme.textMuted}
                          autoCapitalize="characters"
                          style={[
                            styles.referralInput,
                            { color: theme.textPrimary },
                          ]}
                        />
                        {isReferralValid ? (
                          <Text
                            style={[
                              styles.bonusAppliedText,
                              { color: theme.success },
                            ]}>
                            +₹50
                          </Text>
                        ) : null}
                      </View>

                      <Pressable
                        onPress={() => setSignupPureVeg(v => !v)}
                        style={[
                          styles.vegOptBtn,
                          {
                            backgroundColor: signupPureVeg
                              ? theme.successSoft
                              : theme.chipBg,
                            borderColor: signupPureVeg
                              ? theme.vegGreen
                              : theme.chipBorder,
                          },
                        ]}>
                        <QuickDropIcon
                          name="leaf"
                          size={13}
                          color={
                            signupPureVeg
                              ? theme.vegGreen
                              : theme.textSecondary
                          }
                          filled={signupPureVeg}
                        />
                        <Text
                          style={[
                            styles.vegOptText,
                            {
                              color: signupPureVeg
                                ? theme.vegGreen
                                : theme.textSecondary,
                            },
                          ]}>
                          Pure Veg
                        </Text>
                      </Pressable>
                    </View>
                  </>
                ) : null}
              </View>
            ) : null}

            {error ? (
              <View
                style={[styles.errorBox, { backgroundColor: theme.errorSoft }]}>
                <Text style={[styles.errorText, { color: theme.error }]}>
                  {error}
                </Text>
              </View>
            ) : null}

            <Pressable
              testID="auth-submit-btn"
              onPress={handleSubmit}
              style={({ pressed }) => [
                styles.primaryBtn,
                { backgroundColor: theme.brandOrange },
                pressed && styles.pressedBtn,
              ]}>
              <Text style={styles.primaryBtnText}>
                {otpStep
                  ? authModalMode === 'signup'
                    ? 'Verify & Create Account'
                    : 'Verify & Continue'
                  : authModalMode === 'edit'
                    ? 'Save Profile Changes'
                    : authModalMode === 'login' && loginMethod === 'email'
                      ? 'Sign In'
                      : authModalMode === 'signup'
                        ? 'Send Verification OTP'
                        : 'Get OTP'}
              </Text>
              <QuickDropIcon name="arrow-right" size={16} color="#FFFFFF" />
            </Pressable>

            {/* Quick 1-Tap Express Continue Options */}
            {!otpStep && authModalMode !== 'edit' ? (
              <View style={styles.socialSection}>
                <View style={styles.orRow}>
                  <View
                    style={[styles.orLine, { backgroundColor: theme.divider }]}
                  />
                  <Text style={[styles.orText, { color: theme.textMuted }]}>
                    OR INSTANT CONTINUE
                  </Text>
                  <View
                    style={[styles.orLine, { backgroundColor: theme.divider }]}
                  />
                </View>

                <View style={styles.socialBtnsRow}>
                  <Pressable
                    testID="auth-google-btn"
                    onPress={() => handleQuickSocialLogin('google')}
                    style={[
                      styles.socialBtn,
                      {
                        backgroundColor: theme.screenBg,
                        borderColor: theme.chipBorder,
                      },
                    ]}>
                    <QuickDropIcon name="google" size={17} />
                    <Text
                      style={[
                        styles.socialBtnText,
                        { color: theme.textPrimary },
                      ]}>
                      Google
                    </Text>
                  </Pressable>

                  <Pressable
                    testID="auth-verified-btn"
                    onPress={() => handleQuickSocialLogin('mobile')}
                    style={[
                      styles.socialBtn,
                      {
                        backgroundColor: theme.accentSoft,
                        borderColor: theme.accentBorder,
                      },
                    ]}>
                    <QuickDropIcon
                      name="shield"
                      size={16}
                      color={theme.brandOrange}
                      filled
                    />
                    <Text
                      style={[
                        styles.socialBtnText,
                        { color: theme.brandOrangeDark },
                      ]}>
                      1-Tap Mobile ID
                    </Text>
                  </Pressable>
                </View>
              </View>
            ) : null}

            <View style={styles.trustFooter}>
              <QuickDropIcon
                name="lock"
                size={12}
                color={theme.textMuted}
                filled
              />
              <Text style={[styles.trustText, { color: theme.textMuted }]}>
                Protected by 256-bit OTP verification · Safe doorstep delivery
              </Text>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    overflow: 'hidden',
    maxHeight: '90%',
  },
  heroBanner: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 18,
    position: 'relative',
    overflow: 'hidden',
  },
  heroOrangeOrb: {
    position: 'absolute',
    top: -42,
    right: -32,
    width: 150,
    height: 150,
    borderRadius: 75,
    opacity: 0.25,
  },
  heroHighlightRing: {
    position: 'absolute',
    bottom: -48,
    left: -24,
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 18,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  heroBrandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  heroLogoWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  expressPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  expressPillText: {
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 21,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  heroSub: {
    color: 'rgba(255, 255, 255, 0.78)',
    fontSize: 12.5,
    lineHeight: 18,
    marginTop: 3,
  },
  bodyScroll: {
    padding: 18,
    paddingBottom: 28,
    gap: 14,
  },
  modeBar: {
    flexDirection: 'row',
    borderRadius: 13,
    borderWidth: 1,
    padding: 4,
    gap: 4,
  },
  modeTab: {
    flex: 1,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeTabText: {
    fontSize: 13,
    fontWeight: '800',
  },
  formStack: {
    gap: 12,
  },
  methodToggleRow: {
    flexDirection: 'row',
    gap: 8,
  },
  methodChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: 11,
    height: 38,
  },
  methodChipText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  inputCard: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 11,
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
    fontWeight: '800',
    letterSpacing: 0.7,
    marginBottom: 4,
  },
  sectionMicroLabel: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.7,
    marginBottom: 7,
  },
  input: {
    fontSize: 15,
    paddingVertical: 3,
    fontWeight: '600',
  },
  phoneInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  countryPill: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
  },
  prefix: {
    fontSize: 13.5,
    fontWeight: '800',
  },
  phoneInput: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 3,
    fontWeight: '600',
  },
  passRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  showToggle: {
    fontSize: 12,
    fontWeight: '800',
  },
  demoFillBtn: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
  },
  demoFillText: {
    fontSize: 11.5,
    fontWeight: '800',
  },
  hubChipsRow: {
    gap: 7,
  },
  hubChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 7,
  },
  hubChipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  signupExtrasRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  referralBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 11,
    height: 42,
  },
  referralInput: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '700',
  },
  bonusAppliedText: {
    fontSize: 11.5,
    fontWeight: '800',
  },
  vegOptBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 11,
    height: 42,
  },
  vegOptText: {
    fontSize: 12,
    fontWeight: '800',
  },
  otpHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  otpLabel: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  changeLink: {
    fontSize: 12.5,
    fontWeight: '800',
  },
  otpBoxesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 12,
  },
  otpBox: {
    flex: 1,
    height: 54,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  otpBoxDigit: {
    fontSize: 22,
    fontWeight: '800',
  },
  otpTextField: {
    borderWidth: 1,
    borderRadius: 12,
    height: 44,
    paddingHorizontal: 14,
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 4,
    textAlign: 'center',
  },
  otpActionsRow: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  helperChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  helperChipText: {
    fontSize: 11.5,
    fontWeight: '800',
  },
  resendText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  errorBox: {
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  errorText: {
    fontSize: 12,
    fontWeight: '700',
  },
  primaryBtn: {
    borderRadius: 14,
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#FC4C02',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.24,
    shadowRadius: 8,
    elevation: 4,
  },
  pressedBtn: {
    opacity: 0.9,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  socialSection: {
    gap: 10,
    marginTop: 2,
  },
  orRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  orLine: {
    flex: 1,
    height: 1,
  },
  orText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  socialBtnsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  socialBtn: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  socialBtnText: {
    fontSize: 13,
    fontWeight: '800',
  },
  trustFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingTop: 4,
  },
  trustText: {
    fontSize: 11,
    fontWeight: '600',
  },
});
