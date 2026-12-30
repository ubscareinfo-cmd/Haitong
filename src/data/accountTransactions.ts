import { AccountTransaction, TransferRecord } from '../types';

interface TxTemplate {
  type: 'credit' | 'debit';
  description: string;
  refPrefix: string;
  minCents: number;
  maxCents: number;
  weight: number;
  allowOddCents?: boolean;
}

interface AccountLedgerConfig {
  seed: number;
  targetEndingCents: number;
  openingDate: string;
  openingDescription: string;
  openingReference: string;
  transactionCount: number;
  templates: TxTemplate[];
}

function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randInt(rng: () => number, min: number, max: number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

function pickTemplate(rng: () => number, templates: TxTemplate[]): TxTemplate {
  const totalWeight = templates.reduce((sum, t) => sum + t.weight, 0);
  let r = rng() * totalWeight;
  for (const tpl of templates) {
    r -= tpl.weight;
    if (r <= 0) return tpl;
  }
  return templates[templates.length - 1];
}

function formatIsoDate(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function generateIrregularDates(
  rng: () => number,
  startIso: string,
  endIso: string,
  count: number
): string[] {
  const startMs = Date.parse(`${startIso}T00:00:00Z`);
  const endMs = Date.parse(`${endIso}T00:00:00Z`);
  const spanDays = Math.floor((endMs - startMs) / 86400000);

  // Pick varied day offsets across the full 3+ year span so there are clusters & quiet weeks
  const chosenOffsets: number[] = [];
  for (let i = 0; i < count; i++) {
    const bucketStart = Math.floor((i / count) * spanDays);
    const bucketEnd = Math.min(spanDays, Math.floor(((i + 1) / count) * spanDays) + 4);
    let offset = randInt(rng, bucketStart, Math.max(bucketStart, bucketEnd));
    // Shift occasional weekends to business days for realistic banking postings
    const candidate = new Date(startMs + offset * 86400000);
    const dow = candidate.getUTCDay();
    if (dow === 0 && offset + 1 <= spanDays) offset += 1;
    if (dow === 6 && offset > 2) offset -= 1;
    chosenOffsets.push(offset);
  }

  chosenOffsets.sort((a, b) => a - b);
  return chosenOffsets.map((offset) => formatIsoDate(new Date(startMs + offset * 86400000)));
}

const ACCOUNT_CONFIGS: Record<string, AccountLedgerConfig> = {
  'inv-acc': {
    seed: 409182,
    targetEndingCents: 50005500, // $500,055.00
    openingDate: '2019-02-02',
    openingDescription: 'Opening Balance — Discretionary Custody Funding',
    openingReference: 'HTB-CUST-2019-0201',
    transactionCount: 112,
    templates: [
      {
        type: 'credit',
        description: 'Investment Top-up — Transfer from Checking',
        refPrefix: 'INT-CHK-INV',
        minCents: 850000,
        maxCents: 3200000,
        weight: 16,
        allowOddCents: true
      },
      {
        type: 'credit',
        description: 'Coupon Distribution — Sovereign Bond Portfolio',
        refPrefix: 'CPN-SOV',
        minCents: 185000,
        maxCents: 740000,
        weight: 18,
        allowOddCents: true
      },
      {
        type: 'credit',
        description: 'Dividend Credit — Eurozone Infrastructure ETF',
        refPrefix: 'DIV-EZI',
        minCents: 92000,
        maxCents: 465000,
        weight: 14,
        allowOddCents: true
      },
      {
        type: 'credit',
        description: 'Fixed Term Maturity Proceeds — Treasury Note',
        refPrefix: 'MAT-TRN',
        minCents: 1250000,
        maxCents: 4200000,
        weight: 7,
        allowOddCents: true
      },
      {
        type: 'credit',
        description: 'Custody Fee Rebate — Tier-1 Institutional Waiver',
        refPrefix: 'REB-CUST',
        minCents: 14500,
        maxCents: 68000,
        weight: 5,
        allowOddCents: true
      },
      {
        type: 'debit',
        description: 'Sovereign Bond Subscription — PT & EU Green 2031',
        refPrefix: 'SUB-BND',
        minCents: 950000,
        maxCents: 3400000,
        weight: 13,
        allowOddCents: true
      },
      {
        type: 'debit',
        description: 'Equity Allocation Purchase — Global Energy Index',
        refPrefix: 'EQT-PUR',
        minCents: 420000,
        maxCents: 1850000,
        weight: 11,
        allowOddCents: true
      },
      {
        type: 'debit',
        description: 'Transfer to Checking — Portfolio Liquidity Drawdown',
        refPrefix: 'INT-INV-CHK',
        minCents: 500000,
        maxCents: 2200000,
        weight: 8,
        allowOddCents: true
      },
      {
        type: 'debit',
        description: 'Quarterly Discretionary Custody & Safekeeping Fee',
        refPrefix: 'FEE-CUST',
        minCents: 18500,
        maxCents: 64500,
        weight: 10,
        allowOddCents: true
      },
      {
        type: 'debit',
        description: 'Withholding Tax Adjustment — Cross-Border Yield',
        refPrefix: 'WHT-ADJ',
        minCents: 24000,
        maxCents: 112000,
        weight: 6,
        allowOddCents: true
      }
    ]
  },

  'sal-acc': {
    seed: 772310,
    targetEndingCents: 35059000, // $350,590.00
    openingDate: '2019-02-01',
    openingDescription: 'Opening Balance — Executive Payroll Reserve',
    openingReference: 'HTB-SAL-2019-0201',
    transactionCount: 124,
    templates: [
      {
        type: 'credit',
        description: 'Payroll Credit — Executive Compensation',
        refPrefix: 'PAY-EXEC',
        minCents: 1420000,
        maxCents: 2150000,
        weight: 28,
        allowOddCents: true
      },
      {
        type: 'credit',
        description: 'Performance & Retention Bonus Credit',
        refPrefix: 'BON-ANN',
        minCents: 1850000,
        maxCents: 4600000,
        weight: 5,
        allowOddCents: true
      },
      {
        type: 'credit',
        description: 'Executive Travel & Board Expense Reimbursement',
        refPrefix: 'EXP-RMB',
        minCents: 78000,
        maxCents: 495000,
        weight: 10,
        allowOddCents: true
      },
      {
        type: 'credit',
        description: 'Card Purchase Reversal — Corporate Travel Merchant',
        refPrefix: 'REV-CRD',
        minCents: 19500,
        maxCents: 148000,
        weight: 4,
        allowOddCents: true
      },
      {
        type: 'debit',
        description: 'Transfer to Checking — Operating & Household Draw',
        refPrefix: 'INT-SAL-CHK',
        minCents: 450000,
        maxCents: 1450000,
        weight: 24,
        allowOddCents: true
      },
      {
        type: 'debit',
        description: 'Investment Top-up — Automated Wealth Allocation',
        refPrefix: 'INT-SAL-INV',
        minCents: 300000,
        maxCents: 980000,
        weight: 11,
        allowOddCents: true
      },
      {
        type: 'debit',
        description: 'Executive Pension & Deferred Comp Contribution',
        refPrefix: 'PEN-CON',
        minCents: 165000,
        maxCents: 420000,
        weight: 10,
        allowOddCents: true
      },
      {
        type: 'debit',
        description: 'Private Health & Life Protection Premium',
        refPrefix: 'INS-PRM',
        minCents: 48000,
        maxCents: 135000,
        weight: 8,
        allowOddCents: true
      },
      {
        type: 'debit',
        description: 'Payroll Account Servicing & Wire Fee',
        refPrefix: 'FEE-SRV',
        minCents: 1500,
        maxCents: 6500,
        weight: 8,
        allowOddCents: true
      }
    ]
  },

  'ovs-acc': {
    seed: 558204,
    targetEndingCents: 20048900, // $200,489.00
    openingDate: '2019-02-03',
    openingDescription: 'Opening Balance — Multi-Corridor Settlement Reserve',
    openingReference: 'HTB-OVS-2019-0203',
    transactionCount: 108,
    templates: [
      {
        type: 'credit',
        description: 'Transfer from Checking — Cross-Border Wire Cover',
        refPrefix: 'INT-CHK-OVS',
        minCents: 650000,
        maxCents: 2800000,
        weight: 18,
        allowOddCents: true
      },
      {
        type: 'credit',
        description: 'Inbound SWIFT — Iberia Renewables Retainer',
        refPrefix: 'SWF-INB',
        minCents: 840000,
        maxCents: 3150000,
        weight: 14,
        allowOddCents: true
      },
      {
        type: 'credit',
        description: 'Cross-Border Settlement — Hong Kong Advisory Fee',
        refPrefix: 'HKG-STL',
        minCents: 490000,
        maxCents: 1950000,
        weight: 11,
        allowOddCents: true
      },
      {
        type: 'credit',
        description: 'Card Purchase Reversal — European Hotel Deposit',
        refPrefix: 'REV-EUR',
        minCents: 26000,
        maxCents: 185000,
        weight: 5,
        allowOddCents: true
      },
      {
        type: 'debit',
        description: 'Overseas Wire – Supplier Payment (Frankfurt GmbH)',
        refPrefix: 'SWF-OUT',
        minCents: 480000,
        maxCents: 2450000,
        weight: 22,
        allowOddCents: true
      },
      {
        type: 'debit',
        description: 'SEPA / Cross-Border Legal Counsel — Madrid',
        refPrefix: 'LEG-MAD',
        minCents: 210000,
        maxCents: 890000,
        weight: 11,
        allowOddCents: true
      },
      {
        type: 'debit',
        description: 'Transfer to Checking — Repatriated FX Proceeds',
        refPrefix: 'INT-OVS-CHK',
        minCents: 350000,
        maxCents: 1450000,
        weight: 7,
        allowOddCents: true
      },
      {
        type: 'debit',
        description: 'SWIFT Correspondent Clearing & OUR Wire Fee',
        refPrefix: 'FEE-SWF',
        minCents: 2800,
        maxCents: 9500,
        weight: 14,
        allowOddCents: true
      },
      {
        type: 'debit',
        description: 'FX Spot Conversion Spread — EUR/USD Settlement',
        refPrefix: 'FX-SPR',
        minCents: 12000,
        maxCents: 76000,
        weight: 6,
        allowOddCents: true
      }
    ]
  },

  'chk-acc': {
    seed: 119044,
    targetEndingCents: 67007800, // $670,078.00
    openingDate: '2019-02-01',
    openingDescription: 'Opening Balance — Primary Operating Reserve',
    openingReference: 'HTB-CHK-2019-0201',
    transactionCount: 132,
    templates: [
      {
        type: 'credit',
        description: 'Transfer from Salary Account — Operating Funding',
        refPrefix: 'INT-SAL-CHK',
        minCents: 550000,
        maxCents: 1550000,
        weight: 20,
        allowOddCents: true
      },
      {
        type: 'credit',
        description: 'Corporate Advisory Mandate Settlement — Lisbon',
        refPrefix: 'ADV-LIS',
        minCents: 1150000,
        maxCents: 4400000,
        weight: 14,
        allowOddCents: true
      },
      {
        type: 'credit',
        description: 'Liquidity Drawdown — Transfer from Investment',
        refPrefix: 'INT-INV-CHK',
        minCents: 620000,
        maxCents: 2450000,
        weight: 9,
        allowOddCents: true
      },
      {
        type: 'credit',
        description: 'Card Purchase Reversal — Vendor Duplicate Charge',
        refPrefix: 'REV-CHK',
        minCents: 18000,
        maxCents: 164000,
        weight: 5,
        allowOddCents: true
      },
      {
        type: 'debit',
        description: 'Transfer to Investment Account — Capital Top-up',
        refPrefix: 'INT-CHK-INV',
        minCents: 750000,
        maxCents: 2950000,
        weight: 14,
        allowOddCents: true
      },
      {
        type: 'debit',
        description: 'Transfer to Overseas Payment — Wire Allocation',
        refPrefix: 'INT-CHK-OVS',
        minCents: 500000,
        maxCents: 2200000,
        weight: 11,
        allowOddCents: true
      },
      {
        type: 'debit',
        description: 'Commercial Lease & Facilities Management',
        refPrefix: 'LSE-FAC',
        minCents: 420000,
        maxCents: 890000,
        weight: 12,
        allowOddCents: true
      },
      {
        type: 'debit',
        description: 'Audit, Tax & Regulatory Compliance Advisory',
        refPrefix: 'AUD-REG',
        minCents: 185000,
        maxCents: 640000,
        weight: 7,
        allowOddCents: true
      },
      {
        type: 'debit',
        description: 'Enterprise Data, Bloomberg & Clearing Subscriptions',
        refPrefix: 'SUB-DAT',
        minCents: 95000,
        maxCents: 310000,
        weight: 9,
        allowOddCents: true
      },
      {
        type: 'debit',
        description: 'Corporate Card Monthly Statement Auto-Pay',
        refPrefix: 'CRD-AUT',
        minCents: 140000,
        maxCents: 590000,
        weight: 9,
        allowOddCents: true
      },
      {
        type: 'debit',
        description: 'Domestic Wire & Account Maintenance Fee',
        refPrefix: 'FEE-DOM',
        minCents: 1800,
        maxCents: 7500,
        weight: 8,
        allowOddCents: true
      }
    ]
  }
};

function buildAccountLedger(accountId: string, config: AccountLedgerConfig): AccountTransaction[] {
  const rng = createRng(config.seed);
  const dates = generateIrregularDates(
    rng,
    '2019-02-05',
    '2022-11-19',
    config.transactionCount
  );

  interface DraftTx {
    id: string;
    date: string;
    description: string;
    reference: string;
    type: 'credit' | 'debit';
    cents: number;
  }

  const drafts: DraftTx[] = dates.map((date, idx) => {
    const tpl = pickTemplate(rng, config.templates);
    let cents = randInt(rng, tpl.minCents, tpl.maxCents);
    if (!tpl.allowOddCents) {
      cents = Math.round(cents / 100) * 100;
    }
    const yearMonth = date.slice(0, 7).replace('-', '');
    const seq = String(idx + 1).padStart(3, '0');
    return {
      id: `${accountId.toUpperCase()}-${yearMonth}-${seq}`,
      date,
      description: tpl.description,
      reference: `${tpl.refPrefix}-${yearMonth}-${seq}`,
      type: tpl.type,
      cents
    };
  });

  // Compute cumulative net of all subsequent transactions
  let netSubsequentCents = 0;
  for (const tx of drafts) {
    netSubsequentCents += tx.type === 'credit' ? tx.cents : -tx.cents;
  }

  // Ensure a realistic positive opening balance (at least 30% of target ending balance)
  const desiredMinOpening = Math.round(config.targetEndingCents * 0.32);
  if (config.targetEndingCents - netSubsequentCents < desiredMinOpening) {
    const excessCreditCents = netSubsequentCents - (config.targetEndingCents - desiredMinOpening);
    // Split any net excess across realistic outgoing institutional transfers/allocations
    const splitDates = [0.28, 0.56, 0.81];
    let remaining = excessCreditCents;
    splitDates.forEach((ratio, idx) => {
      const part =
        idx === splitDates.length - 1
          ? remaining
          : Math.round(excessCreditCents * (idx === 0 ? 0.34 : 0.33));
      remaining -= part;
      const insertAt = Math.min(drafts.length - 1, Math.floor(drafts.length * ratio) + idx);
      const d = drafts[insertAt].date;
      const ym = d.slice(0, 7).replace('-', '');
      drafts.splice(insertAt, 0, {
        id: `${accountId.toUpperCase()}-ALLOC-${idx + 1}`,
        date: d,
        description:
          accountId === 'sal-acc'
            ? 'Institutional Wealth Allocation — Long-Term Custody'
            : accountId === 'ovs-acc'
            ? 'Overseas Wire – Institutional Supplier Settlement'
            : 'Treasury Liquidity Reallocation — Portfolio Reserve',
        reference: `TRF-AL-${ym}-0${idx + 1}`,
        type: 'debit',
        cents: part
      });
    });
    netSubsequentCents -= excessCreditCents;
  }

  // Now check minimum prefix sum so running balance never drops below $15,000
  let prefix = 0;
  let minPrefix = 0;
  for (const tx of drafts) {
    prefix += tx.type === 'credit' ? tx.cents : -tx.cents;
    if (prefix < minPrefix) minPrefix = prefix;
  }

  let openingCents = config.targetEndingCents - netSubsequentCents;
  if (openingCents + minPrefix < 1500000) {
    // Shift one early debit later or insert offsetting liquidity credit + late debit?
    // Even simpler: scale debit drafts proportionally if needed, or raise opening via a paired late outflow
    const neededFloor = 1500000 - (openingCents + minPrefix);
    const earlyIdx = Math.floor(drafts.length * 0.15);
    const lateIdx = Math.floor(drafts.length * 0.88);
    drafts.splice(earlyIdx, 0, {
      id: `${accountId.toUpperCase()}-LIQ-IN`,
      date: drafts[earlyIdx].date,
      description: 'Institutional Liquidity Buffer Deposit',
      reference: `LIQ-IN-${drafts[earlyIdx].date.slice(0, 7).replace('-', '')}`,
      type: 'credit',
      cents: neededFloor
    });
    drafts.splice(lateIdx + 1, 0, {
      id: `${accountId.toUpperCase()}-LIQ-OUT`,
      date: drafts[lateIdx].date,
      description: 'Institutional Liquidity Buffer Return',
      reference: `LIQ-OUT-${drafts[lateIdx].date.slice(0, 7).replace('-', '')}`,
      type: 'debit',
      cents: neededFloor
    });
  }

  const chronological: AccountTransaction[] = [];
  let runningCents = openingCents;

  chronological.push({
    id: `${accountId.toUpperCase()}-OPEN-2019`,
    date: config.openingDate,
    description: config.openingDescription,
    reference: config.openingReference,
    type: 'credit',
    amount: openingCents / 100,
    runningBalance: runningCents / 100
  });

  for (const tx of drafts) {
    runningCents += tx.type === 'credit' ? tx.cents : -tx.cents;
    chronological.push({
      id: tx.id,
      date: tx.date,
      description: tx.description,
      reference: tx.reference,
      type: tx.type,
      amount: tx.cents / 100,
      runningBalance: runningCents / 100
    });
  }

  // Return newest first while keeping exact post-transaction runningBalance
  return chronological.reverse();
}

export const BASE_ACCOUNT_TRANSACTIONS: Record<string, AccountTransaction[]> = {
  'inv-acc': buildAccountLedger('inv-acc', ACCOUNT_CONFIGS['inv-acc']),
  'sal-acc': buildAccountLedger('sal-acc', ACCOUNT_CONFIGS['sal-acc']),
  'ovs-acc': buildAccountLedger('ovs-acc', ACCOUNT_CONFIGS['ovs-acc']),
  'chk-acc': buildAccountLedger('chk-acc', ACCOUNT_CONFIGS['chk-acc'])
};

/**
 * Returns the full 3-year transaction history (newest first) for an account,
 * including any newly completed internal transfers settled in the current session.
 */
export function getAccountTransactions(
  accountId: string,
  transferHistory: TransferRecord[] = []
): AccountTransaction[] {
  const baseNewestFirst = BASE_ACCOUNT_TRANSACTIONS[accountId] ?? [];
  const completedForAccount = transferHistory
    .filter(
      (t) =>
        t.status === 'Completed' &&
        (t.fromAccountId === accountId || t.toAccountId === accountId)
    )
    .sort((a, b) => new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime());

  if (completedForAccount.length === 0) {
    return baseNewestFirst;
  }

  // Append newly settled session transfers chronologically onto the ending base balance
  let runningCents =
    baseNewestFirst.length > 0 ? Math.round(baseNewestFirst[0].runningBalance * 100) : 0;

  const extraNewestFirst: AccountTransaction[] = [];
  for (const tr of completedForAccount) {
    const isCredit = tr.toAccountId === accountId;
    const cents = Math.round(tr.amount * 100);
    runningCents += isCredit ? cents : -cents;
    extraNewestFirst.unshift({
      id: tr.id,
      date: tr.transferDate || tr.submittedAt.slice(0, 10),
      description: isCredit
        ? `Transfer from ${tr.fromAccountName}`
        : `Transfer to ${tr.toAccountName}`,
      reference: tr.reference || tr.id,
      type: isCredit ? 'credit' : 'debit',
      amount: cents / 100,
      runningBalance: runningCents / 100
    });
  }

  return [...extraNewestFirst, ...baseNewestFirst];
}
