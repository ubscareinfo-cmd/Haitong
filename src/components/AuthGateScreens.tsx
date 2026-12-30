import React, { useState } from 'react';
import {
  MailCheck,
  RefreshCw,
  LogOut,
  CheckCircle2,
  AlertCircle,
  Lock,
  Loader2,
  ShieldAlert,
} from 'lucide-react';
import { HaitongLogo } from './HaitongLogo';
import { WhatsAppIcon, WHATSAPP_URL, WHATSAPP_LABEL } from './WhatsAppIcon';
import { useAuth } from '../context/AuthContext';

export const VerifyEmailScreen: React.FC = () => {
  const { user, sendVerificationEmail, refreshAuthUser, logout } = useAuth();
  const [busy, setBusy] = useState<'resend' | 'refresh' | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleResend = async () => {
    setBusy('resend');
    setError(null);
    setMessage(null);
    try {
      await sendVerificationEmail();
      setMessage('Verification email sent! Check your inbox and spam folder.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send verification email.');
    } finally {
      setBusy(null);
    }
  };

  const handleRefresh = async () => {
    setBusy('refresh');
    setError(null);
    setMessage(null);
    try {
      const verified = await refreshAuthUser();
      if (!verified) {
        setError('Your email is not verified yet. Please click the link we emailed you, then try again.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not refresh verification status.');
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#6FA3D2] to-[#8FB5DA] flex flex-col font-sans text-[#0A2A43]">
      <header className="bg-gradient-to-b from-[#0560B0] to-[#1668B5] text-white border-b border-white/20 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4">
          <HaitongLogo variant="light" showTagline={false} />
          <button
            type="button"
            onClick={() => void logout()}
            className="flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider bg-white hover:bg-[#0B5CAD] text-[#0B5CAD] hover:text-white border border-white transition-all cursor-pointer shadow-sm"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl border border-[#C9DCEE] shadow-2xl max-w-md w-full p-6 sm:p-8 text-center space-y-5">
          <div className="w-14 h-14 rounded-full bg-[#EAF2FA] text-[#0B5CAD] border border-[#C9DCEE] flex items-center justify-center mx-auto">
            <MailCheck className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <h1 className="text-xl font-extrabold text-[#0B5CAD] uppercase tracking-tight">
              Verify Your Email Address
            </h1>
            <p className="text-xs text-[#0A2A43]/80 leading-relaxed">
              We sent a verification link to{' '}
              <strong className="text-[#0A2A43]">{user?.email}</strong>. Please open the link in
              your inbox to activate access to your account.
            </p>
          </div>

          {message && (
            <div className="p-3 rounded-lg bg-[#2E9E6B]/10 border border-[#2E9E6B]/40 text-[#1F704B] text-xs font-semibold flex items-center gap-2 text-left">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              <span>{message}</span>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-lg bg-[#D9534F]/10 border border-[#D9534F]/40 text-[#9E2A27] text-xs font-semibold flex items-center gap-2 text-left">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-2.5">
            <button
              type="button"
              disabled={busy !== null}
              onClick={handleRefresh}
              className="w-full py-2.5 px-4 bg-[#0B5CAD] hover:bg-[#0560B0] text-white text-xs font-bold uppercase tracking-wider rounded-full shadow transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {busy === 'refresh' ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <RefreshCw className="w-3.5 h-3.5" />
              )}
              <span>I&apos;ve Verified My Email</span>
            </button>

            <button
              type="button"
              disabled={busy !== null}
              onClick={handleResend}
              className="w-full py-2.5 px-4 bg-white hover:bg-[#EAF2FA] text-[#0B5CAD] border border-[#0B5CAD] text-xs font-bold uppercase tracking-wider rounded-full transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {busy === 'resend' && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Resend Verification Email</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

export const DeactivatedAccountScreen: React.FC = () => {
  const { profile, logout } = useAuth();
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#6FA3D2] to-[#8FB5DA] flex flex-col font-sans text-[#0A2A43]">
      <header className="bg-gradient-to-b from-[#0560B0] to-[#1668B5] text-white border-b border-white/20 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4">
          <HaitongLogo variant="light" showTagline={false} />
          <button
            type="button"
            onClick={() => void logout()}
            className="flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider bg-white hover:bg-[#0B5CAD] text-[#0B5CAD] hover:text-white border border-white transition-all cursor-pointer shadow-sm"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl border border-[#D9534F]/40 shadow-2xl max-w-md w-full p-6 sm:p-8 text-center space-y-5">
          <div className="w-14 h-14 rounded-full bg-[#D9534F]/10 text-[#D9534F] border border-[#D9534F]/30 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#D9534F]/10 text-[#9E2A27] border border-[#D9534F]/40">
              <Lock className="w-3 h-3" />
              Account Deactivated
            </span>
            <h1 className="text-xl font-extrabold text-[#0B5CAD] uppercase tracking-tight">
              Access Suspended
            </h1>
            <p className="text-xs text-[#0A2A43]/80 leading-relaxed">
              {profile?.fullName ? `Hello ${profile.fullName}, your` : 'Your'} account has been
              deactivated by an administrator. You no longer have access to your accounts or
              transfer data.
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-[#EAF2FA] border border-[#C9DCEE] text-xs text-[#0A2A43]">
            <p className="mb-1.5">To request reactivation, please contact Customer Support:</p>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-bold text-[#0B5CAD] hover:underline"
            >
              <WhatsAppIcon className="w-4 h-4 text-[#25D366] flex-shrink-0" />
              <span>{WHATSAPP_LABEL}</span>
            </a>
          </div>
          <button
            type="button"
            onClick={() => void logout()}
            className="w-full py-2.5 px-4 bg-white hover:bg-[#0B5CAD] text-[#0B5CAD] hover:text-white border border-[#0B5CAD] text-xs font-bold uppercase tracking-wider rounded-full transition-all cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </main>
    </div>
  );
};

export const VerificationRequiredScreen: React.FC = () => {
  const { profile, logout } = useAuth();
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#6FA3D2] to-[#8FB5DA] flex flex-col font-sans text-[#0A2A43]">
      <header className="bg-gradient-to-b from-[#0560B0] to-[#1668B5] text-white border-b border-white/20 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4">
          <HaitongLogo variant="light" showTagline={false} />
          <button
            type="button"
            onClick={() => void logout()}
            className="flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider bg-white hover:bg-[#0B5CAD] text-[#0B5CAD] hover:text-white border border-white transition-all cursor-pointer shadow-sm"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl border-2 border-amber-400 shadow-2xl max-w-md w-full p-6 sm:p-8 text-center space-y-5">
          <div className="w-14 h-14 rounded-full bg-amber-50 text-amber-700 border border-amber-300 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-400">
              <Lock className="w-3 h-3" />
              Verification Required
            </span>
            <h1 className="text-xl font-extrabold text-[#0B5CAD] uppercase tracking-tight">
              Account Secured &amp; Locked
            </h1>
            <p className="text-xs text-[#0A2A43]/85 leading-relaxed">
              {profile?.fullName ? `Hello ${profile.fullName}, your` : 'Your'} account is currently
              locked for security verification. Pending transfers have been cancelled,{' '}
              <strong>your cards are marked suspended</strong>, and access to your account data is
              blocked across all sessions until an administrator approves your ID verification.
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-[#EAF2FA] border border-[#C9DCEE] text-xs text-[#0A2A43]">
            <p className="mb-1.5">To complete ID verification and restore access, contact Customer Support:</p>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-bold text-[#0B5CAD] hover:underline"
            >
              <WhatsAppIcon className="w-4 h-4 text-[#25D366] flex-shrink-0" />
              <span>{WHATSAPP_LABEL}</span>
            </a>
          </div>
          <button
            type="button"
            onClick={() => void logout()}
            className="w-full py-2.5 px-4 bg-white hover:bg-[#0B5CAD] text-[#0B5CAD] hover:text-white border border-[#0B5CAD] text-xs font-bold uppercase tracking-wider rounded-full transition-all cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </main>
    </div>
  );
};

