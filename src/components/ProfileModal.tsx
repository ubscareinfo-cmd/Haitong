import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  User as UserIcon,
  ShieldCheck,
  ShieldAlert,
  Lock,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Loader2,
  Mail,
  ExternalLink,
  Pencil,
} from 'lucide-react';
import { UserProfile } from '../types';
import { PersonalInfoInput, updateOwnProfile } from '../lib/firestoreService';
import { useAuth } from '../context/AuthContext';
import { PasswordInput } from './PasswordInput';
import {
  ADDRESS_MAX_LEN,
  CITIZENSHIP_MAX_LEN,
  CITY_MAX_LEN,
  COUNTRY_MAX_LEN,
  DOB_MAX_LEN,
  EMAIL_MAX_LEN,
  EMPLOYMENT_STATUS_OPTIONS,
  FULL_NAME_MAX_LEN,
  INDUSTRY_MAX_LEN,
  JOB_ROLE_MAX_LEN,
  PHONE_MAX_LEN,
  POSTCODE_MAX_LEN,
  PREFERRED_NAME_MAX_LEN,
  TAX_ID_MAX_LEN,
  validateDateOfBirth,
  validateEmail,
  validateFullName,
  validatePhoneNumber,
  validateTaxId,
} from '../lib/validation';

interface ProfileModalProps {
  isOpen: boolean;
  profile: UserProfile;
  onClose: () => void;
}

type ProfileTab = 'personal' | 'security';

type PersonalFormState = Omit<PersonalInfoInput, 'taxIdOrPassport'> & {
  email: string;
};

type FieldErrorKey = keyof PersonalFormState | 'taxIdOrPassport' | 'emailReauthPassword';

function buildFormFromProfile(profile: UserProfile): PersonalFormState {
  return {
    countryOfResidence: profile.countryOfResidence,
    fullName: profile.fullName,
    preferredName: profile.preferredName,
    dateOfBirth: profile.dateOfBirth,
    phoneNumber: profile.phoneNumber,
    homeAddress: profile.homeAddress,
    city: profile.city,
    postcode: profile.postcode,
    citizenship: profile.citizenship,
    employmentStatus: profile.employmentStatus,
    industry: profile.industry,
    jobRole: profile.jobRole,
    email: profile.email,
  };
}

function maskTaxId(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return 'Not provided';
  if (trimmed.length <= 4) return '•'.repeat(trimmed.length);
  return `${'•'.repeat(Math.min(8, trimmed.length - 4))}${trimmed.slice(-4)}`;
}

function friendlyPasswordError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: string }).code)
      : '';
  switch (code) {
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Your current password is incorrect.';
    case 'auth/weak-password':
      return 'New password must be at least 6 characters long.';
    case 'auth/requires-recent-login':
      return 'Please sign out and sign in again before changing your password.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.';
    default:
      return err instanceof Error ? err.message : 'Unable to update your password right now.';
  }
}

function friendlyEmailChangeError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: string }).code)
      : '';
  switch (code) {
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Your current password is incorrect. Your email was not changed.';
    case 'auth/email-already-in-use':
      return 'That email address is already registered to another account.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/requires-recent-login':
      return 'Please sign out and sign in again before changing your email address.';
    case 'auth/operation-not-allowed':
      return 'Email change verification is not enabled in Firebase Authentication yet.';
    case 'auth/popup-closed-by-user':
      return 'Google verification was cancelled before the email change could be sent.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.';
    default:
      return err instanceof Error
        ? err.message
        : 'Unable to send the email verification link right now.';
  }
}

