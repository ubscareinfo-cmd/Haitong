import React, { useMemo, useState, useEffect } from 'react';
import {
  ArrowLeft,
  ArrowDownLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Search,
  TrendingUp,
  Briefcase,
  Globe,
  Landmark,
  Clock,
  CheckCircle2
} from 'lucide-react';
import { BankAccount, TransferRecord } from '../types';
import { getAccountTransactions } from '../data/accountTransactions';
import { formatUSD } from '../data/dashboardData';

interface AccountDetailPageProps {
  account: BankAccount;
  allAccounts: BankAccount[];
  pendingHold: number;
  transferHistory: TransferRecord[];
  onSelectAccount: (accountId: string) => void;
  onBack: () => void;
}

function formatDisplayDate(isoDate: string): string {
  try {
    const [y, m, d] = isoDate.split('-').map(Number);
    const utc = new Date(Date.UTC(y, m - 1, d));
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
      timeZone: 'UTC'
    }).format(utc);
  } catch {
    return isoDate;
  }
}

function formatExactUSD(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);
}

export const AccountDetailPage: React.FC<AccountDetailPageProps> = ({
  account,
  allAccounts,
  pendingHold,
  transferHistory,
  onSelectAccount,
  onBack
}) => {
  const [typeFilter, setTypeFilter] = useState<'all' | 'credit' | 'debit'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [pageSize, setPageSize] = useState<number>(25);
  const [currentPage, setCurrentPage] = useState<number>(1);

  useEffect(() => {
    setCurrentPage(1);
    setTypeFilter('all');
    setSearchQuery('');
  }, [account.id]);

  const transactions = useMemo(
    () => getAccountTransactions(account.id, transferHistory),
    [account.id, transferHistory]
  );

  const summary = useMemo(() => {
    let totalCredits = 0;
    let totalDebits = 0;
    let creditCount = 0;
    let debitCount = 0;

    for (const tx of transactions) {
      if (tx.type === 'credit') {
        totalCredits += tx.amount;
        creditCount += 1;
      } else {
        totalDebits += tx.amount;
        debitCount += 1;
      }
    }

    const newestBalance = transactions.length > 0 ? transactions[0].runningBalance : account.balance;
    const oldestEntry = transactions.length > 0 ? transactions[transactions.length - 1] : null;

    return {
      totalCredits: Math.round(totalCredits * 100) / 100,
      totalDebits: Math.round(totalDebits * 100) / 100,
      creditCount,
      debitCount,
      newestBalance,
      oldestDate: oldestEntry?.date ?? '2019-02-01',
      newestDate: transactions[0]?.date ?? '2022-11-19'
    };
  }, [transactions, account.balance]);

  const filteredTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
      if (!q) return true;
      return (
        tx.description.toLowerCase().includes(q) ||
        tx.reference.toLowerCase().includes(q) ||
        tx.date.includes(q)
      );
    });
  }, [transactions, typeFilter, searchQuery]);

  const totalItems = filteredTransactions.length;
  const effectivePageSize = pageSize <= 0 ? Math.max(1, totalItems) : pageSize;
  const totalPages = Math.max(1, Math.ceil(totalItems / effectivePageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedTransactions = useMemo(() => {
    const start = (safePage - 1) * effectivePageSize;
    return filteredTransactions.slice(start, start + effectivePageSize);
  }, [filteredTransactions, safePage, effectivePageSize]);

  const availableBalance = Math.max(0, account.balance - pendingHold);

  const getAccountIcon = (id: string) => {
    switch (id) {
      case 'inv-acc':
        return <TrendingUp className="w-5 h-5" />;
      case 'sal-acc':
        return <Briefcase className="w-5 h-5" />;
      case 'ovs-acc':
        return <Globe className="w-5 h-5" />;
      case 'chk-acc':
      default:
        return <Landmark className="w-5 h-5" />;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in">
      {/* Top Back & Account Switcher Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white hover:bg-[#0B5CAD] text-[#0B5CAD] hover:text-white border border-white hover:border-[#0B5CAD] text-xs font-bold uppercase tracking-wider shadow-sm transition-all cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Asset Overview</span>
        </button>

        <div className="flex flex-wrap items-center gap-1.5">
          {allAccounts.map((acc) => {
            const active = acc.id === account.id;
            return (
              <button
                key={acc.id}
                type="button"
                onClick={() => onSelectAccount(acc.id)}
                className={`px-3 py-1.5 rounded-full text-[11px] font-bold transition-all cursor-pointer border ${
                  active
                    ? 'bg-[#0B5CAD] text-white border-[#0B5CAD] shadow-sm'
                    : 'bg-white/90 hover:bg-white text-[#0B5CAD] border-[#C9DCEE]'
                }`}
              >
                {acc.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Account Summary Hero Card */}
      <section className="bg-gradient-to-br from-[#0A3A5C] via-[#0B4A6B] to-[#1F7F95] rounded-2xl p-6 text-white shadow-lg border border-white/20">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-xl bg-white/10 border border-white/20 text-[#4DC3C0] flex-shrink-0">
              {getAccountIcon(account.id)}
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#4DC3C0] text-[#0A2A43]">
                  {account.currency} Account
                </span>
                <span className="text-[11px] font-mono text-[#EAF2FA]/90">
                  {account.accountNumber}
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
                {account.name}
              </h1>
              <p className="text-xs text-[#EAF2FA]/85">
                {account.description} • <span className="font-mono">{account.ibanOrRouting}</span>
              </p>
              <p className="text-[11px] text-[#4DC3C0] font-semibold flex items-center gap-1.5 pt-0.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{account.status}</span>
              </p>
            </div>
          </div>

          <div className="bg-white/10 border border-white/20 rounded-xl p-4 sm:min-w-[260px] space-y-2">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#EAF2FA]/80 block">
                Current Settled Balance
              </span>
              <div className="text-2xl sm:text-3xl font-extrabold font-mono text-white tracking-tight">
                {formatUSD(account.balance)}
              </div>
            </div>
            <div className="pt-2 border-t border-white/15 text-xs space-y-1">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[#EAF2FA]/80 flex items-center gap-1">
                  <Clock className="w-3 h-3 text-[#F6D9A8]" />
                  <span>Pending / Reserved:</span>
                </span>
                <span className="font-mono font-bold text-[#F6D9A8]">
                  {pendingHold > 0 ? `-${formatUSD(pendingHold)}` : '$0.00'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[#EAF2FA]/90 font-semibold">Available Balance:</span>
                <span className="font-mono font-bold text-[#4DC3C0]">
                  {formatUSD(availableBalance)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3-Year Statement Reconciliation Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white rounded-xl border border-[#C9DCEE] p-4 shadow-sm">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#0A2A43]/60 block">
            Statement Period
          </span>
          <div className="text-sm font-extrabold text-[#0B5CAD] mt-1">
            {formatDisplayDate(summary.oldestDate)} – {formatDisplayDate(summary.newestDate)}
          </div>
          <span className="text-[11px] text-[#0A2A43]/70 block mt-0.5">
            {transactions.length} posted entries
          </span>
        </div>

        <div className="bg-white rounded-xl border border-[#C9DCEE] p-4 shadow-sm">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#0A2A43]/60 block">
            Total Credits ({summary.creditCount})
          </span>
          <div className="text-base sm:text-lg font-extrabold font-mono text-[#2E9E6B] mt-1">
            +{formatExactUSD(summary.totalCredits)}
          </div>
          <span className="text-[11px] text-[#0A2A43]/70 block mt-0.5">
            Deposits, payroll, transfers in
          </span>
        </div>

        <div className="bg-white rounded-xl border border-[#C9DCEE] p-4 shadow-sm">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#0A2A43]/60 block">
            Total Debits ({summary.debitCount})
          </span>
          <div className="text-base sm:text-lg font-extrabold font-mono text-[#D9534F] mt-1">
            −{formatExactUSD(summary.totalDebits)}
          </div>
          <span className="text-[11px] text-[#0A2A43]/70 block mt-0.5">
            Payments, transfers out, fees
          </span>
        </div>

        <div className="bg-white rounded-xl border border-[#C9DCEE] p-4 shadow-sm">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#0A2A43]/60 block">
            Reconciled Ending Balance
          </span>
          <div className="text-base sm:text-lg font-extrabold font-mono text-[#0B5CAD] mt-1">
            {formatExactUSD(summary.newestBalance)}
          </div>
          <span className="text-[11px] text-[#2E9E6B] font-semibold block mt-0.5">
            Exact ledger match
          </span>
        </div>
      </section>

      {/* Full 3-Year Transaction History Table */}
      <section
        aria-labelledby="account-ledger-heading"
        className="bg-white rounded-2xl border border-[#C9DCEE] p-5 sm:p-6 shadow-md space-y-4"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#0B5CAD]">
              Account Statement (Newest First)
            </span>
            <h2
              id="account-ledger-heading"
              className="text-lg font-extrabold text-[#0B5CAD] uppercase tracking-tight"
            >
              3-Year Transaction History
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Search Box */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#0A2A43]/50 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search description or ref..."
                className="pl-8 pr-3 py-1.5 text-xs text-[#0A2A43] border border-[#C9DCEE] rounded-full bg-[#EAF2FA]/40 focus:bg-white focus:ring-2 focus:ring-[#0B5CAD] focus:outline-none w-52"
              />
            </div>

            {/* Credit / Debit Filter */}
            <div className="inline-flex rounded-full border border-[#C9DCEE] bg-[#EAF2FA]/60 p-0.5 text-[11px] font-bold">
              <button
                type="button"
                onClick={() => {
                  setTypeFilter('all');
                  setCurrentPage(1);
                }}
                className={`px-3 py-1 rounded-full cursor-pointer transition-colors ${
                  typeFilter === 'all'
                    ? 'bg-[#0B5CAD] text-white'
                    : 'text-[#0B5CAD] hover:bg-white'
                }`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => {
                  setTypeFilter('credit');
                  setCurrentPage(1);
                }}
                className={`px-3 py-1 rounded-full cursor-pointer transition-colors ${
                  typeFilter === 'credit'
                    ? 'bg-[#2E9E6B] text-white'
                    : 'text-[#1F704B] hover:bg-white'
                }`}
              >
                Credits (+)
              </button>
              <button
                type="button"
                onClick={() => {
                  setTypeFilter('debit');
                  setCurrentPage(1);
                }}
                className={`px-3 py-1 rounded-full cursor-pointer transition-colors ${
                  typeFilter === 'debit'
                    ? 'bg-[#D9534F] text-white'
                    : 'text-[#9E2A27] hover:bg-white'
                }`}
              >
                Debits (−)
              </button>
            </div>

            {/* Page Size */}
            <select
              aria-label="Rows per page"
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="px-3 py-1.5 text-xs font-semibold text-[#0B5CAD] border border-[#C9DCEE] rounded-full bg-white focus:ring-2 focus:ring-[#0B5CAD] focus:outline-none cursor-pointer"
            >
              <option value={25}>25 / page</option>
              <option value={50}>50 / page</option>
              <option value={0}>Show All ({totalItems})</option>
            </select>
          </div>
        </div>

        {paginatedTransactions.length === 0 ? (
          <div className="bg-[#EAF2FA]/60 border border-[#C9DCEE] rounded-xl p-8 text-center text-xs text-[#0A2A43]/75">
            No transactions match your current filter.
          </div>
        ) : (
          <div className="border border-[#C9DCEE] rounded-xl overflow-hidden">
            <div className="overflow-x-auto max-h-[580px] overflow-y-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="sticky top-0 z-10 bg-[#EAF2FA] border-b border-[#C9DCEE] text-[10px] font-bold uppercase tracking-wider text-[#0B5CAD]">
                  <tr>
                    <th className="py-3 px-4 whitespace-nowrap">Date</th>
                    <th className="py-3 px-4">Description / Reference</th>
                    <th className="py-3 px-4 whitespace-nowrap">Type</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">Amount</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">Running Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#C9DCEE]/70">
                  {paginatedTransactions.map((tx) => {
                    const isCredit = tx.type === 'credit';
                    return (
                      <tr key={tx.id} className="hover:bg-[#EAF2FA]/45 transition-colors">
                        <td className="py-3 px-4 whitespace-nowrap font-mono text-[11px] font-semibold text-[#0A2A43]">
                          {formatDisplayDate(tx.date)}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-bold text-[#0A2A43]">{tx.description}</div>
                          <div className="text-[10px] font-mono text-[#0A2A43]/60 mt-0.5">
                            Ref: {tx.reference}
                          </div>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          {isCredit ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#2E9E6B]/15 text-[#1F704B] border border-[#2E9E6B]/30">
                              <ArrowDownLeft className="w-3 h-3" />
                              Credit
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#D9534F]/10 text-[#9E2A27] border border-[#D9534F]/30">
                              <ArrowUpRight className="w-3 h-3" />
                              Debit
                            </span>
                          )}
                        </td>
                        <td
                          className={`py-3 px-4 whitespace-nowrap text-right font-mono font-bold ${
                            isCredit ? 'text-[#2E9E6B]' : 'text-[#D9534F]'
                          }`}
                        >
                          {isCredit ? '+' : '−'}
                          {formatExactUSD(tx.amount)}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap text-right font-mono font-bold text-[#0B5CAD]">
                          {formatExactUSD(tx.runningBalance)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Pagination Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs text-[#0A2A43]/75">
          <div>
            Showing{' '}
            <strong className="text-[#0B5CAD]">
              {totalItems === 0 ? 0 : (safePage - 1) * effectivePageSize + 1}
            </strong>
            –
            <strong className="text-[#0B5CAD]">
              {Math.min(safePage * effectivePageSize, totalItems)}
            </strong>{' '}
            of <strong className="text-[#0B5CAD]">{totalItems}</strong> transactions
          </div>

          {totalPages > 1 && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-[#C9DCEE] bg-white hover:bg-[#EAF2FA] text-[#0B5CAD] font-bold disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Prev</span>
              </button>
              <span className="px-3 py-1 font-mono font-bold text-[#0B5CAD]">
                Page {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-[#C9DCEE] bg-white hover:bg-[#EAF2FA] text-[#0B5CAD] font-bold disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
