import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  ArrowLeftRight,
  DollarSign,
  TrendingUp,
  Briefcase,
  Globe,
  Landmark,
  LogOut,
  ShieldCheck,
  ChevronDown,
  ChevronRight,
  Send,
  FilePlus,
  Users,
  ArrowUpRight,
  CheckCircle2,
  X,
  Lock,
  Info,
  Clock,
  XCircle,
  ShieldAlert,
  User as UserIcon,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { HaitongLogo } from './HaitongLogo';
import { AccountDetailPage } from './AccountDetailPage';
import { ProfileModal } from './ProfileModal';
import {
  TransferOperationsForm,
  OutgoingTransferSubmitPayload
} from './TransferOperationsForm';
import {
  OVERDRAFT_FACILITY,
  TRANSFER_OPTIONS,
  PAYMENT_OPTIONS,
  calculateTotalAssetBalance,
  calculatePendingOutgoingForAccount,
  formatUSD
} from '../data/dashboardData';
import { ActionOption, BankAccount, TransferRecord } from '../types';
import { useAuth } from '../context/AuthContext';
import {
  completeTransferAtomically,
  createTransferRecord,
  seedDefaultAccountsIfEmpty,
  subscribeToUserAccounts,
  subscribeToUserTransfers,
  updateTransferStatusOnly
} from '../lib/firestoreService';

function maskAcc(accountNumber: string): string {
  const cleaned = accountNumber.replace(/\s+/g, '');
  return `•••• ${cleaned.slice(-4)}`;
}

function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

interface ClientDashboardProps {
  onOpenAdmin: () => void;
}

