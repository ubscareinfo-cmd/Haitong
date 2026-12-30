import React, { useState, useEffect } from 'react';
import {
  X,
  Lock,
  ShieldCheck,
  AlertCircle,
  Loader2,
  AlertTriangle,
  Mail,
  User as UserIcon,
  Phone,
  CheckCircle2,
  ArrowLeft,
} from 'lucide-react';
import { HaitongLogo } from './HaitongLogo';
import { WhatsAppIcon, WHATSAPP_URL, WHATSAPP_LABEL } from './WhatsAppIcon';
import { PasswordInput } from './PasswordInput';
import { useAuth } from '../context/AuthContext';
import {
  FULL_NAME_MAX_LEN,
  PHONE_MAX_LEN,
  validateEmail,
  validateFullName,
  validatePhoneNumber,
} from '../lib/validation';

type PortalTab = 'corporate' | 'retail' | 'hgam' | 'next-of-kin';
type AuthView = 'signin' | 'signup' | 'forgot';

interface ClientPortalModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: PortalTab;
  onAuthSuccess?: () => void;
  onOpenAdminLogin?: () => void;
}

function friendlyAuthError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: string }).code)
      : '';

  switch (code) {
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/user-disabled':
      return 'This account has been disabled. Please contact support.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Invalid email or password.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try signing in instead.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters long.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in popup was closed before completing.';
    case 'auth/popup-blocked':
      return 'Your browser blocked the Google sign-in popup. Please allow popups and try again.';
    case 'auth/unauthorized-domain':
      return 'This domain is not yet authorized in Firebase Authentication. Add it under Firebase Console → Authentication → Settings → Authorized domains.';
    case 'auth/operation-not-allowed':
      return 'This sign-in method is not enabled yet in Firebase Console → Authentication → Sign-in method.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.';
    default:
      return err instanceof Error ? err.message : 'Authentication failed. Please try again.';
  }
}

