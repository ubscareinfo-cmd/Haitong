import React, { useEffect, useMemo, useState } from 'react';
import {
  ShieldCheck,
  Search,
  Users,
  CheckCircle2,
  XCircle,
  Edit3,
  ArrowLeft,
  LogOut,
  Loader2,
  AlertCircle,
  X,
  Lock,
  MailCheck,
  RefreshCw,
  Eye,
  ShieldAlert,
  Wallet,
  Mail,
  Pencil,
  Check,
} from 'lucide-react';
import { HaitongLogo } from './HaitongLogo';
import { PasswordInput } from './PasswordInput';
import { useAuth } from '../context/AuthContext';
import { ASSET_ACCOUNTS } from '../data/dashboardData';
import {
  adminSetUserStatus,
  adminUpdateAccountBalance,
  adminUpdateUserProfile,
  getUserAccounts,
  listAllUsers,
  PersonalInfoInput,
} from '../lib/firestoreService';
import { BankAccount, UserProfile, UserStatus } from '../types';
import {
  ADDRESS_MAX_LEN,
  ADMIN_EMAIL,
  CITIZENSHIP_MAX_LEN,
  CITY_MAX_LEN,
  COUNTRY_MAX_LEN,
  DOB_MAX_LEN,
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

interface AdminDashboardProps {
  onNavigateHome: () => void;
  onOpenSignIn: () => void;
}

function buildPersonalForm(user: UserProfile): PersonalInfoInput {
  return {
    countryOfResidence: user.countryOfResidence,
    citizenship: user.citizenship,
    fullName: user.fullName,
    preferredName: user.preferredName,
    dateOfBirth: user.dateOfBirth,
    phoneNumber: user.phoneNumber,
    taxIdOrPassport: user.taxIdOrPassport,
    homeAddress: user.homeAddress,
    city: user.city,
    postcode: user.postcode,
    employmentStatus: user.employmentStatus,
    industry: user.industry,
    jobRole: user.jobRole,
  };
}

function formatUsd(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0);
}

function friendlyAdminAuthError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: string }).code)
      : '';
  switch (code) {
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/user-disabled':
      return 'This account has been disabled in Firebase Authentication.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Invalid email or password.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in popup was closed before completing.';
    case 'auth/popup-blocked':
      return 'Your browser blocked the Google sign-in popup. Please allow popups and try again.';
    case 'auth/unauthorized-domain':
      return 'This domain is not authorized in Firebase Authentication. Add it under Authentication → Settings → Authorized domains.';
    case 'auth/operation-not-allowed':
      return 'This sign-in method is not enabled yet in Firebase Console → Authentication → Sign-in method.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.';
    default:
      return err instanceof Error ? err.message : 'Sign-in failed. Please try again.';
  }
}

