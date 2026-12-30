import {
  collection,
  deleteField,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  Unsubscribe,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { ASSET_ACCOUNTS } from '../data/dashboardData';
import {
  BankAccount,
  TransferRecord,
  TransferStatus,
  UserProfile,
  UserStatus,
} from '../types';
import {
  ACCOUNT_NAME_MAX_LEN,
  ACCOUNT_NUMBER_MAX_LEN,
  ADDRESS_MAX_LEN,
  CHANNEL_ID_MAX_LEN,
  CHANNEL_LABEL_MAX_LEN,
  CITIZENSHIP_MAX_LEN,
  CITY_MAX_LEN,
  COUNTRY_MAX_LEN,
  DOB_MAX_LEN,
  EMPLOYMENT_STATUS_MAX_LEN,
  FULL_NAME_MAX_LEN,
  INDUSTRY_MAX_LEN,
  JOB_ROLE_MAX_LEN,
  PHONE_MAX_LEN,
  POSTCODE_MAX_LEN,
  PREFERRED_NAME_MAX_LEN,
  REFERENCE_MAX_LEN,
  TAX_ID_MAX_LEN,
  sanitizeText,
} from './validation';

export interface PersonalInfoInput {
  fullName: string;
  preferredName: string;
  countryOfResidence: string;
  dateOfBirth: string;
  phoneNumber: string;
  taxIdOrPassport: string;
  homeAddress: string;
  city: string;
  postcode: string;
  citizenship: string;
  employmentStatus: string;
  industry: string;
  jobRole: string;
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

function timestampToIso(value: unknown): string {
  if (value && typeof value === 'object' && 'toDate' in value && typeof (value as { toDate?: () => Date }).toDate === 'function') {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }
  if (typeof value === 'string') return value;
  return new Date().toISOString();
}

function mapUserStatus(value: unknown): UserStatus {
  if (value === 'deactivated') return 'deactivated';
  if (value === 'verification_required') return 'verification_required';
  return 'active';
}

function mapUserProfile(data: Record<string, unknown>, fallbackUid: string): UserProfile {
  return {
    uid: asString(data.uid) || fallbackUid,
    fullName: asString(data.fullName),
    preferredName: asString(data.preferredName),
    countryOfResidence: asString(data.countryOfResidence),
    dateOfBirth: asString(data.dateOfBirth),
    email: asString(data.email),
    phoneNumber: asString(data.phoneNumber),
    taxIdOrPassport: asString(data.taxIdOrPassport),
    homeAddress: asString(data.homeAddress),
    city: asString(data.city),
    postcode: asString(data.postcode),
    citizenship: asString(data.citizenship),
    employmentStatus: asString(data.employmentStatus),
    industry: asString(data.industry),
    jobRole: asString(data.jobRole),
    role: data.role === 'admin' ? 'admin' : 'user',
    status: mapUserStatus(data.status),
    cardsSuspended: Boolean(data.cardsSuspended),
    updatedAt: timestampToIso(data.updatedAt),
  };
}

function mapAccount(id: string, data: Record<string, unknown>): BankAccount {
  return {
    id,
    ownerId: typeof data.ownerId === 'string' ? data.ownerId : undefined,
    name: asString(data.name),
    accountNumber: asString(data.accountNumber),
    balance: typeof data.balance === 'number' ? data.balance : 0,
    currency: 'USD',
    category: 'asset',
    ibanOrRouting: asString(data.ibanOrRouting),
    status: asString(data.status),
    description: asString(data.description),
    order: typeof data.order === 'number' ? data.order : 0,
  };
}

function mapTransfer(id: string, data: Record<string, unknown>): TransferRecord {
  return {
    id,
    ownerId: typeof data.ownerId === 'string' ? data.ownerId : undefined,
    submittedAt: asString(data.submittedAt) || new Date().toISOString(),
    transferDate: asString(data.transferDate),
    fromAccountId: asString(data.fromAccountId),
    fromAccountName: asString(data.fromAccountName),
    fromAccountNumber: asString(data.fromAccountNumber),
    toAccountId: asString(data.toAccountId),
    toAccountName: asString(data.toAccountName),
    toAccountNumber: asString(data.toAccountNumber),
    amount: typeof data.amount === 'number' ? data.amount : 0,
    currency: 'USD',
    reference: asString(data.reference),
    status: data.status as TransferStatus,
    channelId: typeof data.channelId === 'string' ? data.channelId : undefined,
    channelLabel: typeof data.channelLabel === 'string' ? data.channelLabel : undefined,
    isInternal: Boolean(data.isInternal),
  };
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    return mapUserProfile(snap.data() as Record<string, unknown>, uid);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export function subscribeToUserProfile(
  uid: string,
  onChange: (profile: UserProfile | null) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const path = `users/${uid}`;
  return onSnapshot(
    doc(db, 'users', uid),
    (snap) => {
      if (!snap.exists()) {
        onChange(null);
        return;
      }
      onChange(mapUserProfile(snap.data() as Record<string, unknown>, uid));
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (wrapped) {
        if (onError) onError(wrapped as Error);
      }
    }
  );
}

const inFlightProfileCreates = new Map<string, Promise<UserProfile>>();

export async function createInitialUserProfile(
  user: User,
  fullNameInput?: string,
  phoneInput?: string
): Promise<UserProfile> {
  const existingPromise = inFlightProfileCreates.get(user.uid);
  if (existingPromise) {
    return existingPromise;
  }

  const path = `users/${user.uid}`;
  const rawEmail = user.email || '';
  const email = sanitizeText(rawEmail.toLowerCase(), 254);
  const derivedName =
    sanitizeText(
      fullNameInput || user.displayName || email.split('@')[0] || 'Client',
      FULL_NAME_MAX_LEN
    ) || 'Client';
  const phoneNumber = sanitizeText(phoneInput || user.phoneNumber || '', PHONE_MAX_LEN);

  const task = (async (): Promise<UserProfile> => {
    try {
      await user.getIdToken();
      const userRef = doc(db, 'users', user.uid);
      const profileData = await runTransaction(db, async (tx) => {
        const snap = await tx.get(userRef);
        if (snap.exists()) {
          return mapUserProfile(snap.data() as Record<string, unknown>, user.uid);
        }
        tx.set(userRef, {
          uid: user.uid,
          fullName: derivedName,
          preferredName: '',
          countryOfResidence: '',
          dateOfBirth: '',
          email,
          phoneNumber,
          taxIdOrPassport: '',
          homeAddress: '',
          city: '',
          postcode: '',
          citizenship: '',
          employmentStatus: '',
          industry: '',
          jobRole: '',
          role: 'user',
          status: 'active',
          cardsSuspended: false,
          updatedAt: serverTimestamp(),
        });
        return {
          uid: user.uid,
          fullName: derivedName,
          preferredName: '',
          countryOfResidence: '',
          dateOfBirth: '',
          email,
          phoneNumber,
          taxIdOrPassport: '',
          homeAddress: '',
          city: '',
          postcode: '',
          citizenship: '',
          employmentStatus: '',
          industry: '',
          jobRole: '',
          role: 'user' as const,
          status: 'active' as const,
          cardsSuspended: false,
          updatedAt: new Date().toISOString(),
        };
      });
      return profileData;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    } finally {
      inFlightProfileCreates.delete(user.uid);
    }
  })();

  inFlightProfileCreates.set(user.uid, task);
  return task;
}

const OPTIONAL_PERSONAL_INFO_KEYS: (keyof PersonalInfoInput)[] = [
  'preferredName',
  'countryOfResidence',
  'dateOfBirth',
  'phoneNumber',
  'taxIdOrPassport',
  'homeAddress',
  'city',
  'postcode',
  'citizenship',
  'employmentStatus',
  'industry',
  'jobRole',
];

function buildLegacyBackfill(existingData: Record<string, unknown> | undefined): Record<string, unknown> {
  const patch: Record<string, unknown> = {};
  if (!existingData) return patch;
  for (const key of OPTIONAL_PERSONAL_INFO_KEYS) {
    if (typeof existingData[key] !== 'string') {
      patch[key] = '';
    }
  }
  if (typeof existingData.cardsSuspended !== 'boolean') {
    patch.cardsSuspended = false;
  }
  return patch;
}

const PERSONAL_INFO_MAX_LEN: Record<keyof PersonalInfoInput, number> = {
  fullName: FULL_NAME_MAX_LEN,
  preferredName: PREFERRED_NAME_MAX_LEN,
  countryOfResidence: COUNTRY_MAX_LEN,
  dateOfBirth: DOB_MAX_LEN,
  phoneNumber: PHONE_MAX_LEN,
  taxIdOrPassport: TAX_ID_MAX_LEN,
  homeAddress: ADDRESS_MAX_LEN,
  city: CITY_MAX_LEN,
  postcode: POSTCODE_MAX_LEN,
  citizenship: CITIZENSHIP_MAX_LEN,
  employmentStatus: EMPLOYMENT_STATUS_MAX_LEN,
  industry: INDUSTRY_MAX_LEN,
  jobRole: JOB_ROLE_MAX_LEN,
};

export async function updateOwnProfile(
  uid: string,
  input: Partial<PersonalInfoInput>
): Promise<void> {
  const path = `users/${uid}`;
  try {
    const userRef = doc(db, 'users', uid);
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(userRef);
      const existingData = snap.exists() ? (snap.data() as Record<string, unknown>) : undefined;
      const patch: Record<string, unknown> = {
        ...buildLegacyBackfill(existingData),
        updatedAt: serverTimestamp(),
      };
      (Object.keys(input) as (keyof PersonalInfoInput)[]).forEach((key) => {
        const value = input[key];
        if (typeof value === 'string') {
          patch[key] = sanitizeText(value, PERSONAL_INFO_MAX_LEN[key]);
        }
      });
      if (existingData && 'dateJoined' in existingData) {
        patch.dateJoined = deleteField();
      }
      tx.update(userRef, patch);
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function syncVerifiedEmailToProfile(
  uid: string,
  verifiedEmail: string
): Promise<void> {
  const path = `users/${uid}`;
  try {
    const cleanEmail = sanitizeText(verifiedEmail.toLowerCase(), 254);
    const userRef = doc(db, 'users', uid);
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(userRef);
      if (!snap.exists()) return;
      const existingData = snap.data() as Record<string, unknown>;
      if (
        typeof existingData.email === 'string' &&
        existingData.email.toLowerCase() === cleanEmail
      ) {
        return;
      }
      const patch: Record<string, unknown> = {
        ...buildLegacyBackfill(existingData),
        email: cleanEmail,
        updatedAt: serverTimestamp(),
      };
      if ('dateJoined' in existingData) {
        patch.dateJoined = deleteField();
      }
      tx.update(userRef, patch);
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

/**
 * Atomically locks the user's account ('verification_required' + cardsSuspended: true)
 * and cancels all pending transfers ('On Hold – Security Verification Required' and 'Initiating').
 * Enforced in Firestore Security Rules as a one-way action; only verified admin can approve/unlock.
 */
export async function secureOwnAccount(uid: string): Promise<number> {
  const path = `users/${uid}`;
  try {
    const userRef = doc(db, 'users', uid);
    const userSnap = await getDoc(userRef);
    const existingData = userSnap.exists() ? (userSnap.data() as Record<string, unknown>) : undefined;

    const transfersQuery = query(
      collection(db, 'users', uid, 'transfers'),
      where('ownerId', '==', uid),
      limit(100)
    );
    const snap = await getDocs(transfersQuery);
    const pendingDocs = snap.docs.filter((d) => {
      const s = d.data().status;
      return s === 'On Hold – Security Verification Required' || s === 'Initiating';
    });

    const userPatch: Record<string, unknown> = {
      ...buildLegacyBackfill(existingData),
      status: 'verification_required',
      cardsSuspended: true,
      updatedAt: serverTimestamp(),
    };
    if (existingData && 'dateJoined' in existingData) {
      userPatch.dateJoined = deleteField();
    }

    const batch = writeBatch(db);
    for (const d of pendingDocs) {
      batch.update(doc(db, 'users', uid, 'transfers', d.id), {
        status: 'Cancelled',
        updatedAt: serverTimestamp(),
      });
    }
    batch.update(userRef, userPatch);

    await batch.commit();
    return pendingDocs.length;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function listAllUsers(): Promise<UserProfile[]> {
  const path = 'users';
  try {
    const q = query(
      collection(db, path),
      where('role', 'in', ['user', 'admin']),
      limit(200)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapUserProfile(d.data() as Record<string, unknown>, d.id))
      .sort((a, b) => (a.fullName || a.email).localeCompare(b.fullName || b.email));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminUpdateUserInfo(
  uid: string,
  fullName: string,
  phoneNumber: string
): Promise<void> {
  await adminUpdateUserProfile(uid, { fullName, phoneNumber });
}

export async function adminUpdateUserProfile(
  uid: string,
  input: Partial<PersonalInfoInput>
): Promise<void> {
  const path = `users/${uid}`;
  try {
    const userRef = doc(db, 'users', uid);
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(userRef);
      const existingData = snap.exists() ? (snap.data() as Record<string, unknown>) : undefined;
      const patch: Record<string, unknown> = {
        ...buildLegacyBackfill(existingData),
        updatedAt: serverTimestamp(),
      };
      (Object.keys(input) as (keyof PersonalInfoInput)[]).forEach((key) => {
        const value = input[key];
        if (typeof value === 'string') {
          patch[key] = sanitizeText(value, PERSONAL_INFO_MAX_LEN[key]);
        }
      });
      if (existingData && 'dateJoined' in existingData) {
        patch.dateJoined = deleteField();
      }
      tx.update(userRef, patch);
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function getUserAccounts(uid: string): Promise<BankAccount[]> {
  const path = `users/${uid}/accounts`;
  try {
    const q = query(
      collection(db, path),
      where('ownerId', '==', uid),
      limit(20)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapAccount(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

/**
 * Only callable by verified admin (enforced in Firestore Security Rules).
 * Updates an existing account balance, or initializes the account document
 * using ASSET_ACCOUNTS metadata if the user has not yet had accounts seeded.
 */
export async function adminUpdateAccountBalance(
  uid: string,
  accountId: string,
  newBalance: number
): Promise<BankAccount> {
  const path = `users/${uid}/accounts/${accountId}`;
  if (!Number.isFinite(newBalance) || newBalance < 0) {
    throw new Error('Balance must be a valid non-negative number.');
  }
  const roundedBalance = Math.round(newBalance * 100) / 100;
  const templateIndex = ASSET_ACCOUNTS.findIndex((a) => a.id === accountId);
  const template = templateIndex >= 0 ? ASSET_ACCOUNTS[templateIndex] : undefined;
  if (!template) {
    throw new Error(`Unknown account type: ${accountId}`);
  }

  try {
    const accRef = doc(db, 'users', uid, 'accounts', accountId);
    return await runTransaction(db, async (tx) => {
      const snap = await tx.get(accRef);
      if (snap.exists()) {
        tx.update(accRef, {
          balance: roundedBalance,
          updatedAt: serverTimestamp(),
        });
        return {
          ...mapAccount(accountId, snap.data() as Record<string, unknown>),
          balance: roundedBalance,
        };
      }
      const docData = {
        id: template.id,
        ownerId: uid,
        name: sanitizeText(template.name, ACCOUNT_NAME_MAX_LEN),
        accountNumber: sanitizeText(template.accountNumber, ACCOUNT_NUMBER_MAX_LEN),
        balance: roundedBalance,
        currency: 'USD' as const,
        category: 'asset' as const,
        ibanOrRouting: sanitizeText(template.ibanOrRouting, 120),
        status: sanitizeText(template.status, 100),
        description: sanitizeText(template.description, 300),
        order: templateIndex,
        updatedAt: serverTimestamp(),
      };
      tx.set(accRef, docData);
      return {
        ...template,
        ownerId: uid,
        balance: roundedBalance,
        order: templateIndex,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function adminSetUserStatus(
  uid: string,
  status: UserStatus,
  cardsSuspended?: boolean
): Promise<void> {
  const path = `users/${uid}`;
  try {
    const userRef = doc(db, 'users', uid);
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(userRef);
      const existingData = snap.exists() ? (snap.data() as Record<string, unknown>) : undefined;
      const payload: Record<string, unknown> = {
        ...buildLegacyBackfill(existingData),
        status,
        updatedAt: serverTimestamp(),
      };
      if (typeof cardsSuspended === 'boolean') {
        payload.cardsSuspended = cardsSuspended;
      } else if (status === 'active') {
        payload.cardsSuspended = false;
      } else if (status === 'verification_required') {
        payload.cardsSuspended = true;
      }
      if (existingData && 'dateJoined' in existingData) {
        payload.dateJoined = deleteField();
      }
      tx.update(userRef, payload);
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

/**
 * Seeds every account type with a strictly ZERO balance.
 * Firestore Security Rules also reject any account creation with balance != 0.
 */
export async function seedDefaultAccountsIfEmpty(uid: string): Promise<void> {
  const path = `users/${uid}/accounts`;
  try {
    const q = query(
      collection(db, path),
      where('ownerId', '==', uid),
      limit(10)
    );
    const snap = await getDocs(q);
    if (!snap.empty) return;

    const batch = writeBatch(db);
    ASSET_ACCOUNTS.forEach((acc, idx) => {
      const accRef = doc(db, 'users', uid, 'accounts', acc.id);
      batch.set(accRef, {
        id: acc.id,
        ownerId: uid,
        name: sanitizeText(acc.name, ACCOUNT_NAME_MAX_LEN),
        accountNumber: sanitizeText(acc.accountNumber, ACCOUNT_NUMBER_MAX_LEN),
        balance: 0,
        currency: 'USD',
        category: 'asset',
        ibanOrRouting: sanitizeText(acc.ibanOrRouting, 120),
        status: sanitizeText(acc.status, 100),
        description: sanitizeText(acc.description, 300),
        order: idx,
        updatedAt: serverTimestamp(),
      });
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeToUserAccounts(
  uid: string,
  onChange: (accounts: BankAccount[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const path = `users/${uid}/accounts`;
  const q = query(
    collection(db, path),
    where('ownerId', '==', uid),
    limit(20)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((d) => mapAccount(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      onChange(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError) onError(wrapped as Error);
      }
    }
  );
}

export function subscribeToUserTransfers(
  uid: string,
  onChange: (transfers: TransferRecord[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const path = `users/${uid}/transfers`;
  const q = query(
    collection(db, path),
    where('ownerId', '==', uid),
    limit(100)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((d) => mapTransfer(d.id, d.data() as Record<string, unknown>))
        .sort(
          (a, b) =>
            new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
        );
      onChange(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError) onError(wrapped as Error);
      }
    }
  );
}

export async function createTransferRecord(
  uid: string,
  record: TransferRecord
): Promise<void> {
  const path = `users/${uid}/transfers/${record.id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'transfers', record.id), {
      id: record.id,
      ownerId: uid,
      submittedAt: sanitizeText(record.submittedAt, 64),
      transferDate: sanitizeText(record.transferDate, 32),
      fromAccountId: record.fromAccountId,
      fromAccountName: sanitizeText(record.fromAccountName, ACCOUNT_NAME_MAX_LEN),
      fromAccountNumber: sanitizeText(record.fromAccountNumber, ACCOUNT_NUMBER_MAX_LEN),
      toAccountId: record.toAccountId,
      toAccountName: sanitizeText(record.toAccountName, ACCOUNT_NAME_MAX_LEN),
      toAccountNumber: sanitizeText(record.toAccountNumber, ACCOUNT_NUMBER_MAX_LEN),
      amount: Math.round(record.amount * 100) / 100,
      currency: 'USD',
      reference: sanitizeText(record.reference, REFERENCE_MAX_LEN),
      status: 'On Hold – Security Verification Required',
      channelId: sanitizeText(record.channelId || 'between-my-account', CHANNEL_ID_MAX_LEN),
      channelLabel: sanitizeText(record.channelLabel || 'Between my account', CHANNEL_LABEL_MAX_LEN),
      isInternal: Boolean(record.isInternal),
      timestamp: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateTransferStatusOnly(
  uid: string,
  transferId: string,
  newStatus: 'Initiating' | 'Cancelled' | 'Failed'
): Promise<void> {
  const path = `users/${uid}/transfers/${transferId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'transfers', transferId), {
      status: newStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

/**
 * Only callable by verified admin (enforced in Firestore Security Rules).
 * Regular users cannot alter account balances.
 */
export async function completeTransferAtomically(
  uid: string,
  transfer: TransferRecord,
  fromAccount: BankAccount,
  toAccount: BankAccount | null
): Promise<void> {
  const path = `users/${uid}/transfers/${transfer.id}`;
  try {
    const batch = writeBatch(db);
    const nextFromBalance = Math.round((fromAccount.balance - transfer.amount) * 100) / 100;

    batch.update(doc(db, 'users', uid, 'accounts', fromAccount.id), {
      balance: nextFromBalance,
      updatedAt: serverTimestamp(),
    });

    if (transfer.isInternal && toAccount) {
      const nextToBalance = Math.round((toAccount.balance + transfer.amount) * 100) / 100;
      batch.update(doc(db, 'users', uid, 'accounts', toAccount.id), {
        balance: nextToBalance,
        updatedAt: serverTimestamp(),
      });
    }

    batch.update(doc(db, 'users', uid, 'transfers', transfer.id), {
      status: 'Completed',
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