export const ClientPortalModal: React.FC<ClientPortalModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'corporate',
  onAuthSuccess,
  onOpenAdminLogin,
}) => {
  const { signInWithEmail, signUpWithEmail, signInWithGoogle, sendResetPasswordEmail } = useAuth();

  const [activeTab, setActiveTab] = useState<PortalTab>(initialTab);
  const [authView, setAuthView] = useState<AuthView>('signin');
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setAuthView('signin');
      setErrorMsg(null);
      setInfoMsg(null);
      setIsSubmitting(false);
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  const handleTabChange = (tab: PortalTab) => {
    if (isSubmitting) return;
    setActiveTab(tab);
    setErrorMsg(null);
    setInfoMsg(null);
  };

  const handleSwitchView = (view: AuthView) => {
    if (isSubmitting) return;
    setAuthView(view);
    setErrorMsg(null);
    setInfoMsg(null);
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setInfoMsg(null);
    setIsSubmitting(true);
    try {
      await signInWithGoogle();
      setIsSubmitting(false);
      onAuthSuccess?.();
      onClose();
    } catch (err) {
      setIsSubmitting(false);
      setErrorMsg(friendlyAuthError(err));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    const emailError = validateEmail(email);
    if (emailError) {
      setErrorMsg(emailError);
      return;
    }

    if (authView === 'forgot') {
      setIsSubmitting(true);
      try {
        await sendResetPasswordEmail(email);
        setInfoMsg(
          'Password reset link sent. Please check your inbox (and spam folder) to reset your password.'
        );
      } catch (err) {
        setErrorMsg(friendlyAuthError(err));
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    if (authView === 'signup') {
      const nameErr = validateFullName(fullName);
      if (nameErr) {
        setErrorMsg(nameErr);
        return;
      }
      const phoneErr = validatePhoneNumber(phoneNumber);
      if (phoneErr) {
        setErrorMsg(phoneErr);
        return;
      }
      if (password.length < 6) {
        setErrorMsg('Password must be at least 6 characters long.');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg('Passwords do not match.');
        return;
      }

      setIsSubmitting(true);
      try {
        await signUpWithEmail(fullName, email, phoneNumber, password);
        setPassword('');
        setConfirmPassword('');
        onAuthSuccess?.();
        onClose();
      } catch (err) {
        setErrorMsg(friendlyAuthError(err));
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    // Sign in
    if (!password) {
      setErrorMsg('Please enter your password.');
      return;
    }
    setIsSubmitting(true);
    try {
      await signInWithEmail(email, password);
      setPassword('');
      onAuthSuccess?.();
      onClose();
    } catch (err) {
      setErrorMsg(friendlyAuthError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A3A5C]/75 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-2xl shadow-2xl border border-[#C9DCEE] max-w-lg w-full max-h-[92vh] flex flex-col overflow-hidden">
        {/* Top Header */}
        <div className="bg-gradient-to-b from-[#0560B0] to-[#1668B5] text-white p-5 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <HaitongLogo variant="light" showTagline={false} />
            <span className="text-xs font-mono text-[#EAF2FA] border-l border-white/25 pl-3">
              {activeTab === 'next-of-kin' ? 'Next of Kin Gateway' : 'Secure Gateway'}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="p-1 rounded-full text-white/80 hover:text-white hover:bg-white/15 transition-colors cursor-pointer disabled:opacity-50"
            aria-label="Close login modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-[#C9DCEE] bg-[#EAF2FA] text-xs font-bold text-[#0A2A43]/75 flex-shrink-0">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => handleTabChange('corporate')}
            className={`flex-1 py-3 px-2 text-center transition-all cursor-pointer disabled:cursor-not-allowed ${
              activeTab === 'corporate'
                ? 'bg-white text-[#0B5CAD] border-b-2 border-[#0B5CAD]'
                : 'hover:text-[#0B5CAD]'
            }`}
          >
            Standard Login
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => handleTabChange('next-of-kin')}
            className={`flex-1 py-3 px-2 text-center transition-all cursor-pointer flex items-center justify-center gap-1 disabled:cursor-not-allowed ${
              activeTab === 'next-of-kin'
                ? 'bg-white text-amber-900 border-b-2 border-amber-500'
                : 'text-amber-900/80 hover:text-amber-900'
            }`}
          >
            <Lock className="w-3 h-3 text-amber-600 flex-shrink-0" />
            <span>Next of Kin</span>
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => handleTabChange('retail')}
            className={`flex-1 py-3 px-2 text-center transition-all cursor-pointer disabled:cursor-not-allowed ${
              activeTab === 'retail'
                ? 'bg-white text-[#0B5CAD] border-b-2 border-[#0B5CAD]'
                : 'hover:text-[#0B5CAD]'
            }`}
          >
            Term Deposits
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => handleTabChange('hgam')}
            className={`flex-1 py-3 px-2 text-center transition-all cursor-pointer disabled:cursor-not-allowed ${
              activeTab === 'hgam'
                ? 'bg-white text-[#0B5CAD] border-b-2 border-[#0B5CAD]'
                : 'hover:text-[#0B5CAD]'
            }`}
          >
            HGAM Funds
          </button>
        </div>

        {/* Body Content */}
        <div className="p-6 overflow-y-auto">
          {activeTab === 'next-of-kin' ? (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-amber-50 border-2 border-amber-300 text-[#0A2A43] space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-900">
                    <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
                    <span>Temporary Access Restriction</span>
                  </div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-200/80 text-amber-950 border border-amber-400">
                    Temporarily Restricted
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-amber-950">
                  The <strong>Next of Kin &amp; Estate Fiduciary Portal</strong> login is{' '}
                  <strong>temporarily restricted</strong> while routine compliance and fiduciary
                  verification updates are underway. Access will be restored once review is
                  complete.
                </p>
                <div className="pt-1 border-t border-amber-200 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-950">
                  <span>Need urgent estate assistance?</span>
                  <a
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-bold text-[#0B5CAD] hover:underline"
                  >
                    <WhatsAppIcon className="w-3.5 h-3.5 text-[#25D366] flex-shrink-0" />
                    <span>{WHATSAPP_LABEL}</span>
                  </a>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                <button
                  type="button"
                  disabled
                  className="flex-1 py-2.5 px-4 bg-amber-100 text-amber-900 border border-amber-300 text-xs font-bold uppercase tracking-wider rounded-full flex items-center justify-center gap-2 cursor-not-allowed"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Login Temporarily Restricted</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleTabChange('corporate')}
                  className="py-2.5 px-5 bg-white hover:bg-[#0B5CAD] text-[#0B5CAD] hover:text-white border border-[#0B5CAD] text-xs font-bold uppercase tracking-wider rounded-full shadow transition-all cursor-pointer"
                >
                  Standard Login
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-3 rounded-lg text-xs flex items-start gap-2.5 border bg-[#EAF2FA] border-[#C9DCEE] text-[#0A2A43]">
                <ShieldCheck className="w-4 h-4 text-[#0B5CAD] mt-0.5 flex-shrink-0" />
                <p>
                  {activeTab === 'corporate' &&
                    'Sign in or create your personal client account to access accounts, balances, and transfer operations.'}
                  {activeTab === 'retail' &&
                    'Consult your active Haitong Bank Term Deposits, accrued interest certificates, and DECO protocol terms.'}
                  {activeTab === 'hgam' &&
                    'Access monthly institutional fund fact sheets, NAV pricing, and asset allocation summaries.'}
                </p>
              </div>

              {/* Mode Switcher (Sign In / Create Account) */}
              {authView !== 'forgot' ? (
                <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#EAF2FA] rounded-full border border-[#C9DCEE]">
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => handleSwitchView('signin')}
                    className={`py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                      authView === 'signin'
                        ? 'bg-[#0B5CAD] text-white shadow-sm'
                        : 'text-[#0B5CAD] hover:bg-white/70'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => handleSwitchView('signup')}
                    className={`py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                      authView === 'signup'
                        ? 'bg-[#0B5CAD] text-white shadow-sm'
                        : 'text-[#0B5CAD] hover:bg-white/70'
                    }`}
                  >
                    Create Account
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleSwitchView('signin')}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B5CAD] hover:underline cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Sign In</span>
                </button>
              )}

              {errorMsg && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-[#D9534F]/10 border border-[#D9534F]/40 text-[#9E2A27] text-xs font-semibold flex items-start gap-2"
                >
                  <AlertCircle className="w-4 h-4 text-[#D9534F] flex-shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {infoMsg && (
                <div
                  role="status"
                  className="p-3 rounded-lg bg-[#2E9E6B]/10 border border-[#2E9E6B]/40 text-[#1F704B] text-xs font-semibold flex items-start gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#2E9E6B] flex-shrink-0 mt-0.5" />
                  <span>{infoMsg}</span>
                </div>
              )}

              {/* Google Sign-In Option */}
              {authView !== 'forgot' && (
                <>
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={handleGoogleSignIn}
                    className="w-full py-2.5 px-4 bg-white hover:bg-[#EAF2FA] text-[#0A2A43] border border-[#C9DCEE] hover:border-[#0B5CAD] text-xs font-bold rounded-full shadow-xs transition-all flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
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
                    <span>
                      {authView === 'signup' ? 'Sign up with Google' : 'Continue with Google'}
                    </span>
                  </button>

                  <div className="flex items-center gap-3 text-[10px] font-bold uppercase tracking-wider text-[#0A2A43]/50">
                    <span className="flex-1 h-px bg-[#C9DCEE]" />
                    <span>or with email</span>
                    <span className="flex-1 h-px bg-[#C9DCEE]" />
                  </div>
                </>
              )}

              <form onSubmit={handleSubmit} className="space-y-3.5">
                {authView === 'signup' && (
                  <>
                    <div>
                      <label
                        htmlFor="portal-full-name"
                        className="text-xs font-bold text-[#0A2A43] block mb-1"
                      >
                        Full Name *
                      </label>
                      <div className="relative">
                        <input
                          id="portal-full-name"
                          type="text"
                          required
                          maxLength={FULL_NAME_MAX_LEN}
                          disabled={isSubmitting}
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Enter your full name"
                          className="w-full px-3.5 py-2.5 text-xs text-[#0A2A43] border border-[#C9DCEE] rounded-lg focus:ring-2 focus:ring-[#0B5CAD] focus:outline-none pr-10 bg-white disabled:bg-[#EAF2FA]/60"
                        />
                        <UserIcon className="w-4 h-4 text-[#0B5CAD]/60 absolute right-3 top-1/2 -translate-y-1/2" />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="portal-phone"
                        className="text-xs font-bold text-[#0A2A43] block mb-1"
                      >
                        Phone Number (optional)
                      </label>
                      <div className="relative">
                        <input
                          id="portal-phone"
                          type="tel"
                          maxLength={PHONE_MAX_LEN}
                          disabled={isSubmitting}
                          value={phoneNumber}
                          onChange={(e) => setPhoneNumber(e.target.value)}
                          placeholder="Enter your phone number"
                          className="w-full px-3.5 py-2.5 text-xs text-[#0A2A43] border border-[#C9DCEE] rounded-lg focus:ring-2 focus:ring-[#0B5CAD] focus:outline-none pr-10 bg-white disabled:bg-[#EAF2FA]/60"
                        />
                        <Phone className="w-4 h-4 text-[#0B5CAD]/60 absolute right-3 top-1/2 -translate-y-1/2" />
                      </div>
                    </div>
                  </>
                )}

                <div>
                  <label
                    htmlFor="portal-email"
                    className="text-xs font-bold text-[#0A2A43] block mb-1"
                  >
                    Email Address *
                  </label>
                  <div className="relative">
                    <input
                      id="portal-email"
                      type="email"
                      required
                      disabled={isSubmitting}
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errorMsg) setErrorMsg(null);
                      }}
                      placeholder="Enter your email address"
                      className="w-full px-3.5 py-2.5 text-xs text-[#0A2A43] border border-[#C9DCEE] rounded-lg focus:ring-2 focus:ring-[#0B5CAD] focus:outline-none pr-10 bg-white disabled:bg-[#EAF2FA]/60"
                    />
                    <Mail className="w-4 h-4 text-[#0B5CAD]/60 absolute right-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                {authView !== 'forgot' && (
                  <div>
                    <label
                      htmlFor="portal-password"
                      className="text-xs font-bold text-[#0A2A43] block mb-1"
                    >
                      Password *
                    </label>
                    <PasswordInput
                      id="portal-password"
                      required
                      minLength={authView === 'signup' ? 6 : undefined}
                      disabled={isSubmitting}
                      autoComplete={authView === 'signup' ? 'new-password' : 'current-password'}
                      value={password}
                      onChange={(val) => {
                        setPassword(val);
                        if (errorMsg) setErrorMsg(null);
                      }}
                      placeholder={
                        authView === 'signup'
                          ? 'Create a password (min. 6 characters)'
                          : 'Enter your password'
                      }
                    />
                  </div>
                )}

                {authView === 'signup' && (
                  <div>
                    <label
                      htmlFor="portal-confirm-password"
                      className="text-xs font-bold text-[#0A2A43] block mb-1"
                    >
                      Confirm Password *
                    </label>
                    <PasswordInput
                      id="portal-confirm-password"
                      required
                      disabled={isSubmitting}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={setConfirmPassword}
                      placeholder="Re-enter your password"
                    />
                  </div>
                )}

                {authView === 'signin' && (
                  <div className="flex items-center justify-end text-xs pt-0.5">
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => handleSwitchView('forgot')}
                      className="text-[#0B5CAD] font-semibold hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>
                )}

                <div className="pt-1">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-2.5 bg-white hover:bg-[#0B5CAD] text-[#0B5CAD] hover:text-white border border-[#0B5CAD] text-xs font-bold uppercase tracking-wider rounded-full shadow transition-all flex items-center justify-center gap-2 disabled:opacity-65 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>
                          {authView === 'signup'
                            ? 'Creating Account...'
                            : authView === 'forgot'
                              ? 'Sending Reset Link...'
                              : 'Signing In...'}
                        </span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-3.5 h-3.5" />
                        <span>
                          {authView === 'signup'
                            ? 'Create Account'
                            : authView === 'forgot'
                              ? 'Send Password Reset Link'
                              : 'Sign In'}
                        </span>
                      </>
                    )}
                  </button>
                </div>

                <p className="text-[10px] text-[#0A2A43]/60 text-center pt-1">
                  Protected by Firebase Authentication &amp; 256-bit TLS encryption
                </p>

                {authView === 'signin' && onOpenAdminLogin && (
                  <div className="pt-2.5 mt-2 border-t border-[#C9DCEE] flex items-center justify-center">
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => {
                        onClose();
                        onOpenAdminLogin();
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B5CAD] hover:text-[#0560B0] hover:underline cursor-pointer disabled:opacity-50"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Admin Login</span>
                    </button>
                  </div>
                )}
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
