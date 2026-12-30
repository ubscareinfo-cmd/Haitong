import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeftRight,
  CheckCircle2,
  AlertCircle,
  Zap,
  X,
  ArrowRight,
  ShieldCheck,
  Lock,
  Loader2
} from 'lucide-react';
import { TRANSFER_OPTIONS, formatUSD } from '../data/dashboardData';
import { BankAccount, TransferRecord } from '../types';
import { WhatsAppIcon, WHATSAPP_URL, WHATSAPP_LABEL } from './WhatsAppIcon';

export interface OutgoingTransferSubmitPayload {
  channelId: string;
  channelLabel: string;
  isInternal: boolean;
  fromAccountId: string;
  toAccountId: string;
  toAccountName: string;
  toAccountNumber: string;
  amount: number;
  transferDate: string;
  reference: string;
}

interface TransferOperationsFormProps {
  selectedChannelId: string;
  accounts: BankAccount[];
  pendingByAccount: Record<string, number>;
  onSubmitOutgoingTransfer: (payload: OutgoingTransferSubmitPayload) =>
    | { ok: boolean; error?: string; record?: TransferRecord }
    | Promise<{ ok: boolean; error?: string; record?: TransferRecord }>;
  onOpenSecurityHoldModal?: (record: TransferRecord) => void;
  onChangeChannel: (channelId: string) => void;
  onClose: () => void;
}

const FX_RATES: Record<string, number> = {
  'USD->EUR': 0.9215,
  'USD->GBP': 0.789,
  'USD->CNY': 7.24,
  'USD->BRL': 5.11,
  'USD->CHF': 0.884,
  'EUR->USD': 1.0852,
  'GBP->USD': 1.2674,
  'CNY->USD': 0.1381,
  'BRL->USD': 0.1957
};

function maskAccountNumber(accountNumber: string): string {
  const cleaned = accountNumber.replace(/\s+/g, '');
  const last4 = cleaned.slice(-4);
  return `•••• ${last4}`;
}

function getTodayISO(): string {
  return new Date().toISOString().split('T')[0];
}

function getIndicativeRate(fromCurrency: string, toCurrency: string): number {
  if (fromCurrency === toCurrency) return 1;
  return FX_RATES[`${fromCurrency}->${toCurrency}`] ?? 1.0;
}