export const ClientDashboard: React.FC<ClientDashboardProps> = ({ onOpenAdmin }) => {
  const { user, profile, emailVerified, isAdmin, isDeactivated, logout } = useAuth();

  const [accounts, setAccounts] = useState<BankAccount[]>([]);
  const [transferHistory, setTransferHistory] = useState<TransferRecord[]>([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [dataError, setDataError] = useState<string | null>(null);
  const [actionBusyId, setActionBusyId] = useState<string | null>(null);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const seededUidRef = useRef<string | null>(null);

  const [transferMenuOpen, setTransferMenuOpen] = useState(false);
  const [paymentMenuOpen, setPaymentMenuOpen] = useState(false);
  const [activeAction, setActiveAction] = useState<{
    type: 'Transfer' | 'Payment';
    option: ActionOption;
  } | null>(null);
  const [selectedSourceAccount, setSelectedSourceAccount] = useState('chk-acc');
  const [actionSubmitted, setActionSubmitted] = useState(false);

  // Payment Operations inline Transfer Form state
  const [selectedTransferChannelId, setSelectedTransferChannelId] = useState<string | null>(null);
  const [selectedDetailAccountId, setSelectedDetailAccountId] = useState<string | null>(null);
  const [holdModalRecord, setHoldModalRecord] = useState<TransferRecord | null>(null);

  const selectedDetailAccount = useMemo(
    () => accounts.find((a) => a.id === selectedDetailAccountId) ?? null,
    [accounts, selectedDetailAccountId]
  );

  const transferRef = useRef<HTMLDivElement>(null);
  const paymentRef = useRef<HTMLDivElement>(null);
  const paymentOperationsRef = useRef<HTMLDivElement>(null);

  const uid = user?.uid ?? null;
  const displayName = profile?.fullName || user?.displayName || user?.email?.split('@')[0] || 'Client';
  const accountIdentifier = profile?.email || user?.email || '';

  useEffect(() => {
    if (!uid || !emailVerified || isDeactivated || !profile) {
      return;
    }

    let cancelled = false;
    setDataLoading(true);
    setDataError(null);

    let unsubAccounts: (() => void) | undefined;
    let unsubTransfers: (() => void) | undefined;

    const init = async () => {
      try {
        if (seededUidRef.current !== uid) {
          await seedDefaultAccountsIfEmpty(uid);
          seededUidRef.current = uid;
        }
        if (cancelled) return;

        unsubAccounts = subscribeToUserAccounts(
          uid,
          (nextAccounts) => {
            if (cancelled) return;
            setAccounts(nextAccounts);
            if (nextAccounts.length > 0) {
              setSelectedSourceAccount((prev) =>
                nextAccounts.some((a) => a.id === prev) ? prev : nextAccounts[0].id
              );
            }
            setDataLoading(false);
          },
          () => {
            if (!cancelled) {
              setDataError('Unable to load your accounts. Please refresh or contact support.');
              setDataLoading(false);
            }
          }
        );

        unsubTransfers = subscribeToUserTransfers(
          uid,
          (nextTransfers) => {
            if (!cancelled) {
              setTransferHistory(nextTransfers);
            }
          },
          () => {
            if (!cancelled) {
              setDataError('Unable to load your transfer history.');
            }
          }
        );
      } catch {
        if (!cancelled) {
          setDataError('Unable to initialize your account data. Make sure Firestore rules are deployed.');
          setDataLoading(false);
        }
      }
    };

    void init();

    return () => {
      cancelled = true;
      unsubAccounts?.();
      unsubTransfers?.();
    };
  }, [uid, emailVerified, isDeactivated, profile]);

  const pendingByAccount = useMemo(() => {
    const map: Record<string, number> = {};
    for (const acc of accounts) {
      map[acc.id] = calculatePendingOutgoingForAccount(acc.id, transferHistory);
    }
    return map;
  }, [accounts, transferHistory]);

  const totalPendingHolds = useMemo(
    () => Object.values(pendingByAccount).reduce((sum, val) => sum + val, 0),
    [pendingByAccount]
  );

  const totalAccountBalance = useMemo(
    () => calculateTotalAssetBalance(accounts),
    [accounts]
  );

  const sortedHistory = useMemo(
    () =>
      [...transferHistory].sort(
        (a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
      ),
    [transferHistory]
  );

  const handleSubmitOutgoingTransfer = async (
    payload: OutgoingTransferSubmitPayload
  ): Promise<{ ok: boolean; error?: string; record?: TransferRecord }> => {
    if (!uid) {
      return { ok: false, error: 'You must be signed in to submit a transfer.' };
    }
    const fromAcc = accounts.find((a) => a.id === payload.fromAccountId);
    const toAcc = payload.isInternal
      ? accounts.find((a) => a.id === payload.toAccountId)
      : null;

    if (!fromAcc || (payload.isInternal && !toAcc)) {
      return { ok: false, error: 'Selected source or destination account was not found.' };
    }
    if (payload.isInternal && toAcc && fromAcc.id === toAcc.id) {
      return { ok: false, error: 'Source and destination accounts must be different.' };
    }

    const amount = Math.round(payload.amount * 100) / 100;
    if (!Number.isFinite(amount) || amount <= 0) {
      return { ok: false, error: 'Amount must be greater than 0.' };
    }

    const currentHold = calculatePendingOutgoingForAccount(fromAcc.id, transferHistory);
    const availableBalance = Math.max(0, Math.round((fromAcc.balance - currentHold) * 100) / 100);

    if (amount > availableBalance) {
      return {
        ok: false,
        error: `Amount exceeds available balance of ${fromAcc.name} (${formatUSD(availableBalance)} available after ${formatUSD(currentHold)} pending holds).`
      };
    }

    const newRecord: TransferRecord = {
      id: `TRF-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
      ownerId: uid,
      submittedAt: new Date().toISOString(),
      transferDate: payload.transferDate,
      fromAccountId: fromAcc.id,
      fromAccountName: fromAcc.name,
      fromAccountNumber: fromAcc.accountNumber,
      toAccountId: payload.isInternal && toAcc ? toAcc.id : payload.toAccountId,
      toAccountName: payload.isInternal && toAcc ? toAcc.name : payload.toAccountName,
      toAccountNumber: payload.isInternal && toAcc ? toAcc.accountNumber : payload.toAccountNumber,
      amount,
      currency: fromAcc.currency,
      reference: payload.reference,
      status: 'On Hold – Security Verification Required',
      channelId: payload.channelId,
      channelLabel: payload.channelLabel,
      isInternal: payload.isInternal
    };

    try {
      await createTransferRecord(uid, newRecord);
      setDataError(null);
      setHoldModalRecord(newRecord);
      return { ok: true, record: newRecord };
    } catch {
      return {
        ok: false,
        error: 'Unable to save transfer record. Please verify your account status and try again.'
      };
    }
  };

  const handleApproveSecurityVerification = async (transferId: string) => {
    if (!uid || actionBusyId) return;
    setActionBusyId(transferId);
    setDataError(null);
    try {
      await updateTransferStatusOnly(uid, transferId, 'Initiating');
      if (holdModalRecord?.id === transferId) {
        setHoldModalRecord(null);
      }
    } catch {
      setDataError('Could not update transfer status. Please try again.');
    } finally {
      setActionBusyId(null);
    }
  };

  const handleCancelTransfer = async (transferId: string) => {
    if (!uid || actionBusyId) return;
    setActionBusyId(transferId);
    setDataError(null);
    try {
      await updateTransferStatusOnly(uid, transferId, 'Cancelled');
      if (holdModalRecord?.id === transferId) {
        setHoldModalRecord(null);
      }
    } catch {
      setDataError('Could not cancel transfer. Please try again.');
    } finally {
      setActionBusyId(null);
    }
  };

  const handleCompleteTransfer = async (transferId: string) => {
    if (!uid || actionBusyId) return;
    const target = transferHistory.find((t) => t.id === transferId);
    if (!target || target.status !== 'Initiating') return;

    const sourceAcc = accounts.find((a) => a.id === target.fromAccountId);
    setActionBusyId(transferId);
    setDataError(null);
    try {
      if (!sourceAcc || sourceAcc.balance < target.amount) {
        await updateTransferStatusOnly(uid, transferId, 'Failed');
        return;
      }

      const destAcc =
        target.isInternal !== false
          ? accounts.find((a) => a.id === target.toAccountId) ?? null
          : null;

      await completeTransferAtomically(uid, target, sourceAcc, destAcc);
    } catch {
      setDataError('Could not complete transfer settlement. Please try again.');
    } finally {
      setActionBusyId(null);
    }
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (transferRef.current && !transferRef.current.contains(e.target as Node)) {
        setTransferMenuOpen(false);
      }
      if (paymentRef.current && !paymentRef.current.contains(e.target as Node)) {
        setPaymentMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getAccountIcon = (id: string) => {
    switch (id) {
      case 'inv-acc':
        return <TrendingUp className="w-3.5 h-3.5" />;
      case 'sal-acc':
        return <Briefcase className="w-3.5 h-3.5" />;
      case 'ovs-acc':
        return <Globe className="w-3.5 h-3.5" />;
      case 'chk-acc':
      default:
        return <Landmark className="w-3.5 h-3.5" />;
    }
  };

  const handleSelectTransferChannel = (option: ActionOption) => {
    setTransferMenuOpen(false);
    setPaymentMenuOpen(false);
    setSelectedTransferChannelId(option.id);
    setTimeout(() => {
      paymentOperationsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 50);
  };

  const openActionModal = (type: 'Transfer' | 'Payment', option: ActionOption) => {
    setTransferMenuOpen(false);
    setPaymentMenuOpen(false);
    setActionSubmitted(false);
    setActiveAction({ type, option });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#6FA3D2] to-[#8FB5DA] text-[#0A2A43] flex flex-col font-sans">
      {/* Top Authenticated Navigation Header */}
      <header className="sticky top-0 z-40 bg-gradient-to-b from-[#0560B0] to-[#1668B5] text-white border-b border-white/20 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <HaitongLogo variant="light" showTagline={false} />
            <div className="hidden sm:flex items-center gap-2 pl-4 border-l border-white/25">
              <span className="text-[11px] uppercase tracking-wider font-bold text-[#EAF2FA]">
                Private &amp; Corporate Dashboard
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#4DC3C0] text-[#0A2A43]">
                {isAdmin ? 'Admin Access' : 'Client Access'}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-white bg-white/15 px-3.5 py-1.5 rounded-full border border-white/25">
              <span>Welcome {displayName}</span>
            </div>

            <button
              type="button"
              onClick={() => setProfileModalOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold uppercase tracking-wider bg-white/15 hover:bg-white text-white hover:text-[#0B5CAD] border border-white/30 transition-all cursor-pointer"
            >
              <UserIcon className="w-3.5 h-3.5" />
              <span>My Profile</span>
            </button>

            {isAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                aria-label="Open Admin Dashboard"
                title="Open Admin Dashboard"
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold uppercase tracking-wider bg-[#4DC3C0] hover:bg-white text-[#0A2A43] border border-[#4DC3C0] transition-all cursor-pointer shadow-sm"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Admin Dashboard</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => void logout()}
              className="flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider bg-white hover:bg-[#0B5CAD] text-[#0B5CAD] hover:text-white border border-white hover:border-[#0B5CAD] transition-all cursor-pointer shadow-sm"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Dashboard Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-6">
        {dataError && (
          <div
            role="alert"
            className="bg-[#D9534F]/10 border border-[#D9534F]/40 text-[#9E2A27] rounded-xl px-4 py-3 text-xs font-semibold flex items-center justify-between gap-3 bg-white/95 shadow-sm"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-[#D9534F] flex-shrink-0" />
              <span>{dataError}</span>
            </div>
            <button
              type="button"
              onClick={() => setDataError(null)}
              className="p-1 rounded-full hover:bg-[#D9534F]/15 cursor-pointer"
              aria-label="Dismiss error"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {dataLoading ? (
          <div className="bg-white rounded-2xl border border-[#C9DCEE] p-12 text-center shadow-md space-y-3">
            <Loader2 className="w-7 h-7 animate-spin text-[#0B5CAD] mx-auto" />
            <p className="text-sm font-bold text-[#0B5CAD]">Loading your accounts…</p>
            <p className="text-xs text-[#0A2A43]/70">Syncing securely with your profile ledger.</p>
          </div>
        ) : selectedDetailAccount ? (
          <AccountDetailPage
            account={selectedDetailAccount}
            allAccounts={accounts}
            pendingHold={pendingByAccount[selectedDetailAccount.id] || 0}
            transferHistory={transferHistory}
            onSelectAccount={(id) => {
              setSelectedDetailAccountId(id);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onBack={() => {
              setSelectedDetailAccountId(null);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : (
          <>
        {/* Top Row: Compact 50%-Sized Consolidated Asset Liquidity Box + Action Buttons */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Compact Consolidated Asset Liquidity Box (~50% width and height) */}
          <section
            aria-label="Consolidated Asset Liquidity"
            className="w-full lg:w-1/2 bg-gradient-to-br from-[#0A3A5C] via-[#0B4A6B] to-[#1F7F95] rounded-xl p-3.5 sm:p-4 text-white shadow-lg border border-white/20"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#4DC3C0]">
                  <Lock className="w-3 h-3 text-[#4DC3C0]" />
                  <span>Consolidated Asset Liquidity (USD)</span>
                </div>
                <p className="text-xs font-semibold text-[#EAF2FA]">Total Account Balance</p>
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold tracking-tight font-mono text-white">
                {formatUSD(totalAccountBalance)}
              </div>
            </div>
            {totalPendingHolds > 0 && (
              <div className="mt-2 pt-2 border-t border-white/15 flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold">
                <span className="text-[#F6D9A8] flex items-center gap-1.5">
                  <Clock className="w-3 h-3 text-[#F6D9A8]" />
                  <span>Pending / Reserved Holds: {formatUSD(totalPendingHolds)}</span>
                </span>
                <span className="text-[#4DC3C0] font-mono">
                  Available Liquid: {formatUSD(Math.max(0, totalAccountBalance - totalPendingHolds))}
                </span>
              </div>
            )}
            <p className="text-[10px] text-[#EAF2FA]/90 flex items-center gap-1.5 mt-2 pt-2 border-t border-white/15">
              <CheckCircle2 className="w-3 h-3 text-[#4DC3C0] flex-shrink-0" />
              <span>
                Sum of settled Investment, Salary, Overseas Payment &amp; Checking balances (excludes Overdraft Facility)
              </span>
            </p>
          </section>

          {/* Action Buttons Section (Transfer & Payment with Interactive Sub-Menus) */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {/* TRANSFER ACTION BUTTON + SUBMENU */}
            <div className="relative" ref={transferRef}>
              <button
                type="button"
                onClick={() => {
                  setTransferMenuOpen(!transferMenuOpen);
                  setPaymentMenuOpen(false);
                }}
                aria-expanded={transferMenuOpen}
                className="w-full sm:w-auto px-6 py-3 rounded-full bg-white hover:bg-[#0B5CAD] text-[#0B5CAD] hover:text-white border border-white hover:border-[#0B5CAD] font-bold text-xs uppercase tracking-wider shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
                <span>Transfer</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${
                    transferMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {transferMenuOpen && (
                <div className="absolute right-0 sm:left-0 lg:right-0 lg:left-auto mt-2 w-72 bg-white text-[#0A2A43] rounded-xl shadow-2xl border border-[#C9DCEE] p-2 z-50 animate-in fade-in">
                  <div className="px-3 py-2 border-b border-[#C9DCEE] mb-1">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#0B5CAD]">
                      Transfer Operations
                    </p>
                  </div>
                  {TRANSFER_OPTIONS.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => handleSelectTransferChannel(option)}
                      className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-[#EAF2FA] transition-colors flex items-start justify-between gap-2 group cursor-pointer"
                    >
                      <div>
                        <span className="text-xs font-bold text-[#0B5CAD] group-hover:text-[#0560B0] block">
                          {option.label}
                        </span>
                        <span className="text-[11px] text-[#0A2A43]/75 block">
                          {option.description}
                        </span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#4DC3C0] group-hover:text-[#0B5CAD] mt-0.5 flex-shrink-0" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* PAYMENT ACTION BUTTON + SUBMENU */}
            <div className="relative" ref={paymentRef}>
              <button
                type="button"
                onClick={() => {
                  setPaymentMenuOpen(!paymentMenuOpen);
                  setTransferMenuOpen(false);
                }}
                aria-expanded={paymentMenuOpen}
                className="w-full sm:w-auto px-6 py-3 rounded-full bg-white hover:bg-[#0B5CAD] text-[#0B5CAD] hover:text-white border border-white hover:border-[#0B5CAD] font-bold text-xs uppercase tracking-wider shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
              >
                <DollarSign className="w-3.5 h-3.5" />
                <span>Payment</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${
                    paymentMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {paymentMenuOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white text-[#0A2A43] rounded-xl shadow-2xl border border-[#C9DCEE] p-2 z-50 animate-in fade-in">
                  <div className="px-3 py-2 border-b border-[#C9DCEE] mb-1">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#0B5CAD]">
                      Payment Management
                    </p>
                  </div>
                  {PAYMENT_OPTIONS.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => openActionModal('Payment', option)}
                      className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-[#EAF2FA] transition-colors flex items-start justify-between gap-2 group cursor-pointer"
                    >
                      <div>
                        <span className="text-xs font-bold text-[#0B5CAD] group-hover:text-[#0560B0] block">
                          {option.label}
                        </span>
                        <span className="text-[11px] text-[#0A2A43]/75 block">
                          {option.description}
                        </span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#4DC3C0] group-hover:text-[#0B5CAD] mt-0.5 flex-shrink-0" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Quick Action Panels (Transfer Channels & Payment Operations) */}
        <section aria-label="Quick Banking Actions" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Transfer Channels */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-[#C9DCEE] p-6 shadow-md">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-[#EAF2FA] text-[#0B5CAD] border border-[#C9DCEE]">
                  <ArrowLeftRight className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-extrabold text-[#0B5CAD] uppercase tracking-wider">
                    Transfer Channels
                  </h2>
                  <p className="text-xs text-[#0A2A43]/70">Select an active transfer rail</p>
                </div>
              </div>
              <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-[#2E9E6B]/15 text-[#1F704B] border border-[#2E9E6B]/30">
                Enabled
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {TRANSFER_OPTIONS.map((opt) => {
                const isSelected = selectedTransferChannelId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSelectTransferChannel(opt)}
                    className={`px-3.5 py-2 rounded-full text-xs font-bold border transition-all cursor-pointer active:scale-95 flex items-center gap-1.5 ${
                      isSelected
                        ? 'bg-[#0B5CAD] text-white border-[#0B5CAD] shadow-sm'
                        : 'bg-[#EAF2FA] hover:bg-[#0B5CAD] text-[#0B5CAD] hover:text-white border-[#C9DCEE] hover:border-[#0B5CAD]'
                    }`}
                  >
                    <span>{opt.label}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 opacity-80" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Payment Operations */}
          <div
            ref={paymentOperationsRef}
            className="lg:col-span-7 bg-white rounded-2xl border border-[#C9DCEE] p-6 shadow-md"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-[#EAF2FA] text-[#0B5CAD] border border-[#C9DCEE]">
                  <Send className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-extrabold text-[#0B5CAD] uppercase tracking-wider">
                    Payment Operations
                  </h2>
                  <p className="text-xs text-[#0A2A43]/70">Manage templates, batches &amp; bills</p>
                </div>
              </div>
              <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-[#2E9E6B]/15 text-[#1F704B] border border-[#2E9E6B]/30">
                Enabled
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {PAYMENT_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => openActionModal('Payment', opt)}
                  className="px-3.5 py-2 rounded-full text-xs font-bold bg-[#EAF2FA] hover:bg-[#0B5CAD] text-[#0B5CAD] hover:text-white border border-[#C9DCEE] hover:border-[#0B5CAD] transition-all cursor-pointer active:scale-95 flex items-center gap-1.5"
                >
                  {opt.id === 'new-payment' && <Send className="w-3.5 h-3.5" />}
                  {opt.id === 'add-new-template' && <FilePlus className="w-3.5 h-3.5" />}
                  {opt.id === 'create-group' && <Users className="w-3.5 h-3.5" />}
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>

            {selectedTransferChannelId && accounts.length > 0 && (
              <TransferOperationsForm
                selectedChannelId={selectedTransferChannelId}
                accounts={accounts}
                pendingByAccount={pendingByAccount}
                onSubmitOutgoingTransfer={handleSubmitOutgoingTransfer}
                onOpenSecurityHoldModal={(record) => setHoldModalRecord(record)}
                onChangeChannel={(channelId) => setSelectedTransferChannelId(channelId)}
                onClose={() => setSelectedTransferChannelId(null)}
              />
            )}
          </div>
        </section>

        {/* A. ASSET OVERVIEW SECTION + OVERDRAFT FACILITY (Wrapped in light panel for WCAG AA contrast on sky-blue background) */}
        <div className="bg-white rounded-2xl border border-[#C9DCEE] p-5 sm:p-6 shadow-md">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <section aria-labelledby="asset-overview-heading" className="lg:col-span-7 space-y-3">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#0B5CAD]">
                    Asset Overview
                  </span>
                  <h2 id="asset-overview-heading" className="text-lg font-extrabold text-[#0B5CAD] uppercase tracking-tight">
                    Cash &amp; Investment Accounts
                  </h2>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="text-[11px] font-mono text-[#0A2A43] bg-[#EAF2FA] px-3 py-1 rounded-full border border-[#C9DCEE] shadow-xs">
                    Total Assets: <strong className="text-[#0B5CAD]">{formatUSD(totalAccountBalance)}</strong>
                  </div>
                  {totalPendingHolds > 0 && (
                    <div className="text-[11px] font-mono text-amber-800 bg-amber-50 px-3 py-1 rounded-full border border-amber-300 shadow-xs">
                      Held for Pending: <strong>{formatUSD(totalPendingHolds)}</strong>
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {accounts.map((account) => {
                  const pendingHold = pendingByAccount[account.id] || 0;
                  const availableBalance = Math.max(0, account.balance - pendingHold);
                  return (
                    <div
                      key={account.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => {
                        setSelectedDetailAccountId(account.id);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedDetailAccountId(account.id);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }
                      }}
                      aria-label={`Open ${account.name} details and transaction history`}
                      className="bg-white rounded-xl border border-[#C9DCEE] p-3 shadow-sm hover:shadow-md hover:border-[#0B5CAD]/50 transition-all flex flex-col justify-between min-h-[144px] cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#0B5CAD]"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <div className="p-1.5 rounded-lg bg-[#EAF2FA] text-[#0B5CAD] border border-[#C9DCEE]">
                            {getAccountIcon(account.id)}
                          </div>
                          <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-[#2E9E6B]/15 text-[#1F704B] border border-[#2E9E6B]/30">
                            USD
                          </span>
                        </div>

                        <h3 className="text-xs font-bold text-[#0B5CAD] leading-tight truncate">
                          {account.name}
                        </h3>
                        <p className="text-[9px] font-mono text-[#0A2A43]/60 truncate mt-0.5">
                          {account.accountNumber}
                        </p>
                      </div>

                      <div className="mt-2 pt-2 border-t border-[#C9DCEE]/70 space-y-1">
                        <div>
                          <span className="text-[9px] uppercase font-bold tracking-wider text-[#0A2A43]/60 block">
                            Settled Balance
                          </span>
                          <div className="text-base sm:text-lg font-extrabold text-[#0B5CAD] font-mono tracking-tight">
                            {formatUSD(account.balance)}
                          </div>
                        </div>

                        <div className="pt-1 border-t border-dashed border-[#C9DCEE] text-[10px] space-y-0.5">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[#0A2A43]/65">Pending/Reserved:</span>
                            <span
                              className={`font-mono font-bold ${
                                pendingHold > 0 ? 'text-amber-700' : 'text-[#0A2A43]/50'
                              }`}
                            >
                              {pendingHold > 0 ? `-${formatUSD(pendingHold)}` : '$0'}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[#0A2A43]/75 font-semibold">Available:</span>
                            <span className="font-mono font-bold text-[#2E9E6B]">
                              {formatUSD(availableBalance)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* SEPARATE & VISUALLY DISTINCT: OVERDRAFT FACILITY */}
            {(() => {
              const availableOverdraft = Math.max(
                0,
                OVERDRAFT_FACILITY.approvedLimit - OVERDRAFT_FACILITY.balance
              );
              const utilizationPct =
                OVERDRAFT_FACILITY.approvedLimit > 0
                  ? Math.round((OVERDRAFT_FACILITY.balance / OVERDRAFT_FACILITY.approvedLimit) * 100)
                  : 0;
              const isHighUtilization = utilizationPct > 75;

              return (
                <section aria-labelledby="overdraft-facility-heading" className="lg:col-span-5 space-y-3">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#0B5CAD]">
                      Separate Credit Facility
                    </span>
                    <h2 id="overdraft-facility-heading" className="text-lg font-extrabold text-[#0B5CAD] uppercase tracking-tight">
                      Overdraft &amp; Revolving Facilities
                    </h2>
                  </div>

                  <div
                    className={`bg-[#EAF2FA] text-[#0A2A43] rounded-xl border border-[#C9DCEE] border-l-[3px] ${
                      isHighUtilization ? 'border-l-[#D9534F]' : 'border-l-[#0B5CAD]'
                    } p-4 sm:p-5 shadow-sm`}
                  >
                    {/* Top Row: Details (Left) & Overdrawn Balance (Right) */}
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div className="flex items-start gap-3 min-w-0">
                        {/* Bank/Account with downward draw arrow icon */}
                        <div className="p-2.5 rounded-lg bg-white border border-[#C9DCEE] text-[#0B5CAD] flex-shrink-0">
                          <svg
                            viewBox="0 0 24 24"
                            className="w-5 h-5"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <path d="M3 10h12" />
                            <path d="M4 10V18" />
                            <path d="M8 10V18" />
                            <path d="M12 10V18" />
                            <path d="M2 18h14" />
                            <path d="M9 4 2 8h14L9 4z" />
                            <path d="M19 8v10" />
                            <path d="m16 15 3 3 3-3" />
                          </svg>
                        </div>

                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-sm font-bold text-[#0B5CAD]">
                              {OVERDRAFT_FACILITY.name}
                            </h3>
                            <div className="relative group inline-flex">
                              <span
                                tabIndex={0}
                                title="Overdraft balances are shown separately and are not included in Total Account Balance."
                                className="inline-flex items-center gap-1 text-[9px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white text-[#0A2A43]/80 border border-[#C9DCEE] cursor-help focus:outline-none focus:ring-1 focus:ring-[#0B5CAD]"
                              >
                                <Info className="w-2.5 h-2.5 text-[#0B5CAD]" />
                                <span>EXCLUDED FROM TOTAL</span>
                              </span>
                              <div
                                role="tooltip"
                                className="pointer-events-none opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-150 absolute left-0 bottom-full mb-2 w-60 p-2 rounded-lg bg-[#0A3A5C] text-white text-[10px] leading-snug border border-[#C9DCEE]/30 shadow-xl z-30"
                              >
                                Overdraft balances are shown separately and are not included in Total Account Balance.
                              </div>
                            </div>
                          </div>

                          <p className="text-[11px] font-mono text-[#0A2A43]/70">
                            {OVERDRAFT_FACILITY.accountNumber}
                          </p>

                          <p className="text-[11px] text-[#0A2A43]/85 leading-snug">
                            {OVERDRAFT_FACILITY.description}
                          </p>
                        </div>
                      </div>

                      <div className="sm:text-right border-t sm:border-t-0 sm:border-l border-[#C9DCEE] pt-3 sm:pt-0 sm:pl-4 flex-shrink-0">
                        <span className="text-[10px] uppercase font-bold tracking-wider text-[#0A2A43]/70 block">
                          OVERDRAWN BALANCE
                        </span>
                        <div
                          className={`text-2xl font-extrabold font-mono mt-0.5 tracking-tight ${
                            OVERDRAFT_FACILITY.balance > 0 ? 'text-[#D9534F]' : 'text-[#0A2A43]'
                          }`}
                        >
                          {OVERDRAFT_FACILITY.balance > 0
                            ? `-${formatUSD(OVERDRAFT_FACILITY.balance)}`
                            : formatUSD(0)}
                        </div>
                        <span className="text-[10px] font-medium text-[#0A2A43]/75 block mt-0.5">
                          {OVERDRAFT_FACILITY.status}
                        </span>
                      </div>
                    </div>

                    {/* Key Overdraft Metrics Row */}
                    <div className="mt-4 pt-3.5 border-t border-[#C9DCEE] grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-3">
                      <div className="min-w-0">
                        <span className="text-[9px] uppercase font-semibold tracking-wider text-[#0A2A43]/70 block">
                          Approved Limit
                        </span>
                        <span className="text-xs font-mono font-bold text-[#0A2A43] mt-0.5 block">
                          {formatUSD(OVERDRAFT_FACILITY.approvedLimit)}
                        </span>
                      </div>

                      <div className="min-w-0">
                        <span className="text-[9px] uppercase font-semibold tracking-wider text-[#0A2A43]/70 block">
                          Available Overdraft
                        </span>
                        <span className="text-xs font-mono font-bold text-[#2E9E6B] mt-0.5 block">
                          {formatUSD(availableOverdraft)}
                        </span>
                      </div>

                      <div className="min-w-0">
                        <span className="text-[9px] uppercase font-semibold tracking-wider text-[#0A2A43]/70 block">
                          Interest Rate
                        </span>
                        <span className="text-xs font-mono font-bold text-[#0A2A43] mt-0.5 block">
                          {OVERDRAFT_FACILITY.interestRatePercent.toFixed(2)}% p.a.
                        </span>
                      </div>

                      <div className="col-span-2 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[9px] uppercase font-semibold tracking-wider text-[#0A2A43]/70">
                            Utilization
                          </span>
                          <span
                            className={`text-[11px] font-mono font-bold ${
                              isHighUtilization ? 'text-[#D9534F]' : 'text-[#0B5CAD]'
                            }`}
                          >
                            {utilizationPct}%
                          </span>
                        </div>
                        <div className="h-1.5 w-full bg-white border border-[#C9DCEE] rounded-full overflow-hidden mt-1.5">
                          <div
                            className={`h-full rounded-full transition-all ${
                              isHighUtilization ? 'bg-[#D9534F]' : 'bg-[#4DC3C0]'
                            }`}
                            style={{ width: `${Math.min(100, utilizationPct)}%` }}
                          />
                        </div>
                      </div>

                      <div className="col-span-2 sm:col-span-1 min-w-0">
                        <span className="text-[9px] uppercase font-semibold tracking-wider text-[#0A2A43]/70 block">
                          Review / Expiry
                        </span>
                        <span className="text-xs font-mono font-bold text-[#0A2A43] mt-0.5 block">
                          {OVERDRAFT_FACILITY.reviewDate}
                        </span>
                      </div>
                    </div>
                  </div>
                </section>
              );
            })()}
          </div>
        </div>

        {/* INTERNAL TRANSFER HISTORY LEDGER */}
        <section
          aria-labelledby="transfer-history-heading"
          className="bg-white rounded-2xl border border-[#C9DCEE] p-5 sm:p-6 shadow-md space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#0B5CAD]">
                Internal Account Ledger
              </span>
              <h2
                id="transfer-history-heading"
                className="text-lg font-extrabold text-[#0B5CAD] uppercase tracking-tight"
              >
                Transfer History
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
              <span className="px-2.5 py-1 rounded-full bg-[#D9534F]/10 text-[#9E2A27] border border-[#D9534F]/40 inline-flex items-center gap-1">
                <Lock className="w-3 h-3" />
                On Hold:{' '}
                {
                  sortedHistory.filter(
                    (t) => t.status === 'On Hold – Security Verification Required'
                  ).length
                }
              </span>
              <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-300">
                Initiating: {sortedHistory.filter((t) => t.status === 'Initiating').length}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-[#2E9E6B]/15 text-[#1F704B] border border-[#2E9E6B]/30">
                Completed: {sortedHistory.filter((t) => t.status === 'Completed').length}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 border border-slate-300">
                Cancelled: {sortedHistory.filter((t) => t.status === 'Cancelled').length}
              </span>
            </div>
          </div>

          {sortedHistory.length === 0 ? (
            <div className="bg-[#EAF2FA]/60 border border-[#C9DCEE] rounded-xl p-6 text-center text-xs text-[#0A2A43]/75">
              No outgoing transfers have been submitted yet. Select any channel under{' '}
              <strong className="text-[#0B5CAD]">Transfer Channels</strong> to initiate a transfer.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#C9DCEE] text-[10px] font-bold uppercase tracking-wider text-[#0B5CAD] bg-[#EAF2FA]/70">
                    <th className="py-2.5 px-3 rounded-tl-lg">Date / Time</th>
                    <th className="py-2.5 px-3">From Account</th>
                    <th className="py-2.5 px-3">To Account / Beneficiary</th>
                    <th className="py-2.5 px-3">Amount</th>
                    <th className="py-2.5 px-3">Reference</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3 text-right rounded-tr-lg">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#C9DCEE]/70">
                  {sortedHistory.map((item) => {
                    const isOnHold = item.status === 'On Hold – Security Verification Required';
                    const statusBadgeClass = isOnHold
                      ? 'bg-[#D9534F]/10 text-[#9E2A27] border-[#D9534F]/40'
                      : item.status === 'Initiating'
                        ? 'bg-amber-50 text-amber-800 border-amber-300'
                        : item.status === 'Completed'
                          ? 'bg-[#2E9E6B]/15 text-[#1F704B] border-[#2E9E6B]/30'
                          : item.status === 'Cancelled'
                            ? 'bg-slate-100 text-slate-600 border-slate-300'
                            : 'bg-[#D9534F]/10 text-[#9E2A27] border-[#D9534F]/30';

                    return (
                      <tr key={item.id} className="hover:bg-[#EAF2FA]/40 transition-colors">
                        <td className="py-3 px-3 whitespace-nowrap">
                          <div className="font-semibold text-[#0A2A43]">
                            {formatDateTime(item.submittedAt)}
                          </div>
                          <div className="text-[10px] text-[#0A2A43]/60 font-mono">
                            Value: {item.transferDate}
                          </div>
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <div className="font-bold text-[#0A2A43]">{item.fromAccountName}</div>
                          <div className="text-[10px] font-mono text-[#0A2A43]/60">
                            {maskAcc(item.fromAccountNumber)}
                          </div>
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <div className="font-bold text-[#0A2A43]">{item.toAccountName}</div>
                          <div className="text-[10px] font-mono text-[#0A2A43]/60">
                            {maskAcc(item.toAccountNumber)}
                          </div>
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap font-mono font-bold text-[#0B5CAD]">
                          {formatUSD(item.amount)}{' '}
                          <span className="text-[10px] font-sans text-[#0A2A43]/70">
                            {item.currency}
                          </span>
                        </td>
                        <td className="py-3 px-3 max-w-[200px] truncate text-[#0A2A43]/85">
                          {item.reference || '—'}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${statusBadgeClass}`}
                          >
                            {isOnHold && <Lock className="w-3 h-3 text-[#D9534F] flex-shrink-0" />}
                            {item.status === 'Initiating' && (
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                            )}
                            {item.status}
                          </span>
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap text-right">
                          {isOnHold ? (
                            <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => setHoldModalRecord(item)}
                                title="View two-factor security hold instructions"
                                className="px-2.5 py-1 rounded-full bg-[#EAF2FA] hover:bg-[#0B5CAD] text-[#0B5CAD] hover:text-white border border-[#C9DCEE] text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
                              >
                                Hold Info
                              </button>
                              <button
                                type="button"
                                disabled={actionBusyId === item.id}
                                onClick={() => void handleApproveSecurityVerification(item.id)}
                                title="Simulate Customer Support 2FA approval to move transfer to Initiating"
                                className="px-2.5 py-1 rounded-full bg-[#0B5CAD]/10 hover:bg-[#0B5CAD] text-[#0B5CAD] hover:text-white border border-[#0B5CAD]/40 text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50"
                              >
                                Simulate Support Verification Approved
                              </button>
                              <button
                                type="button"
                                disabled={actionBusyId === item.id}
                                onClick={() => void handleCancelTransfer(item.id)}
                                title="Cancel held transfer and release hold"
                                className="px-2.5 py-1 rounded-full bg-white hover:bg-[#D9534F] text-[#D9534F] hover:text-white border border-[#D9534F]/50 text-[10px] font-bold uppercase tracking-wider transition-colors inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                              >
                                <XCircle className="w-3 h-3" />
                                <span>Cancel</span>
                              </button>
                            </div>
                          ) : item.status === 'Initiating' ? (
                            <div className="inline-flex items-center justify-end gap-1.5">
                              {isAdmin ? (
                                <button
                                  type="button"
                                  disabled={actionBusyId === item.id}
                                  onClick={() => void handleCompleteTransfer(item.id)}
                                  title="Settle transfer and move funds (admin only)"
                                  className="px-2.5 py-1 rounded-full bg-[#2E9E6B]/10 hover:bg-[#2E9E6B] text-[#1F704B] hover:text-white border border-[#2E9E6B]/40 text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50"
                                >
                                  Complete
                                </button>
                              ) : (
                                <span className="text-[10px] font-semibold text-amber-800 px-2">
                                  Pending settlement
                                </span>
                              )}
                              <button
                                type="button"
                                disabled={actionBusyId === item.id}
                                onClick={() => void handleCancelTransfer(item.id)}
                                title="Cancel pending transfer and release hold"
                                className="px-2.5 py-1 rounded-full bg-white hover:bg-[#D9534F] text-[#D9534F] hover:text-white border border-[#D9534F]/50 text-[10px] font-bold uppercase tracking-wider transition-colors inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                              >
                                <XCircle className="w-3 h-3" />
                                <span>Cancel</span>
                              </button>
                            </div>
                          ) : (
                            <span className="text-[10px] text-[#0A2A43]/45 font-medium">
                              —
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
          </>
        )}
      </main>

      {/* Interactive Modal for Payment Sub-options */}
      {activeAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A3A5C]/75 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl border border-[#C9DCEE] max-w-md w-full overflow-hidden">
            <div className="bg-gradient-to-b from-[#0560B0] to-[#1668B5] text-white p-5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                {activeAction.type === 'Transfer' ? (
                  <ArrowLeftRight className="w-4 h-4 text-[#4DC3C0]" />
                ) : (
                  <DollarSign className="w-4 h-4 text-[#4DC3C0]" />
                )}
                <span className="text-xs font-bold uppercase tracking-wider">
                  {activeAction.type} — {activeAction.option.label}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActiveAction(null)}
                className="p-1 rounded-full text-white/80 hover:text-white hover:bg-white/15 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {actionSubmitted ? (
                <div className="text-center py-4 space-y-3">
                  <div className="w-12 h-12 rounded-full bg-[#2E9E6B]/15 text-[#2E9E6B] flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <h3 className="text-lg font-bold text-[#0B5CAD]">
                    {activeAction.option.label} Ready
                  </h3>
                  <p className="text-xs text-[#0A2A43]/80">
                    Your <strong>{activeAction.option.label}</strong> workflow has been prepared for <strong>{accountIdentifier || displayName}</strong>.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveAction(null)}
                    className="mt-2 px-6 py-2 bg-white hover:bg-[#0B5CAD] text-[#0B5CAD] hover:text-white border border-[#0B5CAD] text-xs font-bold uppercase tracking-wider rounded-full transition-all cursor-pointer"
                  >
                    Return to Dashboard
                  </button>
                </div>
              ) : (
                <>
                  <div className="p-3 bg-[#EAF2FA] border border-[#C9DCEE] rounded-lg text-xs text-[#0A2A43]">
                    {activeAction.option.description}
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#0A2A43] block mb-1.5">
                      Source Asset Account
                    </label>
                    <select
                      value={selectedSourceAccount}
                      onChange={(e) => setSelectedSourceAccount(e.target.value)}
                      className="w-full px-3 py-2 text-xs text-[#0A2A43] border border-[#C9DCEE] rounded-lg focus:ring-2 focus:ring-[#0B5CAD] focus:outline-none bg-white"
                    >
                      {accounts.map((acc) => {
                        const avail = Math.max(0, acc.balance - (pendingByAccount[acc.id] || 0));
                        return (
                          <option key={acc.id} value={acc.id}>
                            {acc.name} (Avail: {formatUSD(avail)})
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setActionSubmitted(true)}
                      className="flex-1 py-2.5 bg-white hover:bg-[#0B5CAD] text-[#0B5CAD] hover:text-white border border-[#0B5CAD] text-xs font-bold uppercase tracking-wider rounded-full shadow transition-all cursor-pointer"
                    >
                      Proceed
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveAction(null)}
                      className="px-5 py-2.5 bg-[#EAF2FA] hover:bg-[#0B5CAD] text-[#0B5CAD] hover:text-white border border-[#C9DCEE] text-xs font-bold uppercase tracking-wider rounded-full transition-all cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Two-Factor Security Verification Hold Modal */}
      {holdModalRecord && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="security-hold-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A3A5C]/75 backdrop-blur-sm animate-in fade-in"
        >
          <div className="bg-white rounded-2xl shadow-2xl border border-[#C9DCEE] max-w-lg w-full overflow-hidden">
            <div className="bg-gradient-to-b from-[#0560B0] to-[#1668B5] text-white p-5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShieldAlert className="w-5 h-5 text-[#F6D9A8]" />
                <span
                  id="security-hold-modal-title"
                  className="text-xs font-bold uppercase tracking-wider"
                >
                  Two-Factor Security Verification Required
                </span>
              </div>
              <button
                type="button"
                onClick={() => setHoldModalRecord(null)}
                aria-label="Close security hold dialog"
                className="p-1 rounded-full text-white/80 hover:text-white hover:bg-white/15 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="p-4 rounded-xl bg-[#D9534F]/10 border border-[#D9534F]/35 text-[#0A2A43] space-y-2">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#9E2A27]">
                  <Lock className="w-4 h-4 text-[#D9534F] flex-shrink-0" />
                  <span>Status: On Hold – Security Verification Required</span>
                </div>
                <p className="text-xs leading-relaxed text-[#0A2A43]">
                  Your transfer has been placed on hold for security verification. Please contact Customer Support to proceed.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-[#EAF2FA]/70 border border-[#C9DCEE] text-xs text-[#0A2A43] leading-relaxed">
                <p>
                  Dear James, Next of Kin. Please contact customer support on WhatsApp:{' '}
                  <a
                    href="https://wa.me/19086771492"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-bold text-[#0B5CAD] hover:underline whitespace-nowrap"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                      className="w-3.5 h-3.5 text-[#25D366] fill-current flex-shrink-0"
                    >
                      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.12c-.24.68-1.41 1.3-1.95 1.38-.5.07-1.13.1-1.82-.12-.42-.13-.96-.31-1.65-.61-2.91-1.26-4.81-4.18-4.96-4.38-.14-.19-1.18-1.57-1.18-3s.75-2.13 1.02-2.42c.27-.29.58-.36.77-.36.19 0 .39.01.56.01.18 0 .42-.07.66.5.24.58.83 2.02.9 2.17.07.15.12.32.02.51-.1.19-.15.32-.29.49-.14.17-.31.38-.44.51-.14.14-.3.3-.13.59.17.29.75 1.24 1.62 2.01 1.11.99 2.05 1.3 2.34 1.44.29.15.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.39-.24.65-.14.27.1 1.69.8 1.98.94.29.15.48.22.55.34.07.12.07.7-.17 1.38z" />
                    </svg>
                    <span>+1 (908) 677-1492</span>
                  </a>
                  .
                </p>
              </div>

              <div className="bg-[#EAF2FA] border border-[#C9DCEE] rounded-xl p-4 space-y-2 text-xs">
                <div className="flex justify-between gap-3 border-b border-[#C9DCEE] pb-1.5">
                  <span className="text-[#0A2A43]/70">Transfer Reference ID</span>
                  <strong className="font-mono text-[#0B5CAD]">{holdModalRecord.id}</strong>
                </div>
                <div className="flex justify-between gap-3 border-b border-[#C9DCEE] pb-1.5">
                  <span className="text-[#0A2A43]/70">From Account</span>
                  <strong className="text-[#0A2A43]">
                    {holdModalRecord.fromAccountName} ({maskAcc(holdModalRecord.fromAccountNumber)})
                  </strong>
                </div>
                <div className="flex justify-between gap-3 border-b border-[#C9DCEE] pb-1.5">
                  <span className="text-[#0A2A43]/70">To Account / Beneficiary</span>
                  <strong className="text-[#0A2A43] text-right">
                    {holdModalRecord.toAccountName}
                  </strong>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-[#0A2A43]/70">Amount Held</span>
                  <strong className="font-mono text-sm text-[#0B5CAD]">
                    {formatUSD(holdModalRecord.amount)} {holdModalRecord.currency}
                  </strong>
                </div>
              </div>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setHoldModalRecord(null)}
                  className="w-full py-2.5 px-4 bg-white hover:bg-[#0B5CAD] text-[#0B5CAD] hover:text-white border border-[#0B5CAD] text-xs font-bold uppercase tracking-wider rounded-full shadow transition-all cursor-pointer"
                >
                  Return to Dashboard
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {profile && (
        <ProfileModal
          isOpen={profileModalOpen}
          profile={profile}
          onClose={() => setProfileModalOpen(false)}
        />
      )}
    </div>
  );
};