function extractAccessErrorReason(err: unknown, fallback: string): string {
  if (!(err instanceof Error) || !err.message) return fallback;
  try {
    const parsed = JSON.parse(err.message) as {
      error?: string;
      operationType?: string;
      path?: string | null;
      authInfo?: { email?: string | null; emailVerified?: boolean | null };
    };
    if (parsed && typeof parsed.error === 'string') {
      const authSummary = parsed.authInfo?.email
        ? ` Signed in as ${parsed.authInfo.email} (email verified: ${parsed.authInfo.emailVerified ? 'yes' : 'no'}).`
        : '';
      const opSummary =
        parsed.operationType && parsed.path
          ? ` [${parsed.operationType} on ${parsed.path}]`
          : '';
      return `Access refused by Firestore: ${parsed.error}.${authSummary}${opSummary}`;
    }
  } catch {
    // Not a JSON-wrapped Firestore error
  }
  return err.message || fallback;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  onNavigateHome,
}) => {
  const {
    user,
    authReady,
    emailVerified,
    isAdmin,
    signInWithEmail,
    signInWithGoogle,
    sendResetPasswordEmail,
    logout,
    sendVerificationEmail,
    refreshAuthUser,
  } = useAuth();

  // Dedicated Admin Login form state (when signed out)
  const [loginEmail, setLoginEmail] = useState(ADMIN_EMAIL);
  const [loginPassword, setLoginPassword] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginInfo, setLoginInfo] = useState<string | null>(null);

  // User directory state
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | UserStatus>('all');

  // Selected user Full Profile modal state (read-only + inline Edit)
  const [viewingUser, setViewingUser] = useState<UserProfile | null>(null);
  const [userAccounts, setUserAccounts] = useState<BankAccount[]>([]);
  const [loadingAccounts, setLoadingAccounts] = useState(false);
  const [accountsError, setAccountsError] = useState<string | null>(null);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editForm, setEditForm] = useState<PersonalInfoInput | null>(null);
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [profileNotice, setProfileNotice] = useState<string | null>(null);

  const [statusBusyUid, setStatusBusyUid] = useState<string | null>(null);
  const [feedbackBanner, setFeedbackBanner] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [verifyBusy, setVerifyBusy] = useState(false);

  // Role test-mode switcher (ONLY effective when verified admin help@bevan.legal is signed in)
  const [viewMode, setViewMode] = useState<'admin' | 'user'>('admin');
  const effectiveRole: 'admin' | 'user' = isAdmin ? viewMode : 'user';
  const canEditAsAdmin = effectiveRole === 'admin';

  // Inline account balance editing state (admin only)
  const [editingAccountId, setEditingAccountId] = useState<string | null>(null);
  const [balanceInput, setBalanceInput] = useState('');
  const [balanceSaving, setBalanceSaving] = useState(false);
  const [balanceError, setBalanceError] = useState<string | null>(null);
  const [balanceSuccess, setBalanceSuccess] = useState<string | null>(null);

  const fetchUsers = async () => {
    setLoadingUsers(true);
    setLoadError(null);
    try {
      const list = await listAllUsers();
      setUsers(list);
    } catch (err) {
      setLoadError(
        extractAccessErrorReason(
          err,
          'Unable to load user directory. Make sure Firestore rules are deployed and your email is verified.'
        )
      );
    } finally {
      setLoadingUsers(false);
    }
  };

  useEffect(() => {
    if (authReady && isAdmin) {
      void fetchUsers();
    }
  }, [authReady, isAdmin]);

  const loadAccountsForUser = async (uid: string) => {
    setLoadingAccounts(true);
    setAccountsError(null);
    setUserAccounts([]);
    try {
      const accounts = await getUserAccounts(uid);
      setUserAccounts(accounts);
    } catch (err) {
      setAccountsError(
        extractAccessErrorReason(err, 'Unable to load account balances for this user.')
      );
    } finally {
      setLoadingAccounts(false);
    }
  };

  const openUserProfile = (target: UserProfile, startInEdit = false) => {
    setViewingUser(target);
    setIsEditingProfile(startInEdit);
    setEditForm(buildPersonalForm(target));
    setEditError(null);
    setProfileNotice(null);
    setEditingAccountId(null);
    setBalanceInput('');
    setBalanceError(null);
    setBalanceSuccess(null);
    void loadAccountsForUser(target.uid);
  };

  const closeUserProfile = () => {
    if (editSaving || balanceSaving) return;
    setViewingUser(null);
    setIsEditingProfile(false);
    setEditForm(null);
    setEditError(null);
    setProfileNotice(null);
    setUserAccounts([]);
    setAccountsError(null);
    setEditingAccountId(null);
    setBalanceInput('');
    setBalanceError(null);
    setBalanceSuccess(null);
  };

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return users.filter((u) => {
      if (statusFilter !== 'all' && u.status !== statusFilter) return false;
      if (!q) return true;
      return (
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.phoneNumber.toLowerCase().includes(q) ||
        u.status.toLowerCase().includes(q)
      );
    });
  }, [users, searchQuery, statusFilter]);

  const stats = useMemo(() => {
    const total = users.length;
    const active = users.filter((u) => u.status === 'active').length;
    const verificationRequired = users.filter((u) => u.status === 'verification_required').length;
    const deactivated = users.filter((u) => u.status === 'deactivated').length;
    return { total, active, verificationRequired, deactivated };
  }, [users]);

  const displayedAccounts = useMemo<BankAccount[]>(() => {
    const byId = new Map<string, BankAccount>();
    for (const acc of userAccounts) {
      byId.set(acc.id, acc);
    }
    return ASSET_ACCOUNTS.map((template, index) => {
      const existing = byId.get(template.id);
      if (existing) return existing;
      return {
        ...template,
        balance: 0,
        order: index,
      };
    });
  }, [userAccounts]);

  const totalUserBalance = useMemo(
    () =>
      displayedAccounts.reduce(
        (sum, acc) => sum + (Number.isFinite(acc.balance) ? acc.balance : 0),
        0
      ),
    [displayedAccounts]
  );

  const handleStartEditBalance = (acc: BankAccount) => {
    if (!canEditAsAdmin) {
      setBalanceError('403 Forbidden: Only an admin can edit account balances.');
      return;
    }
    setEditingAccountId(acc.id);
    setBalanceInput(String(Number.isFinite(acc.balance) ? acc.balance : 0));
    setBalanceError(null);
    setBalanceSuccess(null);
  };

  const handleCancelEditBalance = () => {
    if (balanceSaving) return;
    setEditingAccountId(null);
    setBalanceInput('');
    setBalanceError(null);
  };

  const handleSaveBalance = async (acc: BankAccount) => {
    if (!viewingUser) return;
    if (!canEditAsAdmin) {
      setBalanceError('403 Forbidden: Only an admin can edit account balances.');
      return;
    }
    const cleaned = balanceInput.trim().replace(/[$,\s]/g, '');
    const parsed = Number(cleaned);
    if (!cleaned || !Number.isFinite(parsed) || parsed < 0) {
      setBalanceError('Please enter a valid non-negative balance amount.');
      return;
    }
    setBalanceSaving(true);
    setBalanceError(null);
    setBalanceSuccess(null);
    try {
      const updated = await adminUpdateAccountBalance(viewingUser.uid, acc.id, parsed);
      setUserAccounts((prev) => {
        const exists = prev.some((a) => a.id === updated.id);
        if (exists) {
          return prev.map((a) => (a.id === updated.id ? updated : a));
        }
        return [...prev, updated];
      });
      setEditingAccountId(null);
      setBalanceInput('');
      setBalanceSuccess(`${acc.name} balance updated to ${formatUsd(updated.balance)}.`);
    } catch (err) {
      setBalanceError(
        extractAccessErrorReason(
          err,
          'Failed to update balance. Only a verified administrator can change balances.'
        )
      );
    } finally {
      setBalanceSaving(false);
    }
  };

  // Admin Login handlers
  const handleAdminEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginInfo(null);

    const emailErr = validateEmail(loginEmail);
    if (emailErr) {
      setLoginError(emailErr);
      return;
    }
    if (!loginPassword) {
      setLoginError('Please enter your password.');
      return;
    }

    setLoginBusy(true);
    try {
      await signInWithEmail(loginEmail, loginPassword);
      setLoginPassword('');
    } catch (err) {
      setLoginError(friendlyAdminAuthError(err));
    } finally {
      setLoginBusy(false);
    }
  };

  const handleAdminGoogleLogin = async () => {
    setLoginError(null);
    setLoginInfo(null);
    setLoginBusy(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setLoginError(friendlyAdminAuthError(err));
    } finally {
      setLoginBusy(false);
    }
  };

  const handleAdminForgotPassword = async () => {
    setLoginError(null);
    setLoginInfo(null);
    const emailErr = validateEmail(loginEmail);
    if (emailErr) {
      setLoginError('Enter your administrator email address first to receive a reset link.');
      return;
    }
    setLoginBusy(true);
    try {
      await sendResetPasswordEmail(loginEmail);
      setLoginInfo(`Password reset link sent to ${loginEmail.trim()}. Check your inbox and spam folder.`);
    } catch (err) {
      setLoginError(friendlyAdminAuthError(err));
    } finally {
      setLoginBusy(false);
    }
  };

  // Profile Edit handlers
  const handleStartEditProfile = () => {
    if (!viewingUser) return;
    setEditForm(buildPersonalForm(viewingUser));
    setEditError(null);
    setProfileNotice(null);
    setIsEditingProfile(true);
  };

  const handleCancelEditProfile = () => {
    if (!viewingUser) return;
    setEditForm(buildPersonalForm(viewingUser));
    setEditError(null);
    setIsEditingProfile(false);
  };

  const updateEditField = <K extends keyof PersonalInfoInput>(
    key: K,
    value: PersonalInfoInput[K]
  ) => {
    setEditForm((prev) => (prev ? { ...prev, [key]: value } : prev));
    if (editError) setEditError(null);
    if (profileNotice) setProfileNotice(null);
  };

  const handleSaveProfileEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!viewingUser || !editForm) return;
    setEditError(null);
    setProfileNotice(null);

    if (canEditAsAdmin) {
      const nameErr = validateFullName(editForm.fullName);
      if (nameErr) {
        setEditError(nameErr);
        return;
      }
    }
    if (editForm.dateOfBirth.trim()) {
      const dobErr = validateDateOfBirth(editForm.dateOfBirth);
      if (dobErr) {
        setEditError(dobErr);
        return;
      }
    }
    if (editForm.phoneNumber.trim()) {
      const phoneErr = validatePhoneNumber(editForm.phoneNumber);
      if (phoneErr) {
        setEditError(phoneErr);
        return;
      }
    }
    if (editForm.taxIdOrPassport.trim()) {
      const taxErr = validateTaxId(editForm.taxIdOrPassport);
      if (taxErr) {
        setEditError(taxErr);
        return;
      }
    }

    const keys = Object.keys(editForm) as (keyof PersonalInfoInput)[];
    const changedPatch: Partial<PersonalInfoInput> = {};
    for (const key of keys) {
      if (key === 'fullName' && !canEditAsAdmin) continue;
      const nextVal = editForm[key].trim();
      const prevVal = (viewingUser[key] || '').trim();
      if (nextVal !== prevVal) {
        changedPatch[key] = nextVal;
      }
    }

    if (Object.keys(changedPatch).length === 0) {
      setIsEditingProfile(false);
      setProfileNotice('No changes were needed.');
      return;
    }

    setEditSaving(true);
    try {
      await adminUpdateUserProfile(viewingUser.uid, changedPatch);
      const updatedUser: UserProfile = {
        ...viewingUser,
        ...changedPatch,
        updatedAt: new Date().toISOString(),
      };
      setViewingUser(updatedUser);
      setUsers((prev) => prev.map((u) => (u.uid === viewingUser.uid ? updatedUser : u)));
      setIsEditingProfile(false);
      setProfileNotice('User profile updated successfully.');
      setFeedbackBanner({
        type: 'success',
        text: `Updated profile for ${viewingUser.email}.`,
      });
    } catch (err) {
      setEditError(
        extractAccessErrorReason(
          err,
          'Failed to save changes. Please verify your admin permissions and try again.'
        )
      );
    } finally {
      setEditSaving(false);
    }
  };

  const handleSetStatus = async (target: UserProfile, nextStatus: UserStatus) => {
    const nextCardsSuspended =
      nextStatus === 'active'
        ? false
        : nextStatus === 'verification_required'
          ? true
          : target.cardsSuspended;
    setStatusBusyUid(target.uid);
    setFeedbackBanner(null);
    setProfileNotice(null);
    try {
      await adminSetUserStatus(target.uid, nextStatus, nextCardsSuspended);
      setUsers((prev) =>
        prev.map((u) =>
          u.uid === target.uid
            ? {
                ...u,
                status: nextStatus,
                cardsSuspended: nextCardsSuspended,
                updatedAt: new Date().toISOString(),
              }
            : u
        )
      );
      if (viewingUser?.uid === target.uid) {
        setViewingUser((prev) =>
          prev
            ? {
                ...prev,
                status: nextStatus,
                cardsSuspended: nextCardsSuspended,
                updatedAt: new Date().toISOString(),
              }
            : null
        );
      }
      const actionLabel =
        nextStatus === 'active'
          ? target.status === 'verification_required'
            ? 'approved and unlocked'
            : 'reactivated'
          : nextStatus === 'verification_required'
            ? 'locked for verification'
            : 'deactivated';
      const msg = `${target.fullName || target.email} has been ${actionLabel}.`;
      setFeedbackBanner({ type: 'success', text: msg });
      if (viewingUser?.uid === target.uid) {
        setProfileNotice(msg);
      }
    } catch (err) {
      const msg = extractAccessErrorReason(err, `Could not update status for ${target.email}.`);
      setFeedbackBanner({ type: 'error', text: msg });
      if (viewingUser?.uid === target.uid) {
        setEditError(msg);
      }
    } finally {
      setStatusBusyUid(null);
    }
  };

  // --- Loading Gate ---
  if (!authReady) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#6FA3D2] to-[#8FB5DA] flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl border border-[#C9DCEE] shadow-xl px-8 py-6 flex items-center gap-3 text-sm font-bold text-[#0B5CAD]">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>Checking administrator access...</span>
        </div>
      </div>
    );
  }

  // --- Dedicated Admin Login Screen (Google + Email/Password, no hardcoded password) ---
  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#6FA3D2] to-[#8FB5DA] flex flex-col font-sans text-[#0A2A43]">
        <header className="bg-gradient-to-b from-[#0560B0] to-[#1668B5] text-white border-b border-white/20 shadow-md">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <HaitongLogo variant="light" showTagline={false} />
              <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#EAF2FA] border-l border-white/25 pl-3">
                <ShieldCheck className="w-3.5 h-3.5 text-[#4DC3C0]" />
                Admin Login
              </span>
            </div>
            <button
              type="button"
              onClick={onNavigateHome}
              className="flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider bg-white text-[#0B5CAD] hover:bg-[#0B5CAD] hover:text-white border border-white transition-all cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Home</span>
            </button>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#C9DCEE] shadow-2xl max-w-md w-full overflow-hidden">
            <div className="bg-gradient-to-b from-[#0560B0] to-[#1668B5] text-white px-6 py-5 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/15 border border-white/25 flex items-center justify-center flex-shrink-0">
                <ShieldCheck className="w-5 h-5 text-[#4DC3C0]" />
              </div>
              <div>
                <h1 className="text-base font-extrabold uppercase tracking-wider">
                  Admin Login
                </h1>
                <p className="text-[11px] text-[#EAF2FA]/85">
                  Verified administrator access only ({ADMIN_EMAIL})
                </p>
              </div>
            </div>

            <div className="p-6 space-y-4">
              {loginError && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-[#D9534F]/10 border border-[#D9534F]/40 text-[#9E2A27] text-xs font-semibold flex items-start gap-2"
                >
                  <AlertCircle className="w-4 h-4 text-[#D9534F] flex-shrink-0 mt-0.5" />
                  <span>{loginError}</span>
                </div>
              )}

              {loginInfo && (
                <div
                  role="status"
                  className="p-3 rounded-lg bg-[#2E9E6B]/10 border border-[#2E9E6B]/40 text-[#1F704B] text-xs font-semibold flex items-start gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#2E9E6B] flex-shrink-0 mt-0.5" />
                  <span>{loginInfo}</span>
                </div>
              )}

              <button
                type="button"
                disabled={loginBusy}
                onClick={handleAdminGoogleLogin}
                className="w-full py-2.5 px-4 bg-white hover:bg-[#EAF2FA] text-[#0A2A43] border border-[#C9DCEE] hover:border-[#0B5CAD] text-xs font-bold rounded-full shadow-xs transition-all flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-60"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4 flex-shrink-0" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.49 12.27c0-.8-.07-1.57-.2-2.3H12v4.36h6.44a5.51 5.51 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.57-5.15 3.57-8.68z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.07 7.93-2.9l-3.87-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.3v3.1A12 12 0 0 0 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.29 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.3a12 12 0 0 0 0 10.8l3.99-3.1z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.3 6.6l3.99 3.1C6.23 6.86 8.88 4.75 12 4.75z"
                  />
                </svg>
                <span>Sign in with Google</span>
              </button>

              <div className="flex items-center gap-3 text-[10px] font-bold uppercase tracking-wider text-[#0A2A43]/50">
                <span className="flex-1 h-px bg-[#C9DCEE]" />
                <span>or with email</span>
                <span className="flex-1 h-px bg-[#C9DCEE]" />
              </div>

              <form onSubmit={handleAdminEmailLogin} className="space-y-3.5">
                <div>
                  <label
                    htmlFor="admin-login-email"
                    className="text-xs font-bold text-[#0A2A43] block mb-1"
                  >
                    Administrator Email
                  </label>
                  <div className="relative">
                    <input
                      id="admin-login-email"
                      type="email"
                      required
                      disabled={loginBusy}
                      value={loginEmail}
                      onChange={(e) => {
                        setLoginEmail(e.target.value);
                        if (loginError) setLoginError(null);
                      }}
                      placeholder={ADMIN_EMAIL}
                      className="w-full px-3.5 py-2.5 text-xs text-[#0A2A43] border border-[#C9DCEE] rounded-lg focus:ring-2 focus:ring-[#0B5CAD] focus:outline-none pr-10 bg-white disabled:bg-[#EAF2FA]/60"
                    />
                    <Mail className="w-4 h-4 text-[#0B5CAD]/60 absolute right-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="admin-login-password"
                    className="text-xs font-bold text-[#0A2A43] block mb-1"
                  >
                    Password
                  </label>
                  <PasswordInput
                    id="admin-login-password"
                    required
                    disabled={loginBusy}
                    autoComplete="current-password"
                    value={loginPassword}
                    onChange={(val) => {
                      setLoginPassword(val);
                      if (loginError) setLoginError(null);
                    }}
                    placeholder="Enter administrator password"
                  />
                </div>

                <div className="flex items-center justify-end text-xs">
                  <button
                    type="button"
                    disabled={loginBusy}
                    onClick={() => void handleAdminForgotPassword()}
                    className="text-[#0B5CAD] font-semibold hover:underline cursor-pointer disabled:opacity-50"
                  >
                    Forgot password?
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={loginBusy}
                  className="w-full py-2.5 px-4 bg-[#0B5CAD] hover:bg-[#0560B0] text-white text-xs font-bold uppercase tracking-wider rounded-full shadow flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {loginBusy ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Lock className="w-3.5 h-3.5" />
                  )}
                  <span>{loginBusy ? 'Signing In...' : 'Sign In to Admin Dashboard'}</span>
                </button>
              </form>

              <p className="text-[11px] text-[#0A2A43]/65 text-center leading-relaxed pt-1 border-t border-[#C9DCEE]">
                Access is strictly restricted to verified <strong>{ADMIN_EMAIL}</strong> via
                Firebase Authentication and Firestore Security Rules.
              </p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // --- Signed in as help@bevan.legal but email NOT verified yet ---
  const isUnverifiedAdminEmail =
    Boolean(user.email && user.email.trim().toLowerCase() === ADMIN_EMAIL) && !emailVerified;

  if (isUnverifiedAdminEmail) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#6FA3D2] to-[#8FB5DA] flex flex-col font-sans text-[#0A2A43]">
        <header className="bg-gradient-to-b from-[#0560B0] to-[#1668B5] text-white border-b border-white/20 shadow-md">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4">
            <HaitongLogo variant="light" showTagline={false} />
            <button
              type="button"
              onClick={() => void logout()}
              className="flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider bg-white text-[#0B5CAD] hover:bg-[#0B5CAD] hover:text-white border border-white transition-all cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </header>
        <main className="flex-1 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-amber-300 shadow-2xl max-w-md w-full p-8 text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-amber-50 text-amber-700 border border-amber-300 flex items-center justify-center mx-auto">
              <MailCheck className="w-7 h-7" />
            </div>
            <h1 className="text-xl font-extrabold text-[#0B5CAD] uppercase tracking-tight">
              Access Refused — Email Not Verified
            </h1>
            <p className="text-xs text-[#0A2A43]/80 leading-relaxed">
              <strong>Reason:</strong> Your administrator email (<strong>{ADMIN_EMAIL}</strong>)
              has not been verified yet. Both the app and Firestore Security Rules require a
              verified email before granting Admin Dashboard access.
            </p>
            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                disabled={verifyBusy}
                onClick={async () => {
                  setVerifyBusy(true);
                  try {
                    const ok = await refreshAuthUser();
                    if (!ok) {
                      setFeedbackBanner({
                        type: 'error',
                        text: 'Email not verified yet. Please click the verification link in your inbox.',
                      });
                    }
                  } catch (err) {
                    setFeedbackBanner({
                      type: 'error',
                      text: extractAccessErrorReason(
                        err,
                        'Could not refresh your verification status. Please try again.'
                      ),
                    });
                  } finally {
                    setVerifyBusy(false);
                  }
                }}
                className="w-full py-2.5 px-4 bg-[#0B5CAD] hover:bg-[#0560B0] text-white text-xs font-bold uppercase tracking-wider rounded-full shadow flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {verifyBusy ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="w-3.5 h-3.5" />
                )}
                <span>I&apos;ve Verified My Email</span>
              </button>
              <button
                type="button"
                disabled={verifyBusy}
                onClick={async () => {
                  setVerifyBusy(true);
                  try {
                    await sendVerificationEmail();
                    setFeedbackBanner({
                      type: 'success',
                      text: 'Verification email resent. Check your inbox and spam folder.',
                    });
                  } catch (err) {
                    setFeedbackBanner({
                      type: 'error',
                      text: extractAccessErrorReason(
                        err,
                        'Could not resend verification email. Please wait a moment and try again.'
                      ),
                    });
                  } finally {
                    setVerifyBusy(false);
                  }
                }}
                className="w-full py-2.5 px-4 bg-white hover:bg-[#EAF2FA] text-[#0B5CAD] border border-[#0B5CAD] text-xs font-bold uppercase tracking-wider rounded-full cursor-pointer disabled:opacity-60"
              >
                Resend Verification Email
              </button>
            </div>
            {feedbackBanner && (
              <p
                className={`text-xs font-semibold ${
                  feedbackBanner.type === 'success' ? 'text-[#1F704B]' : 'text-[#9E2A27]'
                }`}
              >
                {feedbackBanner.text}
              </p>
            )}
          </div>
        </main>
      </div>
    );
  }

  // --- Non-admin Access Refused Gate ---
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#6FA3D2] to-[#8FB5DA] flex flex-col font-sans text-[#0A2A43]">
        <header className="bg-gradient-to-b from-[#0560B0] to-[#1668B5] text-white border-b border-white/20 shadow-md">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4">
            <HaitongLogo variant="light" showTagline={false} />
            <button
              type="button"
              onClick={onNavigateHome}
              className="flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider bg-white text-[#0B5CAD] hover:bg-[#0B5CAD] hover:text-white border border-white transition-all cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Dashboard</span>
            </button>
          </div>
        </header>
        <main className="flex-1 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#D9534F]/40 shadow-2xl max-w-md w-full p-8 text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-[#D9534F]/10 text-[#D9534F] border border-[#D9534F]/30 flex items-center justify-center mx-auto">
              <AlertCircle className="w-7 h-7" />
            </div>
            <h1 className="text-xl font-extrabold text-[#0B5CAD] uppercase tracking-tight">
              Access Refused
            </h1>
            <p className="text-xs text-[#0A2A43]/80 leading-relaxed">
              <strong>Reason:</strong> Only the verified administrator account (
              <strong>{ADMIN_EMAIL}</strong>) is allowed to open the Admin Dashboard. You are
              currently signed in as <strong>{user.email}</strong>
              {!emailVerified ? ' (and your email is not verified).' : '.'}
            </p>
            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <button
                type="button"
                onClick={onNavigateHome}
                className="flex-1 py-2.5 px-4 bg-[#0B5CAD] hover:bg-[#0560B0] text-white text-xs font-bold uppercase tracking-wider rounded-full shadow cursor-pointer"
              >
                Return to Dashboard
              </button>
              <button
                type="button"
                onClick={() => void logout()}
                className="py-2.5 px-4 bg-white hover:bg-[#EAF2FA] text-[#0B5CAD] border border-[#0B5CAD] text-xs font-bold uppercase tracking-wider rounded-full cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const inputClass =
    'w-full px-3.5 py-2 text-xs text-[#0A2A43] border border-[#C9DCEE] rounded-lg focus:ring-2 focus:ring-[#0B5CAD] focus:outline-none bg-white disabled:bg-[#EAF2FA]/60';
  const labelClass = 'text-[10px] font-bold uppercase tracking-wider text-[#0B5CAD] block mb-1';

  // --- Verified Admin View ---
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#6FA3D2] to-[#8FB5DA] text-[#0A2A43] flex flex-col font-sans">
      <header className="sticky top-0 z-40 bg-gradient-to-b from-[#0560B0] to-[#1668B5] text-white border-b border-white/20 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <HaitongLogo variant="light" showTagline={false} />
            <div className="hidden sm:flex items-center gap-2 pl-4 border-l border-white/25">
              <ShieldCheck className="w-4 h-4 text-[#4DC3C0]" />
              <span className="text-[11px] uppercase tracking-wider font-bold text-[#EAF2FA]">
                Admin Dashboard
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#4DC3C0] text-[#0A2A43]">
                {user.email}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div
              role="group"
              aria-label="Role view mode switcher"
              className="inline-flex items-center rounded-full bg-white/15 border border-white/30 p-0.5"
              title="Test Admin and Standard User permission views"
            >
              <button
                type="button"
                onClick={() => setViewMode('admin')}
                className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  effectiveRole === 'admin'
                    ? 'bg-white text-[#0B5CAD] shadow-xs'
                    : 'text-white/90 hover:text-white'
                }`}
              >
                Admin
              </button>
              <button
                type="button"
                onClick={() => {
                  setViewMode('user');
                  setEditingAccountId(null);
                  setBalanceInput('');
                  setBalanceError(null);
                  setBalanceSuccess(null);
                }}
                className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  effectiveRole === 'user'
                    ? 'bg-white text-[#0B5CAD] shadow-xs'
                    : 'text-white/90 hover:text-white'
                }`}
              >
                User
              </button>
            </div>
            <button
              type="button"
              onClick={onNavigateHome}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider bg-white/15 hover:bg-white text-white hover:text-[#0B5CAD] border border-white/30 transition-all cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Client Dashboard</span>
            </button>
            <button
              type="button"
              onClick={() => void logout()}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider bg-white hover:bg-[#0B5CAD] text-[#0B5CAD] hover:text-white border border-white transition-all cursor-pointer shadow-sm"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-6">
        {/* KPI Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl border border-[#C9DCEE] p-5 shadow-md">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#0B5CAD]">
              Total Registered Users
            </span>
            <div className="text-3xl font-extrabold font-mono text-[#0B5CAD] mt-1">
              {stats.total}
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-[#C9DCEE] p-5 shadow-md">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#1F704B]">
              Active Accounts
            </span>
            <div className="text-3xl font-extrabold font-mono text-[#2E9E6B] mt-1">
              {stats.active}
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-amber-300 p-5 shadow-md">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
              Verification Required
            </span>
            <div className="text-3xl font-extrabold font-mono text-amber-700 mt-1">
              {stats.verificationRequired}
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-[#C9DCEE] p-5 shadow-md">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#9E2A27]">
              Deactivated Accounts
            </span>
            <div className="text-3xl font-extrabold font-mono text-[#D9534F] mt-1">
              {stats.deactivated}
            </div>
          </div>
        </div>

        {/* Users Table Panel */}
        <section className="bg-white rounded-2xl border border-[#C9DCEE] shadow-md p-5 sm:p-6 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-[#EAF2FA] text-[#0B5CAD] border border-[#C9DCEE]">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <h1 className="text-base font-extrabold text-[#0B5CAD] uppercase tracking-wider">
                  User Directory
                </h1>
                <p className="text-xs text-[#0A2A43]/70">
                  Click any user row to view full profile, {canEditAsAdmin ? 'editable balances' : 'read-only balances'}, and edit or manage account status
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <Search className="w-4 h-4 text-[#0B5CAD]/60 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search name, email, or phone..."
                  className="pl-9 pr-3 py-2 text-xs text-[#0A2A43] border border-[#C9DCEE] rounded-full focus:ring-2 focus:ring-[#0B5CAD] focus:outline-none bg-white w-64"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'all' | UserStatus)}
                aria-label="Filter users by status"
                className="px-3.5 py-2 text-xs font-bold text-[#0A2A43] border border-[#C9DCEE] rounded-full focus:ring-2 focus:ring-[#0B5CAD] focus:outline-none bg-white"
              >
                <option value="all">All Statuses</option>
                <option value="active">Active Only</option>
                <option value="verification_required">Verification Required</option>
                <option value="deactivated">Deactivated Only</option>
              </select>

              <button
                type="button"
                onClick={() => void fetchUsers()}
                disabled={loadingUsers}
                className="px-4 py-2 rounded-full bg-[#EAF2FA] hover:bg-[#0B5CAD] text-[#0B5CAD] hover:text-white border border-[#C9DCEE] text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingUsers ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            </div>
          </div>

          {feedbackBanner && (
            <div
              role="status"
              className={`p-3 rounded-lg text-xs font-semibold flex items-center justify-between gap-2 border ${
                feedbackBanner.type === 'success'
                  ? 'bg-[#2E9E6B]/10 border-[#2E9E6B]/40 text-[#1F704B]'
                  : 'bg-[#D9534F]/10 border-[#D9534F]/40 text-[#9E2A27]'
              }`}
            >
              <span className="flex items-center gap-2">
                {feedbackBanner.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                )}
                <span>{feedbackBanner.text}</span>
              </span>
              <button
                type="button"
                onClick={() => setFeedbackBanner(null)}
                className="p-0.5 hover:opacity-70 cursor-pointer"
                aria-label="Dismiss notification"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {loadError && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-[#D9534F]/10 border border-[#D9534F]/40 text-[#9E2A27] text-xs font-semibold flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{loadError}</span>
            </div>
          )}

          {loadingUsers ? (
            <div className="py-12 flex items-center justify-center gap-2 text-xs font-bold text-[#0B5CAD]">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Loading users from Firestore...</span>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="bg-[#EAF2FA]/60 border border-[#C9DCEE] rounded-xl p-8 text-center text-xs text-[#0A2A43]/75">
              No users match your current search or filter.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#C9DCEE] text-[10px] font-bold uppercase tracking-wider text-[#0B5CAD] bg-[#EAF2FA]/70">
                    <th className="py-2.5 px-3 rounded-tl-lg">Full Name</th>
                    <th className="py-2.5 px-3">Email</th>
                    <th className="py-2.5 px-3">Phone Number</th>
                    <th className="py-2.5 px-3">Role</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3">Cards</th>
                    <th className="py-2.5 px-3 text-right rounded-tr-lg">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#C9DCEE]/70">
                  {filteredUsers.map((u) => {
                    const isSelf = u.uid === user.uid;
                    const busy = statusBusyUid === u.uid;
                    const isVerifReq = u.status === 'verification_required';
                    return (
                      <tr
                        key={u.uid}
                        onClick={() => openUserProfile(u, false)}
                        className="hover:bg-[#EAF2FA]/60 transition-colors cursor-pointer"
                      >
                        <td className="py-3 px-3 font-bold text-[#0A2A43] whitespace-nowrap">
                          {u.fullName || '—'}
                        </td>
                        <td className="py-3 px-3 text-[#0A2A43]/85 whitespace-nowrap">
                          {u.email}
                        </td>
                        <td className="py-3 px-3 font-mono text-[#0A2A43]/80 whitespace-nowrap">
                          {u.phoneNumber || '—'}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#EAF2FA] text-[#0B5CAD] border border-[#C9DCEE]">
                            {u.email.trim().toLowerCase() === ADMIN_EMAIL ? 'admin' : 'user'}
                          </span>
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                              u.status === 'active'
                                ? 'bg-[#2E9E6B]/15 text-[#1F704B] border-[#2E9E6B]/30'
                                : isVerifReq
                                  ? 'bg-amber-100 text-amber-900 border-amber-400'
                                  : 'bg-[#D9534F]/10 text-[#9E2A27] border-[#D9534F]/40'
                            }`}
                          >
                            {u.status === 'active' ? (
                              <CheckCircle2 className="w-3 h-3" />
                            ) : isVerifReq ? (
                              <ShieldAlert className="w-3 h-3" />
                            ) : (
                              <XCircle className="w-3 h-3" />
                            )}
                            <span>{u.status.replace('_', ' ')}</span>
                          </span>
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <span
                            className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${
                              u.cardsSuspended
                                ? 'bg-[#D9534F]/10 text-[#9E2A27] border-[#D9534F]/40'
                                : 'bg-[#EAF2FA] text-[#0B5CAD] border-[#C9DCEE]'
                            }`}
                          >
                            {u.cardsSuspended ? 'Suspended' : 'Active'}
                          </span>
                        </td>
                        <td
                          className="py-3 px-3 whitespace-nowrap text-right"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openUserProfile(u, false)}
                              className="px-2.5 py-1 rounded-full bg-white hover:bg-[#0B5CAD] text-[#0B5CAD] hover:text-white border border-[#C9DCEE] text-[10px] font-bold uppercase tracking-wider inline-flex items-center gap-1 transition-colors cursor-pointer"
                            >
                              <Eye className="w-3 h-3" />
                              <span>View</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => openUserProfile(u, true)}
                              className="px-2.5 py-1 rounded-full bg-[#EAF2FA] hover:bg-[#0B5CAD] text-[#0B5CAD] hover:text-white border border-[#C9DCEE] text-[10px] font-bold uppercase tracking-wider inline-flex items-center gap-1 transition-colors cursor-pointer"
                            >
                              <Edit3 className="w-3 h-3" />
                              <span>Edit</span>
                            </button>
                            {isVerifReq ? (
                              <button
                                type="button"
                                disabled={busy || !canEditAsAdmin}
                                onClick={() => void handleSetStatus(u, 'active')}
                                title={
                                  !canEditAsAdmin
                                    ? 'Switch to Admin mode to manage account status'
                                    : 'Approve ID verification, unlock account, and restore cards'
                                }
                                className="px-2.5 py-1 rounded-full bg-[#2E9E6B]/10 hover:bg-[#2E9E6B] text-[#1F704B] hover:text-white border border-[#2E9E6B]/40 text-[10px] font-bold uppercase tracking-wider inline-flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                              >
                                {busy && <Loader2 className="w-3 h-3 animate-spin" />}
                                <span>Approve &amp; Unlock</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                disabled={busy || isSelf || !canEditAsAdmin}
                                title={
                                  !canEditAsAdmin
                                    ? 'Switch to Admin mode to manage account status'
                                    : isSelf
                                      ? 'You cannot deactivate your own admin account'
                                      : u.status === 'active'
                                        ? 'Deactivate user and revoke data access'
                                        : 'Reactivate user and restore data access'
                                }
                                onClick={() =>
                                  void handleSetStatus(
                                    u,
                                    u.status === 'active' ? 'deactivated' : 'active'
                                  )
                                }
                                className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border inline-flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                                  u.status === 'active'
                                    ? 'bg-white hover:bg-[#D9534F] text-[#D9534F] hover:text-white border-[#D9534F]/50'
                                    : 'bg-[#2E9E6B]/10 hover:bg-[#2E9E6B] text-[#1F704B] hover:text-white border-[#2E9E6B]/40'
                                }`}
                              >
                                {busy && <Loader2 className="w-3 h-3 animate-spin" />}
                                <span>{u.status === 'active' ? 'Deactivate' : 'Reactivate'}</span>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      {/* Full User Profile Modal (Personal Info + View-Only Balances + Edit + Status Controls) */}
      {viewingUser && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-view-user-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A3A5C]/75 backdrop-blur-sm animate-in fade-in"
        >
          <div className="bg-white rounded-2xl shadow-2xl border border-[#C9DCEE] max-w-2xl w-full max-h-[92vh] flex flex-col overflow-hidden">
            <div className="bg-gradient-to-b from-[#0560B0] to-[#1668B5] text-white p-5 flex items-center justify-between flex-shrink-0">
              <div className="min-w-0">
                <h2
                  id="admin-view-user-title"
                  className="text-xs font-bold uppercase tracking-wider truncate"
                >
                  {isEditingProfile ? 'Edit User Profile' : 'User Full Profile'} —{' '}
                  {viewingUser.fullName || viewingUser.email}
                </h2>
                <p className="text-[11px] text-[#EAF2FA]/85 truncate">{viewingUser.email}</p>
              </div>
              <button
                type="button"
                disabled={editSaving}
                onClick={closeUserProfile}
                className="p-1 rounded-full text-white/80 hover:text-white hover:bg-white/15 cursor-pointer disabled:opacity-40"
                aria-label="Close user profile dialog"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5 text-xs">
              {/* Status & Quick Controls Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-[#EAF2FA] border border-[#C9DCEE] rounded-xl p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-white text-[#0B5CAD] border border-[#C9DCEE]">
                    {viewingUser.email.trim().toLowerCase() === ADMIN_EMAIL ? 'admin' : 'user'}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                      viewingUser.status === 'active'
                        ? 'bg-[#2E9E6B]/15 text-[#1F704B] border-[#2E9E6B]/30'
                        : viewingUser.status === 'verification_required'
                          ? 'bg-amber-100 text-amber-900 border-amber-400'
                          : 'bg-[#D9534F]/10 text-[#9E2A27] border-[#D9534F]/40'
                    }`}
                  >
                    {viewingUser.status.replace('_', ' ')}
                  </span>
                  <span
                    className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border ${
                      viewingUser.cardsSuspended
                        ? 'bg-[#D9534F]/10 text-[#9E2A27] border-[#D9534F]/40'
                        : 'bg-white text-[#0B5CAD] border-[#C9DCEE]'
                    }`}
                  >
                    Cards: {viewingUser.cardsSuspended ? 'Suspended' : 'Active'}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {viewingUser.status === 'verification_required' ? (
                    <button
                      type="button"
                      disabled={statusBusyUid === viewingUser.uid || !canEditAsAdmin}
                      title={!canEditAsAdmin ? 'Switch to Admin mode to manage account status' : undefined}
                      onClick={() => void handleSetStatus(viewingUser, 'active')}
                      className="px-3.5 py-1.5 rounded-full bg-[#2E9E6B] hover:bg-[#1F704B] text-white text-[10px] font-bold uppercase tracking-wider inline-flex items-center gap-1 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {statusBusyUid === viewingUser.uid && (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      )}
                      <span>Approve &amp; Unlock</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={
                        statusBusyUid === viewingUser.uid ||
                        viewingUser.uid === user.uid ||
                        !canEditAsAdmin
                      }
                      title={!canEditAsAdmin ? 'Switch to Admin mode to manage account status' : undefined}
                      onClick={() =>
                        void handleSetStatus(
                          viewingUser,
                          viewingUser.status === 'active' ? 'deactivated' : 'active'
                        )
                      }
                      className={`px-3.5 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider border inline-flex items-center gap-1 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                        viewingUser.status === 'active'
                          ? 'bg-white hover:bg-[#D9534F] text-[#D9534F] hover:text-white border-[#D9534F]/50'
                          : 'bg-[#2E9E6B] hover:bg-[#1F704B] text-white border-[#2E9E6B]'
                      }`}
                    >
                      {statusBusyUid === viewingUser.uid && (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      )}
                      <span>{viewingUser.status === 'active' ? 'Deactivate' : 'Reactivate'}</span>
                    </button>
                  )}
                </div>
              </div>

              {profileNotice && (
                <div
                  role="status"
                  className="p-3 rounded-lg bg-[#2E9E6B]/10 border border-[#2E9E6B]/40 text-[#1F704B] text-xs font-semibold flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                  <span>{profileNotice}</span>
                </div>
              )}

              {editError && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-[#D9534F]/10 border border-[#D9534F]/40 text-[#9E2A27] text-xs font-semibold flex items-start gap-2"
                >
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>{editError}</span>
                </div>
              )}

              {/* Account Balances (Admin Edit Mode / View Only for User mode) */}
              <div className="rounded-xl border border-[#C9DCEE] overflow-hidden">
                <div className="px-4 py-2.5 bg-[#EAF2FA]/80 border-b border-[#C9DCEE] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Wallet className="w-4 h-4 text-[#0B5CAD]" />
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0B5CAD]">
                      Account Balances
                    </span>
                  </div>
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                      canEditAsAdmin
                        ? 'bg-[#0B5CAD] text-white border-[#0B5CAD]'
                        : 'bg-white text-[#0A2A43]/75 border-[#C9DCEE]'
                    }`}
                  >
                    {canEditAsAdmin ? 'Admin Edit Mode' : 'View Only'}
                  </span>
                </div>
                <div className="p-4 space-y-2.5">
                  {balanceSuccess && (
                    <div
                      role="status"
                      className="p-2.5 rounded-lg bg-[#2E9E6B]/10 border border-[#2E9E6B]/40 text-[#1F704B] text-xs font-semibold flex items-center gap-2"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" />
                      <span>{balanceSuccess}</span>
                    </div>
                  )}
                  {balanceError && (
                    <div
                      role="alert"
                      className="p-2.5 rounded-lg bg-[#D9534F]/10 border border-[#D9534F]/40 text-[#9E2A27] text-xs font-semibold flex items-start gap-2"
                    >
                      <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                      <span>{balanceError}</span>
                    </div>
                  )}
                  {loadingAccounts ? (
                    <div className="flex items-center gap-2 text-xs text-[#0B5CAD] font-semibold py-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Loading account balances...</span>
                    </div>
                  ) : accountsError ? (
                    <div className="p-3 rounded-lg bg-[#D9534F]/10 border border-[#D9534F]/40 text-[#9E2A27] text-xs font-semibold flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                      <span>{accountsError}</span>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {displayedAccounts.map((acc) => {
                          const isEditingThis = canEditAsAdmin && editingAccountId === acc.id;
                          return (
                            <div
                              key={acc.id}
                              className="p-3 rounded-lg bg-[#EAF2FA]/45 border border-[#C9DCEE] flex items-center justify-between gap-2"
                            >
                              <div className="min-w-0">
                                <div className="font-bold text-[#0A2A43] truncate">{acc.name}</div>
                                <div className="text-[10px] font-mono text-[#0A2A43]/65 truncate">
                                  {acc.accountNumber}
                                </div>
                              </div>
                              {isEditingThis ? (
                                <div className="flex items-center gap-1 flex-shrink-0">
                                  <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    disabled={balanceSaving}
                                    value={balanceInput}
                                    onChange={(e) => {
                                      setBalanceInput(e.target.value);
                                      if (balanceError) setBalanceError(null);
                                    }}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter') {
                                        e.preventDefault();
                                        void handleSaveBalance(acc);
                                      } else if (e.key === 'Escape') {
                                        handleCancelEditBalance();
                                      }
                                    }}
                                    aria-label={`New balance for ${acc.name}`}
                                    className="w-24 px-2 py-1 text-xs font-mono font-bold text-[#0B5CAD] bg-white border border-[#0B5CAD] rounded-md focus:outline-none focus:ring-1 focus:ring-[#0B5CAD]"
                                  />
                                  <button
                                    type="button"
                                    disabled={balanceSaving}
                                    onClick={() => void handleSaveBalance(acc)}
                                    title="Save balance"
                                    aria-label={`Save ${acc.name} balance`}
                                    className="p-1.5 rounded-md bg-[#0B5CAD] hover:bg-[#0560B0] text-white cursor-pointer disabled:opacity-50"
                                  >
                                    {balanceSaving ? (
                                      <Loader2 className="w-3 h-3 animate-spin" />
                                    ) : (
                                      <Check className="w-3 h-3" />
                                    )}
                                  </button>
                                  <button
                                    type="button"
                                    disabled={balanceSaving}
                                    onClick={handleCancelEditBalance}
                                    title="Cancel"
                                    aria-label={`Cancel editing ${acc.name} balance`}
                                    className="p-1.5 rounded-md bg-white hover:bg-[#EAF2FA] text-[#0A2A43]/75 border border-[#C9DCEE] cursor-pointer disabled:opacity-50"
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                </div>
                              ) : (
                                <div className="flex items-center gap-1.5 flex-shrink-0">
                                  <div className="font-mono font-extrabold text-[#0B5CAD] whitespace-nowrap">
                                    {formatUsd(acc.balance)}
                                  </div>
                                  {canEditAsAdmin && (
                                    <button
                                      type="button"
                                      disabled={balanceSaving}
                                      onClick={() => handleStartEditBalance(acc)}
                                      title={`Edit ${acc.name} balance`}
                                      aria-label={`Edit ${acc.name} balance`}
                                      className="p-1 rounded-md text-[#0B5CAD]/75 hover:text-white hover:bg-[#0B5CAD] transition-colors cursor-pointer disabled:opacity-40"
                                    >
                                      <Pencil className="w-3 h-3" />
                                    </button>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                      <div className="pt-2 border-t border-[#C9DCEE] flex items-center justify-between">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#0A2A43]/75">
                          {canEditAsAdmin ? 'Total Balance' : 'Total Balance (View Only)'}
                        </span>
                        <span className="text-sm font-mono font-extrabold text-[#0B5CAD]">
                          {formatUsd(totalUserBalance)}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Personal Information (Read-only with Edit button OR Edit form) */}
              {!isEditingProfile ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-[11px] font-extrabold uppercase tracking-wider text-[#0B5CAD]">
                      Personal Information
                    </h3>
                    <button
                      type="button"
                      onClick={handleStartEditProfile}
                      className="px-3.5 py-1.5 rounded-full bg-[#0B5CAD] hover:bg-[#0560B0] text-white text-[10px] font-bold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
                    >
                      <Pencil className="w-3 h-3" />
                      <span>Edit</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#EAF2FA]/50 border border-[#C9DCEE] rounded-xl p-4">
                    {[
                      ['Country of residence', viewingUser.countryOfResidence],
                      ['Citizenship', viewingUser.citizenship],
                      ['Full names', viewingUser.fullName],
                      ['Preferred name', viewingUser.preferredName],
                      ['Date of birth', viewingUser.dateOfBirth],
                      ['Phone number', viewingUser.phoneNumber],
                      ['Tax ID / Passport', viewingUser.taxIdOrPassport],
                      ['Email', viewingUser.email],
                      ['Home address', viewingUser.homeAddress],
                      ['City', viewingUser.city],
                      ['Postcode', viewingUser.postcode],
                      ['Employment status', viewingUser.employmentStatus],
                      ['Industry', viewingUser.industry],
                      ['Job role', viewingUser.jobRole],
                    ].map(([label, val]) => (
                      <div key={label} className="space-y-0.5">
                        <span
                          className="text-[10px] font-bold uppercase tracking-wider text-[#0B5CAD] inline-flex items-center gap-1"
                          title={
                            label === 'Full names' && !canEditAsAdmin
                              ? 'Only an admin can change the user name.'
                              : undefined
                          }
                        >
                          <span>{label}</span>
                          {label === 'Full names' && !canEditAsAdmin && (
                            <Lock className="w-3 h-3 text-[#0A2A43]/55" />
                          )}
                        </span>
                        <span className="text-[#0A2A43] font-semibold break-words block">
                          {val || '—'}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={closeUserProfile}
                      className="px-5 py-2 rounded-full bg-[#EAF2FA] hover:bg-[#0B5CAD] text-[#0B5CAD] hover:text-white border border-[#C9DCEE] text-xs font-bold uppercase tracking-wider cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                </div>
              ) : (
                editForm && (
                  <form onSubmit={handleSaveProfileEdit} noValidate className="space-y-4">
                    <h3 className="text-[11px] font-extrabold uppercase tracking-wider text-[#0B5CAD]">
                      Edit Personal Information
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label htmlFor="admin-edit-country" className={labelClass}>
                          Country of residence
                        </label>
                        <input
                          id="admin-edit-country"
                          type="text"
                          maxLength={COUNTRY_MAX_LEN}
                          disabled={editSaving}
                          value={editForm.countryOfResidence}
                          onChange={(e) => updateEditField('countryOfResidence', e.target.value)}
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label htmlFor="admin-edit-citizenship" className={labelClass}>
                          Citizenship
                        </label>
                        <input
                          id="admin-edit-citizenship"
                          type="text"
                          maxLength={CITIZENSHIP_MAX_LEN}
                          disabled={editSaving}
                          value={editForm.citizenship}
                          onChange={(e) => updateEditField('citizenship', e.target.value)}
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="admin-edit-name"
                          className={`${labelClass} inline-flex items-center gap-1`}
                          title={!canEditAsAdmin ? 'Only an admin can change the user name.' : undefined}
                        >
                          <span>Full names *</span>
                          {!canEditAsAdmin && <Lock className="w-3 h-3 text-[#0A2A43]/55" />}
                        </label>
                        <div className="relative">
                          <input
                            id="admin-edit-name"
                            type="text"
                            required={canEditAsAdmin}
                            maxLength={FULL_NAME_MAX_LEN}
                            disabled={editSaving || !canEditAsAdmin}
                            readOnly={!canEditAsAdmin}
                            title={!canEditAsAdmin ? 'Only an admin can change the user name.' : undefined}
                            value={editForm.fullName}
                            onChange={(e) => {
                              if (!canEditAsAdmin) return;
                              updateEditField('fullName', e.target.value);
                            }}
                            className={`${inputClass} ${
                              !canEditAsAdmin ? 'bg-[#EAF2FA]/70 cursor-not-allowed pr-9' : ''
                            }`}
                          />
                          {!canEditAsAdmin && (
                            <Lock
                              className="w-3.5 h-3.5 text-[#0A2A43]/50 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                              aria-hidden="true"
                            />
                          )}
                        </div>
                        {!canEditAsAdmin && (
                          <p className="text-[10px] text-[#0A2A43]/65 mt-1">
                            Only an admin can change the user name.
                          </p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="admin-edit-preferred" className={labelClass}>
                          Preferred name (optional)
                        </label>
                        <input
                          id="admin-edit-preferred"
                          type="text"
                          maxLength={PREFERRED_NAME_MAX_LEN}
                          disabled={editSaving}
                          value={editForm.preferredName}
                          onChange={(e) => updateEditField('preferredName', e.target.value)}
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label htmlFor="admin-edit-dob" className={labelClass}>
                          Date of birth (DD/MM/YYYY)
                        </label>
                        <input
                          id="admin-edit-dob"
                          type="text"
                          maxLength={DOB_MAX_LEN}
                          disabled={editSaving}
                          value={editForm.dateOfBirth}
                          onChange={(e) => updateEditField('dateOfBirth', e.target.value)}
                          placeholder="DD/MM/YYYY"
                          className={`${inputClass} font-mono`}
                        />
                      </div>

                      <div>
                        <label htmlFor="admin-edit-phone" className={labelClass}>
                          Phone number
                        </label>
                        <input
                          id="admin-edit-phone"
                          type="tel"
                          maxLength={PHONE_MAX_LEN}
                          disabled={editSaving}
                          value={editForm.phoneNumber}
                          onChange={(e) => updateEditField('phoneNumber', e.target.value)}
                          className={inputClass}
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label htmlFor="admin-edit-tax" className={labelClass}>
                          Tax ID / Passport number
                        </label>
                        <input
                          id="admin-edit-tax"
                          type="text"
                          maxLength={TAX_ID_MAX_LEN}
                          disabled={editSaving}
                          value={editForm.taxIdOrPassport}
                          onChange={(e) => updateEditField('taxIdOrPassport', e.target.value)}
                          className={`${inputClass} font-mono`}
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label htmlFor="admin-edit-address" className={labelClass}>
                          Home address
                        </label>
                        <input
                          id="admin-edit-address"
                          type="text"
                          maxLength={ADDRESS_MAX_LEN}
                          disabled={editSaving}
                          value={editForm.homeAddress}
                          onChange={(e) => updateEditField('homeAddress', e.target.value)}
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label htmlFor="admin-edit-city" className={labelClass}>
                          City
                        </label>
                        <input
                          id="admin-edit-city"
                          type="text"
                          maxLength={CITY_MAX_LEN}
                          disabled={editSaving}
                          value={editForm.city}
                          onChange={(e) => updateEditField('city', e.target.value)}
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label htmlFor="admin-edit-postcode" className={labelClass}>
                          Postcode
                        </label>
                        <input
                          id="admin-edit-postcode"
                          type="text"
                          maxLength={POSTCODE_MAX_LEN}
                          disabled={editSaving}
                          value={editForm.postcode}
                          onChange={(e) => updateEditField('postcode', e.target.value)}
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label htmlFor="admin-edit-employment" className={labelClass}>
                          Employment status
                        </label>
                        <select
                          id="admin-edit-employment"
                          disabled={editSaving}
                          value={editForm.employmentStatus}
                          onChange={(e) => updateEditField('employmentStatus', e.target.value)}
                          className={inputClass}
                        >
                          {EMPLOYMENT_STATUS_OPTIONS.map((opt) => (
                            <option key={opt || 'blank'} value={opt}>
                              {opt || 'Select employment status'}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label htmlFor="admin-edit-industry" className={labelClass}>
                          Industry
                        </label>
                        <input
                          id="admin-edit-industry"
                          type="text"
                          maxLength={INDUSTRY_MAX_LEN}
                          disabled={editSaving}
                          value={editForm.industry}
                          onChange={(e) => updateEditField('industry', e.target.value)}
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label htmlFor="admin-edit-role" className={labelClass}>
                          Job role
                        </label>
                        <input
                          id="admin-edit-role"
                          type="text"
                          maxLength={JOB_ROLE_MAX_LEN}
                          disabled={editSaving}
                          value={editForm.jobRole}
                          onChange={(e) => updateEditField('jobRole', e.target.value)}
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label htmlFor="admin-edit-email-ro" className={labelClass}>
                          Email (read-only)
                        </label>
                        <input
                          id="admin-edit-email-ro"
                          type="email"
                          readOnly
                          disabled
                          value={viewingUser.email}
                          className={`${inputClass} bg-[#EAF2FA]/70 cursor-not-allowed`}
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 pt-2">
                      <button
                        type="submit"
                        disabled={editSaving}
                        className="flex-1 py-2.5 px-4 bg-[#0B5CAD] hover:bg-[#0560B0] text-white text-xs font-bold uppercase tracking-wider rounded-full shadow flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                      >
                        {editSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                        <span>Save changes</span>
                      </button>
                      <button
                        type="button"
                        disabled={editSaving}
                        onClick={handleCancelEditProfile}
                        className="px-5 py-2.5 bg-[#EAF2FA] hover:bg-[#0B5CAD] text-[#0B5CAD] hover:text-white border border-[#C9DCEE] text-xs font-bold uppercase tracking-wider rounded-full cursor-pointer disabled:opacity-50"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
