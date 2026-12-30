export interface OfficeLocation {
  id: string;
  city: string;
  country: string;
  region: 'Europe' | 'Americas' | 'Asia';
  role: string;
  address: string;
  postalCode: string;
  regulator: string;
  coordinates: { x: number; y: number }; // percentage on stylized world map
  features: string[];
}

export interface BusinessLine {
  id: string;
  title: string;
  shortTitle: string;
  iconName: string;
  tagline: string;
  description: string;
  overview: string;
  coreServices: string[];
  keyHighlights: string[];
  representativeSectors: string[];
  contactHead: string;
}

export interface DealTombstone {
  id: string;
  client: string;
  country: string;
  countryCode: string;
  amount: string;
  currency: string;
  sector: 'Energy & Infrastructure' | 'TMT & Digital' | 'Industrials & Materials' | 'Financial & Sovereign' | 'Consumer & Real Estate';
  role: 'Sole Bookrunner' | 'Joint Bookrunner' | 'Joint Global Coordinator' | 'Mandated Lead Arranger' | 'Exclusive Financial Advisor' | 'Dealer & Placement Agent';
  date: string;
  businessLine: 'Corporate & Project Finance' | 'Capital Markets (DCM/ECM)' | 'M&A Advisory' | 'Fixed Income & Derivatives';
  description: string;
  highlights: string[];
}

export interface PressArticle {
  id: string;
  title: string;
  category: 'Press Release' | 'Market Insight' | 'Corporate Announcement' | 'Awards & Rankings';
  date: string;
  readTime: string;
  summary: string;
  content: string[];
  tags: string[];
  externalUrl?: string;
}

export interface FinancialReport {
  id: string;
  title: string;
  period: string;
  category: 'Annual Reports' | 'Half-Year Reports' | 'Pillar 3 & Risk' | 'ESG & Sustainability';
  fileSize: string;
  releaseDate: string;
  description: string;
}

export interface CreditRating {
  agency: string;
  rating: string;
  outlook: 'Stable' | 'Positive' | 'Review';
  shortTerm: string;
  dateAffirmed: string;
  category: string;
}

export interface DepositProduct {
  termMonths: number;
  tanb: number; // Taxa Anual Nominal Bruta (%)
  tanl: number; // Taxa Anual Nominal Líquida with standard 28% IRS in Portugal
  minAmount: number;
  maxAmount: number;
  interestPayment: 'At Maturity' | 'Quarterly' | 'Semi-Annually';
  highlight?: string;
  decoEndorsed?: boolean;
}

export type PortalAccessMode = 'standard' | 'next-of-kin';

export type UserRole = 'user' | 'admin';
export type UserStatus = 'active' | 'deactivated' | 'verification_required';

export interface UserProfile {
  uid: string;
  fullName: string;
  preferredName: string;
  countryOfResidence: string;
  dateOfBirth: string; // DD/MM/YYYY
  phoneNumber: string;
  taxIdOrPassport: string;
  homeAddress: string;
  city: string;
  postcode: string;
  citizenship: string;
  employmentStatus: string;
  industry: string;
  jobRole: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  cardsSuspended: boolean;
  updatedAt: string; // ISO string converted from Firestore Timestamp on read
}

export interface BankAccount {
  id: string;
  ownerId?: string;
  name: string;
  accountNumber: string;
  balance: number;
  currency: 'USD';
  category: 'asset' | 'credit';
  ibanOrRouting: string;
  status: string;
  description: string;
  order?: number;
}

export interface OverdraftFacility extends BankAccount {
  approvedLimit: number;
  interestRatePercent: number;
  reviewDate: string;
}

export interface ActionOption {
  id: string;
  label: string;
  description: string;
}

export type TransferStatus =
  | 'On Hold – Security Verification Required'
  | 'Initiating'
  | 'Completed'
  | 'Cancelled'
  | 'Failed';

export interface TransferRecord {
  id: string;
  ownerId?: string;
  submittedAt: string;
  transferDate: string;
  fromAccountId: string;
  fromAccountName: string;
  fromAccountNumber: string;
  toAccountId: string;
  toAccountName: string;
  toAccountNumber: string;
  amount: number;
  currency: 'USD';
  reference: string;
  status: TransferStatus;
  channelId?: string;
  channelLabel?: string;
  isInternal?: boolean;
}

export interface AccountTransaction {
  id: string;
  date: string; // YYYY-MM-DD
  description: string;
  reference: string;
  type: 'credit' | 'debit';
  amount: number;
  runningBalance: number;
}
