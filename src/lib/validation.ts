// Blueprint-synchronized validation constants and helpers
export const ADMIN_EMAIL = 'help@bevan.legal';

export const ID_MAX_LEN = 64;
export const UID_MAX_LEN = 128;
export const ID_REGEX = /^[a-zA-Z0-9_-]+$/;

export const FULL_NAME_MIN_LEN = 1;
export const FULL_NAME_MAX_LEN = 120;
export const PREFERRED_NAME_MAX_LEN = 80;
export const COUNTRY_MAX_LEN = 100;
export const DOB_MAX_LEN = 10;
export const DOB_REGEX = /^(?:|(?:0[1-9]|[12][0-9]|3[01])\/(?:0[1-9]|1[0-2])\/(?:19|20)[0-9]{2})$/;

export const EMAIL_MIN_LEN = 3;
export const EMAIL_MAX_LEN = 254;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const PHONE_MAX_LEN = 32;
export const PHONE_REGEX = /^[0-9+()\-\s.]*$/;

export const TAX_ID_MAX_LEN = 64;
export const TAX_ID_REGEX = /^[a-zA-Z0-9\-\s/]*$/;

export const ADDRESS_MAX_LEN = 200;
export const CITY_MAX_LEN = 100;
export const POSTCODE_MAX_LEN = 24;
export const CITIZENSHIP_MAX_LEN = 100;
export const EMPLOYMENT_STATUS_MAX_LEN = 60;
export const INDUSTRY_MAX_LEN = 100;
export const JOB_ROLE_MAX_LEN = 100;

export const EMPLOYMENT_STATUS_OPTIONS = [
  '',
  'Employed',
  'Self-employed',
  'Business Owner',
  'Student',
  'Retired',
  'Unemployed',
  'Other',
] as const;

export const REFERENCE_MAX_LEN = 200;

export const ACCOUNT_NAME_MAX_LEN = 100;
export const ACCOUNT_NUMBER_MAX_LEN = 64;
export const CHANNEL_ID_MAX_LEN = 64;
export const CHANNEL_LABEL_MAX_LEN = 100;

export function isVerifiedAdminEmail(
  email: string | null | undefined,
  emailVerified: boolean | null | undefined
): boolean {
  return Boolean(emailVerified && email && email.trim().toLowerCase() === ADMIN_EMAIL);
}

export function validateFullName(name: string): string | null {
  const trimmed = name.trim();
  if (trimmed.length < FULL_NAME_MIN_LEN) {
    return 'Full names are required.';
  }
  if (trimmed.length > FULL_NAME_MAX_LEN) {
    return `Full names must be ${FULL_NAME_MAX_LEN} characters or fewer.`;
  }
  return null;
}

export function validateEmail(email: string): string | null {
  const trimmed = email.trim();
  if (trimmed.length < EMAIL_MIN_LEN || trimmed.length > EMAIL_MAX_LEN || !EMAIL_REGEX.test(trimmed)) {
    return 'Please enter a valid email address.';
  }
  return null;
}

export function validatePhoneNumber(phone: string): string | null {
  const trimmed = phone.trim();
  if (trimmed.length > PHONE_MAX_LEN) {
    return `Phone number must be ${PHONE_MAX_LEN} characters or fewer.`;
  }
  if (!PHONE_REGEX.test(trimmed)) {
    return 'Phone number can only contain digits, spaces, +, -, (, ), and dots.';
  }
  return null;
}

export function validateDateOfBirth(dob: string): string | null {
  const trimmed = dob.trim();
  if (!trimmed) return null;
  if (!DOB_REGEX.test(trimmed)) {
    return 'Date of birth must be in DD/MM/YYYY format (e.g. 14/05/1990).';
  }
  const [dd, mm, yyyy] = trimmed.split('/').map(Number);
  const date = new Date(yyyy, mm - 1, dd);
  if (
    date.getFullYear() !== yyyy ||
    date.getMonth() !== mm - 1 ||
    date.getDate() !== dd
  ) {
    return 'Please enter a valid calendar date in DD/MM/YYYY format.';
  }
  if (date > new Date()) {
    return 'Date of birth cannot be in the future.';
  }
  return null;
}

export function validateTaxId(value: string): string | null {
  const trimmed = value.trim();
  if (trimmed.length > TAX_ID_MAX_LEN) {
    return `ID or passport number must be ${TAX_ID_MAX_LEN} characters or fewer.`;
  }
  if (!TAX_ID_REGEX.test(trimmed)) {
    return 'ID or passport number can only contain letters, digits, spaces, hyphens, and slashes.';
  }
  return null;
}

export function sanitizeText(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}
