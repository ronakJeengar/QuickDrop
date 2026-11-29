import { APP_CONSTANTS } from '../constants/appConstants';

const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function extractDigits(value: string): string {
  return value.replace(/\D/g, '');
}

export function isValidIndianMobile(rawPhone: string): boolean {
  return INDIAN_MOBILE_REGEX.test(extractDigits(rawPhone));
}

export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email.trim());
}

export function isValidDemoOtp(otp: string): boolean {
  return otp.trim() === APP_CONSTANTS.DEMO_OTP_CODE;
}

export function isValidReferralCode(code: string): boolean {
  const normalized = code.trim().toUpperCase();
  return (APP_CONSTANTS.VALID_REFERRAL_CODES as readonly string[]).includes(
    normalized,
  );
}
