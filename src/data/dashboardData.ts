import { BankAccount, OverdraftFacility, ActionOption } from '../types';

export const ASSET_ACCOUNTS: BankAccount[] = [
  {
    id: 'inv-acc',
    name: 'Investment Account',
    accountNumber: 'HTB-INV-409182',
    balance: 500055,
    currency: 'USD',
    category: 'asset',
    ibanOrRouting: 'PT50 0048 0000 4091 8201 4',
    status: 'Active • Discretionary Custody',
    description: 'Fixed income & sovereign bond custody allocation'
  },
  {
    id: 'sal-acc',
    name: 'Salary Account',
    accountNumber: 'HTB-SAL-772310',
    balance: 350590,
    currency: 'USD',
    category: 'asset',
    ibanOrRouting: 'PT50 0048 0000 7723 1092 8',
    status: 'Active • Executive Payroll',
    description: 'Direct institutional compensation & liquidity reserve'
  },
  {
    id: 'ovs-acc',
    name: 'Overseas Payment',
    accountNumber: 'HTB-OVS-558204',
    balance: 200489,
    currency: 'USD',
    category: 'asset',
    ibanOrRouting: 'SWIFT: BESIPTPX • ACCT 558204',
    status: 'Active • Cross-Border Settlement',
    description: 'Multi-corridor settlement account (EUR / USD / CNY)'
  },
  {
    id: 'chk-acc',
    name: 'Checking Account',
    accountNumber: 'HTB-CHK-119044',
    balance: 670078,
    currency: 'USD',
    category: 'asset',
    ibanOrRouting: 'PT50 0048 0000 1190 4412 1',
    status: 'Active • Primary Operating',
    description: 'Primary corporate & private banking operating balance'
  }
];

export const OVERDRAFT_FACILITY: OverdraftFacility = {
  id: 'od-acc',
  name: 'Overdraft Facility',
  accountNumber: 'HTB-OD-XXXX-8824',
  balance: 0,
  approvedLimit: 250000,
  interestRatePercent: 6.25,
  reviewDate: '31 Dec 2027',
  currency: 'USD',
  category: 'credit',
  ibanOrRouting: 'Operating Account Revolving Overdraft',
  status: 'Active Facility • Liability',
  description: 'Overdraft utilization on operating account. Excluded from Total Account Balance.'
};

/**
 * Computes Total Account Balance using ONLY the four asset accounts.
 * Overdraft balances are strictly excluded.
 */
export function calculateTotalAssetBalance(accounts: BankAccount[]): number {
  return accounts
    .filter((account) => account.category === 'asset')
    .reduce((sum, account) => sum + account.balance, 0);
}

export function calculatePendingOutgoingForAccount(
  accountId: string,
  transfers: { fromAccountId: string; amount: number; status: string }[]
): number {
  return transfers
    .filter(
      (t) =>
        (t.status === 'Initiating' ||
          t.status === 'On Hold – Security Verification Required') &&
        t.fromAccountId === accountId
    )
    .reduce((sum, t) => sum + t.amount, 0);
}

export function formatUSD(amount: number): string {
  const isWhole = Math.abs(amount % 1) < 0.0001;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: isWhole ? 0 : 2,
    maximumFractionDigits: 2
  }).format(amount);
}

export const TRANSFER_OPTIONS: ActionOption[] = [
  {
    id: 'between-my-account',
    label: 'Between my account',
    description: 'Instant internal liquidity transfer across your Haitong accounts'
  },
  {
    id: 'transfer-to-someone',
    label: 'Transfer to someone',
    description: 'Domestic or SEPA beneficiary payment execution'
  },
  {
    id: 'from-other-bank',
    label: 'From other bank 24/7',
    description: 'Pull funds immediately via open-banking or instant clearing rails'
  },
  {
    id: 'international-transfer',
    label: 'International transfer',
    description: 'SWIFT cross-border wire across Europe, Americas, and Asia'
  },
  {
    id: 'currency-exchange',
    label: 'Currency exchange',
    description: 'Institutional spot FX conversion (USD, EUR, CNY, GBP, BRL)'
  }
];

export const PAYMENT_OPTIONS: ActionOption[] = [
  {
    id: 'new-payment',
    label: 'New Payment',
    description: 'Initiate a single corporate bill, tax, or vendor settlement'
  },
  {
    id: 'add-new-template',
    label: 'Add New Template',
    description: 'Save recurring beneficiary details and routing instructions'
  },
  {
    id: 'create-group',
    label: 'Create Group',
    description: 'Bundle multiple recipients for batch disbursement approvals'
  }
];