export const TransferOperationsForm: React.FC<TransferOperationsFormProps> = ({
  selectedChannelId,
  accounts,
  pendingByAccount,
  onSubmitOutgoingTransfer,
  onOpenSecurityHoldModal,
  onChangeChannel,
  onClose
}) => {
  const today = getTodayISO();

  // Step state: 'form' | 'review' | 'submitted'
  const [step, setStep] = useState<'form' | 'review' | 'submitted'>('form');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [submittedRecord, setSubmittedRecord] = useState<TransferRecord | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitTimerRef = useRef<number | null>(null);

  // --- Shared / Internal Transfer State (empty by default, no sample data) ---
  const [fromAccountId, setFromAccountId] = useState<string>(accounts[0]?.id || 'inv-acc');
  const [toAccountId, setToAccountId] = useState<string>(accounts[1]?.id || 'sal-acc');
  const [amount, setAmount] = useState<string>('');
  const [transferDate, setTransferDate] = useState<string>(today);
  const [reference, setReference] = useState<string>('');

  // --- External Channel Fields (empty by default, no sample data) ---
  const [beneficiaryName, setBeneficiaryName] = useState<string>('');
  const [beneficiaryAddress, setBeneficiaryAddress] = useState<string>('');
  const [beneficiaryCountry, setBeneficiaryCountry] = useState<string>('');
  const [beneficiaryAccount, setBeneficiaryAccount] = useState<string>('');
  const [routingOrBic, setRoutingOrBic] = useState<string>('');
  const [bankName, setBankName] = useState<string>('');
  const [accountType, setAccountType] = useState<string>('Checking');
  const [currency, setCurrency] = useState<string>('USD');
  const [chargesOption, setChargesOption] = useState<'OUR' | 'SHA' | 'BEN'>('SHA');
  const [purposeOfPayment, setPurposeOfPayment] = useState<string>('');

  const clearSubmitTimer = () => {
    if (submitTimerRef.current !== null) {
      window.clearTimeout(submitTimerRef.current);
      submitTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearSubmitTimer();
    };
  }, []);

  // Reset form fields to empty whenever transfer channel changes (no sample/example values)
  useEffect(() => {
    clearSubmitTimer();
    setIsSubmitting(false);
    setStep('form');
    setValidationError(null);
    setSubmittedRecord(null);

    const defaultFrom = accounts[0]?.id || 'inv-acc';
    const defaultTo = accounts.find((a) => a.id !== defaultFrom)?.id || defaultFrom;

    setFromAccountId(defaultFrom);
    setToAccountId(defaultTo);
    setAmount('');
    setTransferDate(today);
    setReference('');
    setBeneficiaryName('');
    setBeneficiaryAddress('');
    setBeneficiaryCountry('');
    setBeneficiaryAccount('');
    setRoutingOrBic('');
    setBankName('');
    setAccountType('Checking');
    setCurrency('USD');
    setChargesOption('SHA');
    setPurposeOfPayment('');
  }, [selectedChannelId, today]);

  const getPendingHold = (accountId: string): number => pendingByAccount[accountId] || 0;
  const getAvailableBalance = (account: BankAccount): number =>
    Math.max(0, account.balance - getPendingHold(account.id));

  const fromAccount: BankAccount =
    accounts.find((a) => a.id === fromAccountId) || accounts[0];

  const availableToAccounts = accounts.filter((a) => a.id !== fromAccount.id);
  const toAccount: BankAccount =
    availableToAccounts.find((a) => a.id === toAccountId) || availableToAccounts[0] || fromAccount;

  const fromPendingHold = getPendingHold(fromAccount.id);
  const fromAvailableBalance = getAvailableBalance(fromAccount);

  const handleFromAccountChange = (newFromId: string) => {
    setFromAccountId(newFromId);
    setValidationError(null);
    if (newFromId === toAccountId) {
      const nextAvailable = accounts.find((a) => a.id !== newFromId);
      if (nextAvailable) {
        setToAccountId(nextAvailable.id);
      }
    }
  };

  const handleSwapAccounts = () => {
    const prevFrom = fromAccount.id;
    const prevTo = toAccount.id;
    setFromAccountId(prevTo);
    setToAccountId(prevFrom);
    setValidationError(null);
  };

  const handleMaxAmount = () => {
    setAmount(String(fromAvailableBalance));
    setValidationError(null);
  };

  const numericAmount = Number(amount);

  const validateAmount = (): boolean => {
    if (!amount || isNaN(numericAmount) || numericAmount <= 0) {
      setValidationError('Amount must be greater than 0.');
      return false;
    }
    if (numericAmount > fromAvailableBalance) {
      setValidationError(
        fromPendingHold > 0
          ? `Amount cannot exceed the available balance of ${fromAccount.name} (${formatUSD(
              fromAvailableBalance
            )} available after ${formatUSD(fromPendingHold)} pending holds).`
          : `Amount cannot exceed the available balance of ${fromAccount.name} (${formatUSD(
              fromAvailableBalance
            )}).`
      );
      return false;
    }
    setValidationError(null);
    return true;
  };

  const handleProceedToReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateAmount()) return;
    setStep('review');
  };

  const channelMeta =
    TRANSFER_OPTIONS.find((opt) => opt.id === selectedChannelId) || TRANSFER_OPTIONS[0];

  const isInternal = selectedChannelId === 'between-my-account';
  const isInternational = selectedChannelId === 'international-transfer';
  const isDomestic = selectedChannelId === 'transfer-to-someone';
  const isInstant = selectedChannelId === 'from-other-bank';
  const isFx = selectedChannelId === 'currency-exchange';

  const handleConfirmSubmit = () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    clearSubmitTimer();

    submitTimerRef.current = window.setTimeout(async () => {
      submitTimerRef.current = null;
      try {
        // Transfers-in ('from-other-bank') proceed without outgoing 2FA hold
        if (!isInstant) {
          const result = await onSubmitOutgoingTransfer({
            channelId: selectedChannelId,
            channelLabel: channelMeta.label,
            isInternal,
            fromAccountId: fromAccount.id,
            toAccountId: isInternal ? toAccount.id : `ext-${selectedChannelId}`,
            toAccountName: isInternal ? toAccount.name : beneficiaryName.trim() || channelMeta.label,
            toAccountNumber: isInternal
              ? toAccount.accountNumber
              : beneficiaryAccount.trim() || 'External Account',
            amount: numericAmount,
            transferDate,
            reference: reference.trim() || purposeOfPayment.trim()
          });

          if (!result.ok) {
            setIsSubmitting(false);
            setValidationError(result.error || 'Transfer exceeds available balance.');
            setStep('form');
            return;
          }
          setSubmittedRecord(result.record || null);
        }
        setIsSubmitting(false);
        setStep('submitted');
      } catch (err) {
        setIsSubmitting(false);
        setValidationError(
          err instanceof Error ? err.message : 'Unable to submit transfer right now. Please try again.'
        );
        setStep('form');
      }
    }, 20000);
  };

  const internalHasDifferentCurrency = isInternal && fromAccount.currency !== toAccount.currency;
  const internalRate = getIndicativeRate(fromAccount.currency, toAccount.currency);
  const fxRate = getIndicativeRate(fromAccount.currency, currency);

  // --- SUBMITTED STATE ---
  if (step === 'submitted') {
    const isHeldOutgoing = !isInstant;
    return (
      <div className="mt-5 pt-5 border-t border-[#C9DCEE] animate-in fade-in">
        <div
          className={`rounded-xl p-5 text-center space-y-3 border ${
            isHeldOutgoing
              ? 'bg-[#D9534F]/5 border-[#D9534F]/35'
              : 'bg-amber-50/80 border-amber-300'
          }`}
        >
          <div
            className={`w-11 h-11 rounded-full flex items-center justify-center mx-auto ${
              isHeldOutgoing
                ? 'bg-[#D9534F]/15 text-[#9E2A27]'
                : 'bg-amber-100 text-amber-700'
            }`}
          >
            {isHeldOutgoing ? <Lock className="w-5 h-5" /> : <CheckCircle2 className="w-6 h-6" />}
          </div>
          <div className="space-y-1">
            <span
              className={`inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                isHeldOutgoing
                  ? 'bg-amber-100 text-amber-900 border-amber-400'
                  : 'bg-amber-100 text-amber-800 border-amber-300'
              }`}
            >
              {isHeldOutgoing ? 'On Hold – Security Verification Required' : 'Submitted'}
            </span>
            <h4 className="text-base font-bold text-[#0B5CAD]">
              {isHeldOutgoing
                ? 'Outgoing Transfer Placed on Security Hold'
                : 'Transfer Instruction Submitted'}
            </h4>
          </div>
          <p className="text-xs text-[#0A2A43]/85 max-w-md mx-auto leading-relaxed">
            {isHeldOutgoing ? (
              <>
                For your security, your outgoing transfer of{' '}
                <strong>{formatUSD(submittedRecord?.amount ?? numericAmount)}</strong> from{' '}
                <strong>{fromAccount.name}</strong> ({maskAccountNumber(fromAccount.accountNumber)}) to{' '}
                <strong>{isInternal ? toAccount.name : beneficiaryName}</strong> has been placed on hold.
                Please contact Customer Support to complete a two-factor verification before this transfer can proceed.
              </>
            ) : (
              <>
                <strong>{channelMeta.label}</strong> of{' '}
                <strong>
                  {fromAccount.currency} {numericAmount.toLocaleString()}
                </strong>{' '}
                from <strong>{fromAccount.name}</strong> to <strong>{beneficiaryName}</strong> has been submitted for{' '}
                <strong>{transferDate}</strong>.
              </>
            )}
          </p>
          {isHeldOutgoing && (
            <div className="pt-0.5">
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B5CAD] hover:underline"
              >
                <WhatsAppIcon className="w-3.5 h-3.5 text-[#25D366] flex-shrink-0" />
                <span>{WHATSAPP_LABEL}</span>
              </a>
            </div>
          )}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            {isHeldOutgoing && submittedRecord && onOpenSecurityHoldModal && (
              <button
                type="button"
                onClick={() => onOpenSecurityHoldModal(submittedRecord)}
                className="px-5 py-2 bg-[#0B5CAD] hover:bg-[#0560B0] text-white border border-[#0B5CAD] text-xs font-bold uppercase tracking-wider rounded-full cursor-pointer transition-all"
              >
                Verification Details
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setSubmittedRecord(null);
                setStep('form');
              }}
              className="px-5 py-2 bg-white hover:bg-[#0B5CAD] text-[#0B5CAD] hover:text-white border border-[#0B5CAD] text-xs font-bold uppercase tracking-wider rounded-full cursor-pointer transition-all"
            >
              New Transfer
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 bg-[#EAF2FA] hover:bg-[#0B5CAD] text-[#0B5CAD] hover:text-white border border-[#C9DCEE] text-xs font-bold uppercase tracking-wider rounded-full cursor-pointer transition-all"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- REVIEW SUMMARY STEP ---
  if (step === 'review') {
    return (
      <div className="mt-5 pt-5 border-t border-[#C9DCEE] animate-in fade-in space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#0B5CAD]">
              Confirmation Summary
            </span>
            <h3 className="text-sm font-extrabold text-[#0B5CAD]">
              Review {channelMeta.label} Details
            </h3>
          </div>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => {
              clearSubmitTimer();
              onClose();
            }}
            className="p-1 rounded-full text-[#0A2A43]/60 hover:text-[#0B5CAD] hover:bg-[#EAF2FA] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            aria-label="Close transfer summary"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="bg-[#EAF2FA] border border-[#C9DCEE] rounded-xl p-4 space-y-2.5 text-xs">
          <div className="flex justify-between gap-4 border-b border-[#C9DCEE] pb-2">
            <span className="text-[#0A2A43]/70">Transfer Channel</span>
            <strong className="text-[#0B5CAD] text-right">{channelMeta.label}</strong>
          </div>
          <div className="flex justify-between gap-4 border-b border-[#C9DCEE] pb-2">
            <span className="text-[#0A2A43]/70">From Account</span>
            <strong className="text-[#0A2A43] text-right">
              {fromAccount.name} ({maskAccountNumber(fromAccount.accountNumber)}) • {fromAccount.currency}
            </strong>
          </div>

          {isInternal ? (
            <div className="flex justify-between gap-4 border-b border-[#C9DCEE] pb-2">
              <span className="text-[#0A2A43]/70">To Account</span>
              <strong className="text-[#0A2A43] text-right">
                {toAccount.name} ({maskAccountNumber(toAccount.accountNumber)}) • {toAccount.currency}
              </strong>
            </div>
          ) : (
            <>
              <div className="flex justify-between gap-4 border-b border-[#C9DCEE] pb-2">
                <span className="text-[#0A2A43]/70">Beneficiary</span>
                <strong className="text-[#0A2A43] text-right">{beneficiaryName}</strong>
              </div>
              <div className="flex justify-between gap-4 border-b border-[#C9DCEE] pb-2">
                <span className="text-[#0A2A43]/70">Beneficiary Account / IBAN</span>
                <strong className="text-[#0A2A43] font-mono text-right">{beneficiaryAccount}</strong>
              </div>
              {isInternational && (
                <>
                  <div className="flex justify-between gap-4 border-b border-[#C9DCEE] pb-2">
                    <span className="text-[#0A2A43]/70">Bank / SWIFT BIC</span>
                    <strong className="text-[#0A2A43] text-right">
                      {bankName} ({routingOrBic})
                    </strong>
                  </div>
                  <div className="flex justify-between gap-4 border-b border-[#C9DCEE] pb-2">
                    <span className="text-[#0A2A43]/70">Beneficiary Location</span>
                    <strong className="text-[#0A2A43] text-right">
                      {beneficiaryAddress}, {beneficiaryCountry}
                    </strong>
                  </div>
                  <div className="flex justify-between gap-4 border-b border-[#C9DCEE] pb-2">
                    <span className="text-[#0A2A43]/70">Charges &amp; Purpose</span>
                    <strong className="text-[#0A2A43] text-right">
                      {chargesOption} • {purposeOfPayment}
                    </strong>
                  </div>
                </>
              )}
              {isDomestic && (
                <div className="flex justify-between gap-4 border-b border-[#C9DCEE] pb-2">
                  <span className="text-[#0A2A43]/70">Routing / Account Type</span>
                  <strong className="text-[#0A2A43] text-right">
                    {routingOrBic} • {accountType}
                  </strong>
                </div>
              )}
            </>
          )}

          <div className="flex justify-between gap-4 border-b border-[#C9DCEE] pb-2">
            <span className="text-[#0A2A43]/70">Transfer Amount</span>
            <strong className="text-[#0B5CAD] font-mono text-sm text-right">
              {fromAccount.currency} {numericAmount.toLocaleString()}
            </strong>
          </div>

          {isFx && currency !== fromAccount.currency && (
            <div className="flex justify-between gap-4 border-b border-[#C9DCEE] pb-2">
              <span className="text-[#0A2A43]/70">Indicative Conversion ({fxRate.toFixed(4)})</span>
              <strong className="text-[#2E9E6B] font-mono text-right">
                {currency} {(numericAmount * fxRate).toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </strong>
            </div>
          )}

          <div className="flex justify-between gap-4 border-b border-[#C9DCEE] pb-2">
            <span className="text-[#0A2A43]/70">Execution / Transfer Date</span>
            <strong className="text-[#0A2A43] text-right">{transferDate}</strong>
          </div>

          <div className="flex justify-between gap-4">
            <span className="text-[#0A2A43]/70">Reference / Note</span>
            <strong className="text-[#0A2A43] text-right">{reference || '—'}</strong>
          </div>
        </div>

        {isSubmitting && (
          <div
            role="status"
            aria-live="polite"
            className="p-3.5 rounded-xl bg-[#EAF2FA] border border-[#0B5CAD]/30 text-xs text-[#0B5CAD] font-semibold flex items-center gap-2.5"
          >
            <Loader2 className="w-4 h-4 animate-spin text-[#0B5CAD] flex-shrink-0" />
            <span>Sending transfer… Please wait while your transfer instruction is processed.</span>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleConfirmSubmit}
            className="px-6 py-2.5 bg-white hover:bg-[#0B5CAD] text-[#0B5CAD] hover:text-white border border-[#0B5CAD] text-xs font-bold uppercase tracking-wider rounded-full shadow cursor-pointer transition-all active:scale-95 flex items-center gap-1.5 disabled:opacity-65 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Sending transfer…</span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Submit</span>
              </>
            )}
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => setStep('form')}
            className="px-5 py-2.5 bg-[#EAF2FA] hover:bg-[#0B5CAD] text-[#0B5CAD] hover:text-white border border-[#C9DCEE] text-xs font-bold uppercase tracking-wider rounded-full cursor-pointer transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Edit Details
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            className="px-5 py-2.5 bg-white hover:bg-[#EAF2FA] text-[#0A2A43] border border-[#C9DCEE] text-xs font-bold uppercase tracking-wider rounded-full cursor-pointer transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  // --- FORM STEP ---
  return (
    <div className="mt-5 pt-5 border-t border-[#C9DCEE] animate-in fade-in">
      <div className="flex items-center justify-between mb-4">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#0B5CAD]">
            Standard Transfer Order
          </span>
          <h3 className="text-sm font-extrabold text-[#0B5CAD]">
            {channelMeta.label}
          </h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded-full text-[#0A2A43]/60 hover:text-[#0B5CAD] hover:bg-[#EAF2FA] cursor-pointer"
          aria-label="Close transfer form"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {isInstant && (
        <div className="mb-4 p-3 rounded-lg bg-[#2E9E6B]/10 border border-[#2E9E6B]/30 text-[#1F704B] text-xs flex items-center gap-2">
          <Zap className="w-4 h-4 text-[#2E9E6B] flex-shrink-0" />
          <span>
            <strong>Instant Delivery:</strong> Funds settle immediately 24/7 via real-time clearing rails.
          </span>
        </div>
      )}

      {validationError && (
        <div
          role="alert"
          className="mb-4 p-3 rounded-lg bg-[#D9534F]/10 border border-[#D9534F]/40 text-[#9E2A27] text-xs font-semibold flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 text-[#D9534F] flex-shrink-0" />
          <span>{validationError}</span>
        </div>
      )}

      <form onSubmit={handleProceedToReview} className="space-y-4">
        {/* Channel switcher */}
        <div>
          <label className="text-[11px] font-bold text-[#0A2A43] block mb-1">
            Transfer channel
          </label>
          <select
            value={selectedChannelId}
            onChange={(e) => onChangeChannel(e.target.value)}
            className="w-full px-3 py-2 text-xs font-semibold text-[#0A2A43] border border-[#C9DCEE] rounded-lg focus:ring-2 focus:ring-[#0B5CAD] focus:outline-none bg-white"
          >
            {TRANSFER_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* INTERNAL ACCOUNT TRANSFER FORM */}
        {isInternal ? (
          <div className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-11 gap-2.5 items-end">
              <div className="sm:col-span-5">
                <label className="text-[11px] font-bold text-[#0A2A43] block mb-1">
                  From account
                </label>
                <select
                  value={fromAccount.id}
                  onChange={(e) => handleFromAccountChange(e.target.value)}
                  className="w-full px-3 py-2 text-xs text-[#0A2A43] border border-[#C9DCEE] rounded-lg focus:ring-2 focus:ring-[#0B5CAD] focus:outline-none bg-white"
                >
                  {accounts.map((acc) => {
                    const avail = getAvailableBalance(acc);
                    const held = getPendingHold(acc.id);
                    return (
                      <option key={acc.id} value={acc.id}>
                        {acc.name} ({maskAccountNumber(acc.accountNumber)}) — {acc.currency} — Avail: {formatUSD(avail)}
                        {held > 0 ? ` (${formatUSD(held)} held)` : ''}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="sm:col-span-1 flex justify-center">
                <button
                  type="button"
                  onClick={handleSwapAccounts}
                  title="Swap accounts"
                  aria-label="Swap accounts"
                  className="w-full sm:w-auto px-2.5 py-2 rounded-full bg-[#EAF2FA] hover:bg-[#0B5CAD] text-[#0B5CAD] hover:text-white border border-[#C9DCEE] transition-colors cursor-pointer flex items-center justify-center gap-1 text-[11px] font-bold"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5" />
                  <span className="sm:hidden">Swap accounts</span>
                </button>
              </div>

              <div className="sm:col-span-5">
                <label className="text-[11px] font-bold text-[#0A2A43] block mb-1">
                  To account
                </label>
                <select
                  value={toAccount.id}
                  onChange={(e) => setToAccountId(e.target.value)}
                  className="w-full px-3 py-2 text-xs text-[#0A2A43] border border-[#C9DCEE] rounded-lg focus:ring-2 focus:ring-[#0B5CAD] focus:outline-none bg-white"
                >
                  {availableToAccounts.map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {acc.name} ({maskAccountNumber(acc.accountNumber)}) — {acc.currency} — Bal: {formatUSD(acc.balance)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {internalHasDifferentCurrency && (
              <div className="p-3 rounded-lg bg-[#EAF2FA] border border-[#C9DCEE] text-xs text-[#0B5CAD] flex flex-wrap items-center justify-between gap-2">
                <span>
                  Indicative FX Rate: <strong>1 {fromAccount.currency} = {internalRate.toFixed(4)} {toAccount.currency}</strong>
                </span>
                <span>
                  Receiving Account Gets:{' '}
                  <strong className="font-mono">
                    {toAccount.currency}{' '}
                    {(Math.max(0, numericAmount || 0) * internalRate).toLocaleString(undefined, {
                      maximumFractionDigits: 2
                    })}
                  </strong>
                </span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="text-[11px] font-bold text-[#0A2A43] block mb-1">
                  Amount ({fromAccount.currency})
                </label>
                <div className="flex items-center gap-1.5">
                  <div className="relative flex-1">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-[#0B5CAD]">
                      {fromAccount.currency}
                    </span>
                    <input
                      type="number"
                      min="0.01"
                      step="any"
                      required
                      value={amount}
                      placeholder="Enter amount"
                      onChange={(e) => {
                        setAmount(e.target.value);
                        if (validationError) setValidationError(null);
                      }}
                      className="w-full pl-11 pr-3 py-2 text-xs font-mono text-[#0A2A43] border border-[#C9DCEE] rounded-lg focus:ring-2 focus:ring-[#0B5CAD] focus:outline-none bg-white"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleMaxAmount}
                    className="px-3.5 py-2 bg-[#EAF2FA] hover:bg-[#0B5CAD] text-[#0B5CAD] hover:text-white border border-[#C9DCEE] rounded-full text-[11px] font-bold uppercase cursor-pointer transition-colors"
                  >
                    Max
                  </button>
                </div>
                <span className="text-[10px] text-[#0A2A43]/70 mt-1 block">
                  Available to spend: <strong className="text-[#0B5CAD]">{formatUSD(fromAvailableBalance)}</strong>
                  {fromPendingHold > 0 && (
                    <span className="text-amber-700 font-semibold">
                      {' '}({formatUSD(fromAccount.balance)} ledger − {formatUSD(fromPendingHold)} held)
                    </span>
                  )}
                </span>
              </div>

              <div>
                <label className="text-[11px] font-bold text-[#0A2A43] block mb-1">
                  Transfer date
                </label>
                <input
                  type="date"
                  required
                  value={transferDate}
                  onChange={(e) => setTransferDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs text-[#0A2A43] border border-[#C9DCEE] rounded-lg focus:ring-2 focus:ring-[#0B5CAD] focus:outline-none bg-white"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-[11px] font-bold text-[#0A2A43] block mb-1">
                  Note / reference (optional)
                </label>
                <input
                  type="text"
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  placeholder="Enter transfer note or reference"
                  className="w-full px-3 py-2 text-xs text-[#0A2A43] border border-[#C9DCEE] rounded-lg focus:ring-2 focus:ring-[#0B5CAD] focus:outline-none bg-white"
                />
              </div>
            </div>
          </div>
        ) : (
          /* OTHER CHANNELS STANDARD FORMS */
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className="text-[11px] font-bold text-[#0A2A43] block mb-1">
                Source account
              </label>
              <select
                value={fromAccount.id}
                onChange={(e) => {
                  setFromAccountId(e.target.value);
                  setValidationError(null);
                }}
                className="w-full px-3 py-2 text-xs text-[#0A2A43] border border-[#C9DCEE] rounded-lg focus:ring-2 focus:ring-[#0B5CAD] focus:outline-none bg-white"
              >
                {accounts.map((acc) => {
                  const avail = getAvailableBalance(acc);
                  return (
                    <option key={acc.id} value={acc.id}>
                      {acc.name} ({maskAccountNumber(acc.accountNumber)}) — {acc.currency} — Avail: {formatUSD(avail)}
                    </option>
                  );
                })}
              </select>
            </div>

            <div>
              <label className="text-[11px] font-bold text-[#0A2A43] block mb-1">
                Beneficiary name
              </label>
              <input
                type="text"
                required
                value={beneficiaryName}
                placeholder="Enter beneficiary name"
                onChange={(e) => setBeneficiaryName(e.target.value)}
                className="w-full px-3 py-2 text-xs text-[#0A2A43] border border-[#C9DCEE] rounded-lg focus:ring-2 focus:ring-[#0B5CAD] focus:outline-none bg-white"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-[#0A2A43] block mb-1">
                {isInternational
                  ? 'IBAN / Account number'
                  : isInstant
                  ? 'Account or alias'
                  : 'Account number'}
              </label>
              <input
                type="text"
                required
                value={beneficiaryAccount}
                placeholder={
                  isInternational
                    ? 'Enter IBAN or account number'
                    : isInstant
                    ? 'Enter account or alias'
                    : 'Enter account number'
                }
                onChange={(e) => setBeneficiaryAccount(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono text-[#0A2A43] border border-[#C9DCEE] rounded-lg focus:ring-2 focus:ring-[#0B5CAD] focus:outline-none bg-white"
              />
            </div>

            {isInternational && (
              <>
                <div>
                  <label className="text-[11px] font-bold text-[#0A2A43] block mb-1">
                    Beneficiary address
                  </label>
                  <input
                    type="text"
                    required
                    value={beneficiaryAddress}
                    placeholder="Enter beneficiary address"
                    onChange={(e) => setBeneficiaryAddress(e.target.value)}
                    className="w-full px-3 py-2 text-xs text-[#0A2A43] border border-[#C9DCEE] rounded-lg focus:ring-2 focus:ring-[#0B5CAD] focus:outline-none bg-white"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-[#0A2A43] block mb-1">
                    Country
                  </label>
                  <input
                    type="text"
                    required
                    value={beneficiaryCountry}
                    placeholder="Enter country"
                    onChange={(e) => setBeneficiaryCountry(e.target.value)}
                    className="w-full px-3 py-2 text-xs text-[#0A2A43] border border-[#C9DCEE] rounded-lg focus:ring-2 focus:ring-[#0B5CAD] focus:outline-none bg-white"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-[#0A2A43] block mb-1">
                    Bank name
                  </label>
                  <input
                    type="text"
                    required
                    value={bankName}
                    placeholder="Enter bank name"
                    onChange={(e) => setBankName(e.target.value)}
                    className="w-full px-3 py-2 text-xs text-[#0A2A43] border border-[#C9DCEE] rounded-lg focus:ring-2 focus:ring-[#0B5CAD] focus:outline-none bg-white"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-[#0A2A43] block mb-1">
                    SWIFT / BIC
                  </label>
                  <input
                    type="text"
                    required
                    value={routingOrBic}
                    placeholder="Enter SWIFT / BIC"
                    onChange={(e) => setRoutingOrBic(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono text-[#0A2A43] border border-[#C9DCEE] rounded-lg focus:ring-2 focus:ring-[#0B5CAD] focus:outline-none bg-white"
                  />
                </div>
              </>
            )}

            {isDomestic && (
              <>
                <div>
                  <label className="text-[11px] font-bold text-[#0A2A43] block mb-1">
                    Routing number / BIC
                  </label>
                  <input
                    type="text"
                    required
                    value={routingOrBic}
                    placeholder="Enter routing number / BIC"
                    onChange={(e) => setRoutingOrBic(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono text-[#0A2A43] border border-[#C9DCEE] rounded-lg focus:ring-2 focus:ring-[#0B5CAD] focus:outline-none bg-white"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-[#0A2A43] block mb-1">
                    Account type
                  </label>
                  <select
                    value={accountType}
                    onChange={(e) => setAccountType(e.target.value)}
                    className="w-full px-3 py-2 text-xs text-[#0A2A43] border border-[#C9DCEE] rounded-lg focus:ring-2 focus:ring-[#0B5CAD] focus:outline-none bg-white"
                  >
                    <option value="Checking">Checking</option>
                    <option value="Savings">Savings</option>
                    <option value="Corporate Operating">Corporate Operating</option>
                  </select>
                </div>
              </>
            )}

            {/* Amount & Currency */}
            <div>
              <label className="text-[11px] font-bold text-[#0A2A43] block mb-1">
                Amount ({fromAccount.currency})
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  min="0.01"
                  step="any"
                  required
                  value={amount}
                  placeholder="Enter amount"
                  onChange={(e) => {
                    setAmount(e.target.value);
                    if (validationError) setValidationError(null);
                  }}
                  className="flex-1 px-3 py-2 text-xs font-mono text-[#0A2A43] border border-[#C9DCEE] rounded-lg focus:ring-2 focus:ring-[#0B5CAD] focus:outline-none bg-white"
                />
                <button
                  type="button"
                  onClick={handleMaxAmount}
                  className="px-3 py-2 bg-[#EAF2FA] hover:bg-[#0B5CAD] text-[#0B5CAD] hover:text-white border border-[#C9DCEE] rounded-full text-[10px] font-bold uppercase cursor-pointer transition-colors"
                >
                  Max
                </button>
              </div>
              <span className="text-[10px] text-[#0A2A43]/70 mt-1 block">
                Available: <strong className="text-[#0B5CAD]">{formatUSD(fromAvailableBalance)}</strong>
                {fromPendingHold > 0 && (
                  <span className="text-amber-700 font-semibold">
                    {' '}({formatUSD(fromPendingHold)} held)
                  </span>
                )}
              </span>
            </div>

            {(isInternational || isFx) ? (
              <div>
                <label className="text-[11px] font-bold text-[#0A2A43] block mb-1">
                  {isFx ? 'Target currency' : 'Currency'}
                </label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-bold text-[#0A2A43] border border-[#C9DCEE] rounded-lg focus:ring-2 focus:ring-[#0B5CAD] focus:outline-none bg-white"
                >
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                  <option value="GBP">GBP</option>
                  <option value="CNY">CNY</option>
                  <option value="BRL">BRL</option>
                </select>
              </div>
            ) : (
              <div>
                <label className="text-[11px] font-bold text-[#0A2A43] block mb-1">
                  Execution date
                </label>
                <input
                  type="date"
                  required
                  value={transferDate}
                  onChange={(e) => setTransferDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs text-[#0A2A43] border border-[#C9DCEE] rounded-lg focus:ring-2 focus:ring-[#0B5CAD] focus:outline-none bg-white"
                />
              </div>
            )}

            {isFx && currency !== fromAccount.currency && (
              <div className="sm:col-span-2 p-2.5 rounded-lg bg-[#EAF2FA] border border-[#C9DCEE] text-xs text-[#0B5CAD] flex flex-wrap justify-between gap-2">
                <span>
                  Indicative FX Rate: <strong>1 {fromAccount.currency} = {fxRate.toFixed(4)} {currency}</strong>
                </span>
                <span>
                  Converted Amount:{' '}
                  <strong className="font-mono">
                    {currency} {(Math.max(0, numericAmount || 0) * fxRate).toLocaleString(undefined, { maximumFractionDigits: 2 })}
                  </strong>
                </span>
              </div>
            )}

            {isInternational && (
              <>
                <div>
                  <label className="text-[11px] font-bold text-[#0A2A43] block mb-1">
                    Charges option
                  </label>
                  <select
                    value={chargesOption}
                    onChange={(e) => setChargesOption(e.target.value as 'OUR' | 'SHA' | 'BEN')}
                    className="w-full px-3 py-2 text-xs text-[#0A2A43] border border-[#C9DCEE] rounded-lg focus:ring-2 focus:ring-[#0B5CAD] focus:outline-none bg-white"
                  >
                    <option value="OUR">OUR (Sender Pays All)</option>
                    <option value="SHA">SHA (Shared)</option>
                    <option value="BEN">BEN (Beneficiary Pays)</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-[#0A2A43] block mb-1">
                    Purpose of payment
                  </label>
                  <input
                    type="text"
                    required
                    value={purposeOfPayment}
                    placeholder="Enter purpose of payment"
                    onChange={(e) => setPurposeOfPayment(e.target.value)}
                    className="w-full px-3 py-2 text-xs text-[#0A2A43] border border-[#C9DCEE] rounded-lg focus:ring-2 focus:ring-[#0B5CAD] focus:outline-none bg-white"
                  />
                </div>
              </>
            )}

            {isFx && (
              <div>
                <label className="text-[11px] font-bold text-[#0A2A43] block mb-1">
                  Value date
                </label>
                <input
                  type="date"
                  required
                  value={transferDate}
                  onChange={(e) => setTransferDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs text-[#0A2A43] border border-[#C9DCEE] rounded-lg focus:ring-2 focus:ring-[#0B5CAD] focus:outline-none bg-white"
                />
              </div>
            )}

            <div className={isInternational ? 'sm:col-span-2' : isFx ? '' : 'sm:col-span-2'}>
              <label className="text-[11px] font-bold text-[#0A2A43] block mb-1">
                Reference
              </label>
              <input
                type="text"
                value={reference}
                placeholder="Enter payment reference (optional)"
                onChange={(e) => setReference(e.target.value)}
                className="w-full px-3 py-2 text-xs text-[#0A2A43] border border-[#C9DCEE] rounded-lg focus:ring-2 focus:ring-[#0B5CAD] focus:outline-none bg-white"
              />
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center gap-3 pt-1">
          <button
            type="submit"
            className="px-6 py-2.5 bg-white hover:bg-[#0B5CAD] text-[#0B5CAD] hover:text-white border border-[#0B5CAD] text-xs font-bold uppercase tracking-wider rounded-full shadow cursor-pointer transition-all active:scale-95 flex items-center gap-1.5"
          >
            <span>Review Summary</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 bg-[#EAF2FA] hover:bg-[#0B5CAD] text-[#0B5CAD] hover:text-white border border-[#C9DCEE] text-xs font-bold uppercase tracking-wider rounded-full cursor-pointer transition-all"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};