export const ProfileModal: React.FC<ProfileModalProps> = ({ isOpen, profile, onClose }) => {
  const { isAdmin, isGoogleOnlyUser, changePasswordWithReauth, requestEmailChange, secureAccount } =
    useAuth();

  const [activeTab, setActiveTab] = useState<ProfileTab>('personal');
  const [isEditing, setIsEditing] = useState(false);

  // Personal Information form state
  const [form, setForm] = useState<PersonalFormState>(() => buildFormFromProfile(profile));
  const [taxIdInput, setTaxIdInput] = useState('');
  const [emailReauthPassword, setEmailReauthPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<FieldErrorKey, string>>>({});
  const [saving, setSaving] = useState(false);
  const [personalError, setPersonalError] = useState<string | null>(null);
  const [personalSuccess, setPersonalSuccess] = useState<string | null>(null);
  const [pendingEmailNotice, setPendingEmailNotice] = useState<string | null>(null);

  // Security: Password change state
  const [passwordFormOpen, setPasswordFormOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);

  // Security: Secure your account state
  const [confirmSecureOpen, setConfirmSecureOpen] = useState(false);
  const [securingAccount, setSecuringAccount] = useState(false);
  const [secureError, setSecureError] = useState<string | null>(null);

  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      setForm(buildFormFromProfile(profile));
      setTaxIdInput('');
      setEmailReauthPassword('');
      setFieldErrors({});
      setIsEditing(false);
      setPersonalError(null);
      setPersonalSuccess(null);
      setPendingEmailNotice(null);
      setPasswordError(null);
      setPasswordSuccess(null);
      setPasswordFormOpen(false);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setConfirmSecureOpen(false);
      setSecureError(null);
      setActiveTab('personal');
    }
    wasOpenRef.current = isOpen;
  }, [isOpen, profile]);

  if (!isOpen) return null;

  const isEmailChangedInForm =
    form.email.trim().toLowerCase() !== profile.email.trim().toLowerCase();

  const updateField = <K extends keyof PersonalFormState>(key: K, value: PersonalFormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
    if (personalError) setPersonalError(null);
    if (personalSuccess) setPersonalSuccess(null);
  };

  const handleStartEdit = () => {
    setForm(buildFormFromProfile(profile));
    setTaxIdInput('');
    setEmailReauthPassword('');
    setFieldErrors({});
    setPersonalError(null);
    setPersonalSuccess(null);
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setForm(buildFormFromProfile(profile));
    setTaxIdInput('');
    setEmailReauthPassword('');
    setFieldErrors({});
    setPersonalError(null);
    setIsEditing(false);
  };

  const validateForm = (): Partial<Record<FieldErrorKey, string>> => {
    const errors: Partial<Record<FieldErrorKey, string>> = {};

    const requiredTextFields: [keyof PersonalFormState, string][] = [
      ['countryOfResidence', 'Country of residence'],
      ['citizenship', 'Citizenship'],
      ['homeAddress', 'Home address'],
      ['city', 'City'],
      ['postcode', 'Postcode'],
      ['employmentStatus', 'Employment status'],
      ['industry', 'Industry'],
      ['jobRole', 'Job role'],
    ];
    for (const [key, label] of requiredTextFields) {
      if (!form[key].trim()) {
        errors[key] = `${label} is required.`;
      }
    }

    if (isAdmin) {
      const nameErr = validateFullName(form.fullName);
      if (nameErr) errors.fullName = nameErr;
    }

    const trimmedDob = form.dateOfBirth.trim();
    if (!trimmedDob) {
      errors.dateOfBirth = 'Date of birth is required.';
    } else {
      const dobErr = validateDateOfBirth(trimmedDob);
      if (dobErr) errors.dateOfBirth = dobErr;
    }

    const trimmedPhone = form.phoneNumber.trim();
    if (!trimmedPhone) {
      errors.phoneNumber = 'Phone number is required.';
    } else {
      const phoneErr = validatePhoneNumber(trimmedPhone);
      if (phoneErr) errors.phoneNumber = phoneErr;
    }

    const trimmedTaxId = taxIdInput.trim();
    if (!profile.taxIdOrPassport.trim() && !trimmedTaxId) {
      errors.taxIdOrPassport = 'ID or passport number is required.';
    } else if (trimmedTaxId) {
      const taxErr = validateTaxId(trimmedTaxId);
      if (taxErr) errors.taxIdOrPassport = taxErr;
    }

    const emailErr = validateEmail(form.email);
    if (emailErr) errors.email = emailErr;

    if (
      !errors.email &&
      form.email.trim().toLowerCase() !== profile.email.trim().toLowerCase() &&
      !isGoogleOnlyUser &&
      !emailReauthPassword
    ) {
      errors.emailReauthPassword =
        'Enter your current password to verify the email change request.';
    }

    return errors;
  };

  const handleSavePersonalInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    setPersonalError(null);
    setPersonalSuccess(null);

    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setPersonalError('Please fix the highlighted fields before saving.');
      return;
    }
    setFieldErrors({});

    // Build partial patch containing ONLY fields that actually changed
    const comparableKeys: (keyof Omit<PersonalInfoInput, 'taxIdOrPassport'>)[] = [
      'countryOfResidence',
      'citizenship',
      'fullName',
      'preferredName',
      'dateOfBirth',
      'phoneNumber',
      'homeAddress',
      'city',
      'postcode',
      'employmentStatus',
      'industry',
      'jobRole',
    ];
    const changedPatch: Partial<PersonalInfoInput> = {};
    for (const key of comparableKeys) {
      if (key === 'fullName' && !isAdmin) continue;
      const nextVal = form[key].trim();
      const prevVal = (profile[key] || '').trim();
      if (nextVal !== prevVal) {
        changedPatch[key] = nextVal;
      }
    }

    const trimmedNewTaxId = taxIdInput.trim();
    if (trimmedNewTaxId && trimmedNewTaxId !== profile.taxIdOrPassport.trim()) {
      changedPatch.taxIdOrPassport = trimmedNewTaxId;
    }

    const trimmedEmail = form.email.trim();
    const emailChanged = trimmedEmail.toLowerCase() !== profile.email.trim().toLowerCase();
    const hasProfileChanges = Object.keys(changedPatch).length > 0;

    if (!hasProfileChanges && !emailChanged) {
      setIsEditing(false);
      setPersonalSuccess('Your information has been updated');
      return;
    }

    setSaving(true);
    let emailVerificationSent = false;
    try {
      // Request email verification BEFORE writing profile changes so re-auth errors fail cleanly
      if (emailChanged) {
        try {
          await requestEmailChange(trimmedEmail, emailReauthPassword);
          emailVerificationSent = true;
        } catch (err) {
          setPersonalError(friendlyEmailChangeError(err));
          return;
        }
      }

      if (hasProfileChanges) {
        try {
          await updateOwnProfile(profile.uid, changedPatch);
        } catch {
          setPersonalError(
            emailVerificationSent
              ? `A verification link was sent to ${trimmedEmail}, but your other profile changes could not be saved. Please try again.`
              : 'Unable to save your personal information. Please try again.'
          );
          return;
        }
      }

      if (emailVerificationSent) {
        setPendingEmailNotice(
          `A verification link has been sent to ${trimmedEmail}. Your current login email (${profile.email}) will stay active until you click that link to verify the new address.`
        );
      }

      setTaxIdInput('');
      setEmailReauthPassword('');
      setFieldErrors({});
      setIsEditing(false);
      setPersonalSuccess('Your information has been updated');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(null);

    if (!currentPassword) {
      setPasswordError('Please enter your current password.');
      return;
    }
    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }
    if (newPassword === currentPassword) {
      setPasswordError('New password must be different from your current password.');
      return;
    }

    setPasswordSaving(true);
    try {
      await changePasswordWithReauth(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setPasswordSuccess('Your password has been updated successfully.');
      setPasswordFormOpen(false);
    } catch (err) {
      setPasswordError(friendlyPasswordError(err));
    } finally {
      setPasswordSaving(false);
    }
  };

  const handleConfirmSecureAccount = async () => {
    setSecureError(null);
    setSecuringAccount(true);
    try {
      await secureAccount();
      onClose();
    } catch {
      setSecureError(
        'Could not complete the security lock right now. Please try again or contact support.'
      );
      setSecuringAccount(false);
    }
  };

  const inputClass = (error?: string) =>
    `w-full px-3.5 py-2 text-xs text-[#0A2A43] border rounded-lg focus:ring-2 focus:outline-none bg-white disabled:bg-[#EAF2FA]/60 ${
      error
        ? 'border-[#D9534F] focus:ring-[#D9534F]'
        : 'border-[#C9DCEE] focus:ring-[#0B5CAD]'
    }`;
  const labelClass = 'text-[11px] font-bold text-[#0A2A43] block mb-1';
  const fieldErrClass = 'text-[10px] font-semibold text-[#9E2A27] mt-1';

  const readOnlyRows: { label: string; value: string; mono?: boolean; fullWidth?: boolean }[] = [
    { label: 'Country of residence', value: profile.countryOfResidence },
    { label: 'Citizenship', value: profile.citizenship },
    { label: 'Full names', value: profile.fullName },
    { label: 'Preferred name (optional)', value: profile.preferredName },
    { label: 'Date of birth', value: profile.dateOfBirth, mono: true },
    { label: 'Phone number', value: profile.phoneNumber, mono: true },
    {
      label: 'Tax information: ID or passport number',
      value: maskTaxId(profile.taxIdOrPassport),
      mono: true,
      fullWidth: true,
    },
    { label: 'Home address', value: profile.homeAddress, fullWidth: true },
    { label: 'City', value: profile.city },
    { label: 'Postcode', value: profile.postcode, mono: true },
    { label: 'Employment status', value: profile.employmentStatus },
    { label: 'Industry', value: profile.industry },
    { label: 'Job role', value: profile.jobRole },
    { label: 'Email', value: profile.email },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A3A5C]/75 backdrop-blur-sm animate-in fade-in"
    >
      <div className="bg-white rounded-2xl shadow-2xl border border-[#C9DCEE] max-w-2xl w-full max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-b from-[#0560B0] to-[#1668B5] text-white p-5 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <UserIcon className="w-5 h-5 text-[#4DC3C0]" />
            <div>
              <h2 id="profile-modal-title" className="text-xs font-bold uppercase tracking-wider">
                My Profile
              </h2>
              <p className="text-[11px] text-[#EAF2FA]/85">{profile.email}</p>
            </div>
          </div>
          <button
            type="button"
            disabled={securingAccount}
            onClick={onClose}
            aria-label="Close profile dialog"
            className="p-1 rounded-full text-white/80 hover:text-white hover:bg-white/15 cursor-pointer disabled:opacity-40"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Section Tabs */}
        <div className="flex border-b border-[#C9DCEE] bg-[#EAF2FA] text-xs font-bold text-[#0A2A43]/75 flex-shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('personal')}
            className={`flex-1 py-3 px-4 flex items-center justify-center gap-2 transition-colors cursor-pointer ${
              activeTab === 'personal'
                ? 'bg-white text-[#0B5CAD] border-b-2 border-[#0B5CAD]'
                : 'hover:text-[#0B5CAD]'
            }`}
          >
            <UserIcon className="w-3.5 h-3.5" />
            <span>Personal Information</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('security')}
            className={`flex-1 py-3 px-4 flex items-center justify-center gap-2 transition-colors cursor-pointer ${
              activeTab === 'security'
                ? 'bg-white text-[#0B5CAD] border-b-2 border-[#0B5CAD]'
                : 'hover:text-[#0B5CAD]'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Security and Privacy</span>
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 overflow-y-auto space-y-5">
          {/* Clear Notice Banner */}
          <div
            role="note"
            className="p-3.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 text-xs flex items-start gap-2.5 leading-relaxed"
          >
            <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <p className="font-bold text-amber-900 uppercase tracking-wider text-[10px]">
                Privacy &amp; Security Notice
              </p>
              <p>
                Your personal and tax details are private and visible only to you and the verified
                administrator. Account balances cannot be changed by users. Using{' '}
                <strong>Secure your account</strong> immediately locks access to your account data
                until an administrator approves verification.
              </p>
            </div>
          </div>

          {/* Account Status Summary (no Date Joined) */}
          <div className="bg-[#EAF2FA] border border-[#C9DCEE] rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <Mail className="w-3.5 h-3.5 text-[#0B5CAD] flex-shrink-0" />
              <span className="font-semibold text-[#0A2A43] truncate">{profile.email}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-white text-[#0B5CAD] border border-[#C9DCEE]">
                {profile.role}
              </span>
              <span
                className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${
                  profile.status === 'active'
                    ? 'bg-[#2E9E6B]/15 text-[#1F704B] border-[#2E9E6B]/30'
                    : 'bg-[#D9534F]/10 text-[#9E2A27] border-[#D9534F]/40'
                }`}
              >
                {profile.status.replace('_', ' ')}
              </span>
              {profile.cardsSuspended && (
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#D9534F]/15 text-[#9E2A27] border border-[#D9534F]/40">
                  Cards Suspended
                </span>
              )}
            </div>
          </div>

          {activeTab === 'personal' ? (
            !isEditing ? (
              <div className="space-y-4">
                {personalSuccess && (
                  <div
                    role="status"
                    className="p-3 rounded-lg bg-[#2E9E6B]/10 border border-[#2E9E6B]/40 text-[#1F704B] text-xs font-semibold flex items-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                    <span>{personalSuccess}</span>
                  </div>
                )}

                {pendingEmailNotice && (
                  <div
                    role="note"
                    className="p-3 rounded-lg bg-amber-50 border border-amber-300 text-amber-950 text-xs flex items-start gap-2 leading-relaxed"
                  >
                    <Mail className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                    <span>{pendingEmailNotice}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#EAF2FA]/55 border border-[#C9DCEE] rounded-xl p-4">
                  {readOnlyRows.map((row) => (
                    <div
                      key={row.label}
                      className={`space-y-0.5 ${row.fullWidth ? 'sm:col-span-2' : ''}`}
                    >
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#0B5CAD] block">
                        {row.label}
                      </span>
                      <span
                        className={`text-xs font-semibold text-[#0A2A43] break-words block ${
                          row.mono ? 'font-mono' : ''
                        } ${!row.value ? 'text-[#0A2A43]/45 italic font-normal' : ''}`}
                      >
                        {row.value || 'Not provided'}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={handleStartEdit}
                    className="flex-1 py-2.5 px-4 bg-[#0B5CAD] hover:bg-[#0560B0] text-white text-xs font-bold uppercase tracking-wider rounded-full shadow transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-5 py-2.5 bg-[#EAF2FA] hover:bg-[#0B5CAD] text-[#0B5CAD] hover:text-white border border-[#C9DCEE] text-xs font-bold uppercase tracking-wider rounded-full transition-all cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSavePersonalInfo} noValidate className="space-y-4">
                {personalError && (
                  <div
                    role="alert"
                    className="p-3 rounded-lg bg-[#D9534F]/10 border border-[#D9534F]/40 text-[#9E2A27] text-xs font-semibold flex items-center gap-2"
                  >
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{personalError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="profile-country" className={labelClass}>
                      Country of residence *
                    </label>
                    <input
                      id="profile-country"
                      type="text"
                      maxLength={COUNTRY_MAX_LEN}
                      disabled={saving}
                      value={form.countryOfResidence}
                      onChange={(e) => updateField('countryOfResidence', e.target.value)}
                      placeholder="Enter country of residence"
                      className={inputClass(fieldErrors.countryOfResidence)}
                    />
                    {fieldErrors.countryOfResidence && (
                      <p className={fieldErrClass}>{fieldErrors.countryOfResidence}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="profile-citizenship" className={labelClass}>
                      Citizenship *
                    </label>
                    <input
                      id="profile-citizenship"
                      type="text"
                      maxLength={CITIZENSHIP_MAX_LEN}
                      disabled={saving}
                      value={form.citizenship}
                      onChange={(e) => updateField('citizenship', e.target.value)}
                      placeholder="Enter citizenship"
                      className={inputClass(fieldErrors.citizenship)}
                    />
                    {fieldErrors.citizenship && (
                      <p className={fieldErrClass}>{fieldErrors.citizenship}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="profile-full-name"
                      className={`${labelClass} flex items-center gap-1`}
                      title={!isAdmin ? 'Only an admin can change the user name.' : undefined}
                    >
                      <span>Full names *</span>
                      {!isAdmin && (
                        <Lock
                          className="w-3 h-3 text-[#0A2A43]/60 inline-block"
                          aria-hidden="true"
                        />
                      )}
                    </label>
                    <div
                      className="relative"
                      title={!isAdmin ? 'Only an admin can change the user name.' : undefined}
                    >
                      <input
                        id="profile-full-name"
                        type="text"
                        maxLength={FULL_NAME_MAX_LEN}
                        disabled={saving || !isAdmin}
                        readOnly={!isAdmin}
                        value={isAdmin ? form.fullName : profile.fullName}
                        onChange={(e) => {
                          if (!isAdmin) return;
                          updateField('fullName', e.target.value);
                        }}
                        placeholder="Enter your legal full names"
                        title={!isAdmin ? 'Only an admin can change the user name.' : undefined}
                        className={`${inputClass(fieldErrors.fullName)} ${
                          !isAdmin ? 'pr-9 cursor-not-allowed text-[#0A2A43]/75' : ''
                        }`}
                      />
                      {!isAdmin && (
                        <Lock
                          className="w-3.5 h-3.5 text-[#0A2A43]/50 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    {!isAdmin && (
                      <p className="text-[10px] text-[#0A2A43]/65 mt-1">
                        Only an admin can change the user name.
                      </p>
                    )}
                    {fieldErrors.fullName && (
                      <p className={fieldErrClass}>{fieldErrors.fullName}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="profile-preferred-name" className={labelClass}>
                      Preferred name (optional)
                    </label>
                    <input
                      id="profile-preferred-name"
                      type="text"
                      maxLength={PREFERRED_NAME_MAX_LEN}
                      disabled={saving}
                      value={form.preferredName}
                      onChange={(e) => updateField('preferredName', e.target.value)}
                      placeholder="Enter preferred name"
                      className={inputClass(fieldErrors.preferredName)}
                    />
                  </div>

                  <div>
                    <label htmlFor="profile-dob" className={labelClass}>
                      Date of birth (DD/MM/YYYY) *
                    </label>
                    <input
                      id="profile-dob"
                      type="text"
                      maxLength={DOB_MAX_LEN}
                      disabled={saving}
                      value={form.dateOfBirth}
                      onChange={(e) => updateField('dateOfBirth', e.target.value)}
                      placeholder="DD/MM/YYYY"
                      className={`${inputClass(fieldErrors.dateOfBirth)} font-mono`}
                    />
                    {fieldErrors.dateOfBirth && (
                      <p className={fieldErrClass}>{fieldErrors.dateOfBirth}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="profile-phone-number" className={labelClass}>
                      Phone number *
                    </label>
                    <input
                      id="profile-phone-number"
                      type="tel"
                      maxLength={PHONE_MAX_LEN}
                      disabled={saving}
                      value={form.phoneNumber}
                      onChange={(e) => updateField('phoneNumber', e.target.value)}
                      placeholder="Enter your phone number"
                      className={inputClass(fieldErrors.phoneNumber)}
                    />
                    {fieldErrors.phoneNumber && (
                      <p className={fieldErrClass}>{fieldErrors.phoneNumber}</p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="profile-tax-id" className={labelClass}>
                      Tax information: ID or passport number{' '}
                      {profile.taxIdOrPassport ? '(leave blank to keep saved)' : '*'}
                    </label>
                    <PasswordInput
                      id="profile-tax-id"
                      maxLength={TAX_ID_MAX_LEN}
                      disabled={saving}
                      autoComplete="off"
                      value={taxIdInput}
                      toggleShowLabel="Show ID or passport number"
                      toggleHideLabel="Hide ID or passport number"
                      className={`${inputClass(fieldErrors.taxIdOrPassport)} font-mono pr-10`}
                      onChange={(val) => {
                        setTaxIdInput(val);
                        if (fieldErrors.taxIdOrPassport) {
                          setFieldErrors((prev) => {
                            const next = { ...prev };
                            delete next.taxIdOrPassport;
                            return next;
                          });
                        }
                        if (personalError) setPersonalError(null);
                      }}
                      placeholder={
                        profile.taxIdOrPassport
                          ? `Saved: ${maskTaxId(profile.taxIdOrPassport)} — enter new value only to replace`
                          : 'Enter ID or passport number'
                      }
                    />
                    {profile.taxIdOrPassport && (
                      <p className="text-[10px] text-[#0A2A43]/65 mt-1">
                        Saved value stays masked as{' '}
                        <span className="font-mono font-semibold">
                          {maskTaxId(profile.taxIdOrPassport)}
                        </span>{' '}
                        unless you enter a new one.
                      </p>
                    )}
                    {fieldErrors.taxIdOrPassport && (
                      <p className={fieldErrClass}>{fieldErrors.taxIdOrPassport}</p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="profile-home-address" className={labelClass}>
                      Home address *
                    </label>
                    <input
                      id="profile-home-address"
                      type="text"
                      maxLength={ADDRESS_MAX_LEN}
                      disabled={saving}
                      value={form.homeAddress}
                      onChange={(e) => updateField('homeAddress', e.target.value)}
                      placeholder="Enter street address"
                      className={inputClass(fieldErrors.homeAddress)}
                    />
                    {fieldErrors.homeAddress && (
                      <p className={fieldErrClass}>{fieldErrors.homeAddress}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="profile-city" className={labelClass}>
                      City *
                    </label>
                    <input
                      id="profile-city"
                      type="text"
                      maxLength={CITY_MAX_LEN}
                      disabled={saving}
                      value={form.city}
                      onChange={(e) => updateField('city', e.target.value)}
                      placeholder="Enter city"
                      className={inputClass(fieldErrors.city)}
                    />
                    {fieldErrors.city && <p className={fieldErrClass}>{fieldErrors.city}</p>}
                  </div>

                  <div>
                    <label htmlFor="profile-postcode" className={labelClass}>
                      Postcode *
                    </label>
                    <input
                      id="profile-postcode"
                      type="text"
                      maxLength={POSTCODE_MAX_LEN}
                      disabled={saving}
                      value={form.postcode}
                      onChange={(e) => updateField('postcode', e.target.value)}
                      placeholder="Enter postcode"
                      className={inputClass(fieldErrors.postcode)}
                    />
                    {fieldErrors.postcode && (
                      <p className={fieldErrClass}>{fieldErrors.postcode}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="profile-employment-status" className={labelClass}>
                      Employment status *
                    </label>
                    <select
                      id="profile-employment-status"
                      disabled={saving}
                      value={form.employmentStatus}
                      onChange={(e) => updateField('employmentStatus', e.target.value)}
                      className={inputClass(fieldErrors.employmentStatus)}
                    >
                      {EMPLOYMENT_STATUS_OPTIONS.map((opt) => (
                        <option key={opt || 'blank'} value={opt}>
                          {opt || 'Select employment status'}
                        </option>
                      ))}
                    </select>
                    {fieldErrors.employmentStatus && (
                      <p className={fieldErrClass}>{fieldErrors.employmentStatus}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="profile-industry" className={labelClass}>
                      Industry *
                    </label>
                    <input
                      id="profile-industry"
                      type="text"
                      maxLength={INDUSTRY_MAX_LEN}
                      disabled={saving}
                      value={form.industry}
                      onChange={(e) => updateField('industry', e.target.value)}
                      placeholder="Enter industry"
                      className={inputClass(fieldErrors.industry)}
                    />
                    {fieldErrors.industry && (
                      <p className={fieldErrClass}>{fieldErrors.industry}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="profile-job-role" className={labelClass}>
                      Job role *
                    </label>
                    <input
                      id="profile-job-role"
                      type="text"
                      maxLength={JOB_ROLE_MAX_LEN}
                      disabled={saving}
                      value={form.jobRole}
                      onChange={(e) => updateField('jobRole', e.target.value)}
                      placeholder="Enter job role"
                      className={inputClass(fieldErrors.jobRole)}
                    />
                    {fieldErrors.jobRole && (
                      <p className={fieldErrClass}>{fieldErrors.jobRole}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="profile-email" className={labelClass}>
                      Email *
                    </label>
                    <input
                      id="profile-email"
                      type="email"
                      maxLength={EMAIL_MAX_LEN}
                      disabled={saving}
                      value={form.email}
                      onChange={(e) => updateField('email', e.target.value)}
                      placeholder="Enter your email address"
                      className={inputClass(fieldErrors.email)}
                    />
                    {fieldErrors.email && <p className={fieldErrClass}>{fieldErrors.email}</p>}
                  </div>

                  {isEmailChangedInForm && (
                    <div className="sm:col-span-2 p-3.5 rounded-xl bg-amber-50 border border-amber-300 space-y-2.5">
                      <p className="text-[11px] text-amber-950 leading-relaxed">
                        <strong>Email verification required:</strong> Changing your email sends a
                        verification link to the new address. Your current login email (
                        <strong>{profile.email}</strong>) will stay active until you verify the new
                        one.
                      </p>
                      {!isGoogleOnlyUser ? (
                        <div>
                          <label htmlFor="profile-email-reauth-password" className={labelClass}>
                            Current password (required to change email) *
                          </label>
                          <PasswordInput
                            id="profile-email-reauth-password"
                            disabled={saving}
                            autoComplete="current-password"
                            value={emailReauthPassword}
                            className={`${inputClass(fieldErrors.emailReauthPassword)} pr-10`}
                            onChange={(val) => {
                              setEmailReauthPassword(val);
                              if (fieldErrors.emailReauthPassword) {
                                setFieldErrors((prev) => {
                                  const next = { ...prev };
                                  delete next.emailReauthPassword;
                                  return next;
                                });
                              }
                              if (personalError) setPersonalError(null);
                            }}
                            placeholder="Enter your current password"
                          />
                          {fieldErrors.emailReauthPassword && (
                            <p className={fieldErrClass}>{fieldErrors.emailReauthPassword}</p>
                          )}
                        </div>
                      ) : (
                        <p className="text-[11px] text-amber-900">
                          When you click <strong>Save changes</strong>, you&apos;ll be asked to
                          confirm your identity with Google before the verification link is sent.
                        </p>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2.5 pt-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 py-2.5 px-4 bg-[#0B5CAD] hover:bg-[#0560B0] text-white text-xs font-bold uppercase tracking-wider rounded-full shadow transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>Save changes</span>
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleCancelEdit}
                    className="px-5 py-2.5 bg-[#EAF2FA] hover:bg-[#0B5CAD] text-[#0B5CAD] hover:text-white border border-[#C9DCEE] text-xs font-bold uppercase tracking-wider rounded-full transition-all cursor-pointer disabled:opacity-50"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )
          ) : (
            <div className="space-y-5">
              {/* a) Password Section */}
              <div className="rounded-xl border border-[#C9DCEE] bg-white p-4 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-lg bg-[#EAF2FA] text-[#0B5CAD] border border-[#C9DCEE]">
                      <KeyRound className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0B5CAD]">
                        Password
                      </h3>
                      <p className="text-[11px] text-[#0A2A43]/70">
                        {isGoogleOnlyUser
                          ? 'Managed externally through your Google account'
                          : 'Change your sign-in password after confirming your current one'}
                      </p>
                    </div>
                  </div>
                  {!isGoogleOnlyUser && (
                    <button
                      type="button"
                      onClick={() => {
                        setPasswordFormOpen((prev) => !prev);
                        setPasswordError(null);
                        setPasswordSuccess(null);
                      }}
                      className="px-3.5 py-1.5 rounded-full bg-[#EAF2FA] hover:bg-[#0B5CAD] text-[#0B5CAD] hover:text-white border border-[#C9DCEE] text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
                    >
                      {passwordFormOpen ? 'Cancel' : 'Change Password'}
                    </button>
                  )}
                </div>

                {passwordSuccess && (
                  <div
                    role="status"
                    className="p-3 rounded-lg bg-[#2E9E6B]/10 border border-[#2E9E6B]/40 text-[#1F704B] text-xs font-semibold flex items-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                    <span>{passwordSuccess}</span>
                  </div>
                )}

                {isGoogleOnlyUser ? (
                  <div className="p-3.5 rounded-lg bg-[#EAF2FA] border border-[#C9DCEE] text-xs text-[#0A2A43] space-y-2 leading-relaxed">
                    <p>
                      You signed in with <strong>Google</strong>, so your password is managed
                      directly by Google rather than stored in this app.
                    </p>
                    <a
                      href="https://myaccount.google.com/security"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-bold text-[#0B5CAD] hover:underline"
                    >
                      <span>Manage Google Account Security</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                ) : (
                  passwordFormOpen && (
                    <form onSubmit={handleChangePassword} className="space-y-3 pt-2 border-t border-[#C9DCEE]">
                      {passwordError && (
                        <div
                          role="alert"
                          className="p-3 rounded-lg bg-[#D9534F]/10 border border-[#D9534F]/40 text-[#9E2A27] text-xs font-semibold flex items-center gap-2"
                        >
                          <AlertCircle className="w-4 h-4 flex-shrink-0" />
                          <span>{passwordError}</span>
                        </div>
                      )}

                      <div>
                        <label htmlFor="sec-current-password" className={labelClass}>
                          Current password *
                        </label>
                        <PasswordInput
                          id="sec-current-password"
                          required
                          disabled={passwordSaving}
                          autoComplete="current-password"
                          value={currentPassword}
                          onChange={setCurrentPassword}
                          placeholder="Enter your current password"
                        />
                      </div>

                      <div>
                        <label htmlFor="sec-new-password" className={labelClass}>
                          New password *
                        </label>
                        <PasswordInput
                          id="sec-new-password"
                          required
                          minLength={6}
                          disabled={passwordSaving}
                          autoComplete="new-password"
                          value={newPassword}
                          onChange={setNewPassword}
                          placeholder="Enter new password (min. 6 characters)"
                        />
                      </div>

                      <div>
                        <label htmlFor="sec-confirm-new-password" className={labelClass}>
                          Confirm new password *
                        </label>
                        <PasswordInput
                          id="sec-confirm-new-password"
                          required
                          minLength={6}
                          disabled={passwordSaving}
                          autoComplete="new-password"
                          value={confirmNewPassword}
                          onChange={setConfirmNewPassword}
                          placeholder="Re-enter new password"
                        />
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="submit"
                          disabled={passwordSaving}
                          className="py-2 px-5 bg-[#0B5CAD] hover:bg-[#0560B0] text-white text-xs font-bold uppercase tracking-wider rounded-full shadow flex items-center gap-2 cursor-pointer disabled:opacity-60"
                        >
                          {passwordSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                          <span>Update Password</span>
                        </button>
                      </div>
                    </form>
                  )
                )}
              </div>

              {/* b) Secure your account Section */}
              <div className="rounded-xl border-2 border-[#D9534F]/40 bg-[#D9534F]/5 p-4 space-y-3">
                <div className="flex items-start gap-2.5">
                  <div className="p-2 rounded-lg bg-[#D9534F]/15 text-[#9E2A27] flex-shrink-0">
                    <ShieldAlert className="w-4 h-4" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#9E2A27]">
                      Secure your account
                    </h3>
                    <p className="text-xs text-[#0A2A43] font-medium">
                      Use this if your phone is stolen or you see a suspicious transaction.
                    </p>
                  </div>
                </div>

                <ul className="text-xs text-[#0A2A43]/90 space-y-1.5 pl-5 list-disc leading-relaxed">
                  <li>You&apos;ll reset your password (a reset link is emailed for email/password accounts).</li>
                  <li>We&apos;ll log you out of all devices (your current session ends immediately, and Firestore Security Rules block all existing sessions from accessing account data right away).</li>
                  <li>Pending transfers will be cancelled automatically.</li>
                  <li>Your cards will be suspended.</li>
                  <li>You&apos;ll need ID verification to log in again (an administrator must approve reactivation).</li>
                </ul>

                <p className="text-[11px] text-[#0A2A43]/70 bg-white/80 border border-[#D9534F]/25 rounded-lg p-2.5 leading-relaxed">
                  <strong>Technical note:</strong> Forcibly revoking sign-in tokens on other
                  devices requires server-side Firebase Admin code, so this client action immediately
                  blocks all data access across every session via Firestore Security Rules and locks
                  your account to <strong>verification required</strong>.
                </p>

                {secureError && (
                  <div
                    role="alert"
                    className="p-3 rounded-lg bg-white border border-[#D9534F]/50 text-[#9E2A27] text-xs font-semibold flex items-center gap-2"
                  >
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{secureError}</span>
                  </div>
                )}

                {!confirmSecureOpen ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSecureError(null);
                      setConfirmSecureOpen(true);
                    }}
                    className="w-full sm:w-auto px-5 py-2.5 bg-[#D9534F] hover:bg-[#B93A36] text-white text-xs font-bold uppercase tracking-wider rounded-full shadow flex items-center justify-center gap-2 cursor-pointer transition-colors"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Secure account</span>
                  </button>
                ) : (
                  <div className="p-4 rounded-xl bg-white border-2 border-[#D9534F] space-y-3">
                    <p className="text-xs font-bold text-[#9E2A27] leading-relaxed">
                      Confirm emergency account lock: this will immediately cancel all pending
                      transfers, mark your cards suspended, block access to your account data across
                      all sessions, send a password reset email (if applicable), and sign you out
                      until an administrator approves verification.
                    </p>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        disabled={securingAccount}
                        onClick={() => void handleConfirmSecureAccount()}
                        className="px-5 py-2 bg-[#D9534F] hover:bg-[#B93A36] text-white text-xs font-bold uppercase tracking-wider rounded-full shadow flex items-center gap-2 cursor-pointer disabled:opacity-60"
                      >
                        {securingAccount ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Lock className="w-3.5 h-3.5" />
                        )}
                        <span>
                          {securingAccount ? 'Securing Account...' : 'Confirm & Secure Account'}
                        </span>
                      </button>
                      <button
                        type="button"
                        disabled={securingAccount}
                        onClick={() => setConfirmSecureOpen(false)}
                        className="px-4 py-2 bg-[#EAF2FA] hover:bg-[#0B5CAD] text-[#0B5CAD] hover:text-white border border-[#C9DCEE] text-xs font-bold uppercase tracking-wider rounded-full cursor-pointer disabled:opacity-50"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
