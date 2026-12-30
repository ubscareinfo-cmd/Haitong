import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  createUserWithEmailAndPassword,
  EmailAuthProvider,
  onAuthStateChanged,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updatePassword,
  updateProfile,
  User,
  verifyBeforeUpdateEmail,
} from 'firebase/auth';
import { auth, googleProvider } from '../firebase';
import { UserProfile } from '../types';
import {
  createInitialUserProfile,
  secureOwnAccount,
  subscribeToUserProfile,
  syncVerifiedEmailToProfile,
} from '../lib/firestoreService';
import { isVerifiedAdminEmail, sanitizeText, FULL_NAME_MAX_LEN } from '../lib/validation';

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  authReady: boolean;
  profileLoading: boolean;
  emailVerified: boolean;
  isAdmin: boolean;
  isDeactivated: boolean;
  isVerificationRequired: boolean;
  isGoogleOnlyUser: boolean;
  signUpWithEmail: (
    fullName: string,
    email: string,
    phoneNumber: string,
    password: string
  ) => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  sendVerificationEmail: () => Promise<void>;
  refreshAuthUser: () => Promise<boolean>;
  sendResetPasswordEmail: (email: string) => Promise<void>;
  changePasswordWithReauth: (currentPassword: string, newPassword: string) => Promise<void>;
  requestEmailChange: (newEmail: string, currentPassword?: string) => Promise<void>;
  secureAccount: () => Promise<{ cancelledTransfers: number; resetEmailSent: boolean }>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  const [emailVerifiedState, setEmailVerifiedState] = useState(false);
  const explicitAuthInFlightRef = useRef(false);
  const lastSyncedEmailRef = useRef<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setEmailVerifiedState(Boolean(firebaseUser?.emailVerified));
      setAuthReady(true);
      if (!firebaseUser) {
        setProfile(null);
        setProfileLoading(false);
      }
    });
    return unsubscribe;
  }, []);

  const uid = user?.uid ?? null;

  useEffect(() => {
    if (!authReady || !uid) return;
    setProfileLoading(true);

    let cancelled = false;
    const unsubscribe = subscribeToUserProfile(
      uid,
      async (nextProfile) => {
        if (cancelled) return;
        if (!nextProfile) {
          if (explicitAuthInFlightRef.current) {
            return;
          }
          const currentUser = auth.currentUser;
          if (!currentUser) {
            setProfile(null);
            setProfileLoading(false);
            return;
          }
          try {
            const created = await createInitialUserProfile(currentUser);
            if (!cancelled) {
              setProfile(created);
              setProfileLoading(false);
            }
          } catch {
            if (!cancelled) {
              setProfile(null);
              setProfileLoading(false);
            }
          }
          return;
        }
        setProfile(nextProfile);
        setProfileLoading(false);
      },
      () => {
        if (!cancelled) {
          setProfileLoading(false);
        }
      }
    );

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [authReady, uid]);

  // Once a user verifies a new email via verifyBeforeUpdateEmail and refreshes/signs back in,
  // sync the verified Auth email into their Firestore profile document.
  const authEmail = user?.email ?? null;
  const profileEmail = profile?.email ?? null;
  const profileStatus = profile?.status ?? null;
  useEffect(() => {
    if (
      !authReady ||
      !uid ||
      !authEmail ||
      !profileEmail ||
      !emailVerifiedState ||
      profileStatus !== 'active'
    ) {
      return;
    }
    const normalizedAuth = authEmail.toLowerCase();
    const normalizedProfile = profileEmail.toLowerCase();
    if (normalizedAuth === normalizedProfile) {
      lastSyncedEmailRef.current = normalizedAuth;
      return;
    }
    const syncKey = `${uid}:${normalizedAuth}`;
    if (lastSyncedEmailRef.current === syncKey) return;
    lastSyncedEmailRef.current = syncKey;
    void syncVerifiedEmailToProfile(uid, authEmail).catch(() => {
      lastSyncedEmailRef.current = null;
    });
  }, [authReady, uid, authEmail, profileEmail, emailVerifiedState, profileStatus]);

  const signUpWithEmail = useCallback(
    async (fullName: string, email: string, phoneNumber: string, password: string) => {
      explicitAuthInFlightRef.current = true;
      try {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        const cleanName = sanitizeText(fullName, FULL_NAME_MAX_LEN);
        await updateProfile(cred.user, { displayName: cleanName });
        await cred.user.getIdToken(true);
        const createdProfile = await createInitialUserProfile(cred.user, cleanName, phoneNumber);
        setProfile(createdProfile);
        setProfileLoading(false);
        setEmailVerifiedState(cred.user.emailVerified);
        await sendEmailVerification(cred.user);
      } finally {
        explicitAuthInFlightRef.current = false;
      }
    },
    []
  );

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    await reload(cred.user);
    await cred.user.getIdToken(true);
    setUser(auth.currentUser);
    setEmailVerifiedState(Boolean(auth.currentUser?.emailVerified));
  }, []);

  const signInWithGoogle = useCallback(async () => {
    explicitAuthInFlightRef.current = true;
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      await cred.user.getIdToken(true);
      const createdOrExisting = await createInitialUserProfile(cred.user);
      setProfile(createdOrExisting);
      setProfileLoading(false);
      setEmailVerifiedState(cred.user.emailVerified);
    } finally {
      explicitAuthInFlightRef.current = false;
    }
  }, []);

  const sendVerificationEmail = useCallback(async () => {
    if (!auth.currentUser) {
      throw new Error('You must be signed in to request a verification email.');
    }
    await sendEmailVerification(auth.currentUser);
  }, []);

  const refreshAuthUser = useCallback(async (): Promise<boolean> => {
    if (!auth.currentUser) return false;
    await reload(auth.currentUser);
    await auth.currentUser.getIdToken(true);
    const verified = Boolean(auth.currentUser.emailVerified);
    setEmailVerifiedState(verified);
    return verified;
  }, []);

  const sendResetPasswordEmail = useCallback(async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  }, []);

  const changePasswordWithReauth = useCallback(
    async (currentPassword: string, newPassword: string) => {
      const currentUser = auth.currentUser;
      if (!currentUser || !currentUser.email) {
        throw new Error('You must be signed in with an email and password account.');
      }
      const credential = EmailAuthProvider.credential(currentUser.email, currentPassword);
      await reauthenticateWithCredential(currentUser, credential);
      await updatePassword(currentUser, newPassword);
    },
    []
  );

  const requestEmailChange = useCallback(
    async (newEmail: string, currentPassword?: string) => {
      const currentUser = auth.currentUser;
      if (!currentUser) {
        throw new Error('You must be signed in to update your email address.');
      }
      const hasPasswordProvider = currentUser.providerData.some((p) => p.providerId === 'password');
      const hasGoogleProvider = currentUser.providerData.some((p) => p.providerId === 'google.com');

      if (hasPasswordProvider) {
        if (!currentPassword) {
          throw new Error('Please enter your current password to verify the email change.');
        }
        if (!currentUser.email) {
          throw new Error('Unable to verify your current email address.');
        }
        const credential = EmailAuthProvider.credential(currentUser.email, currentPassword);
        await reauthenticateWithCredential(currentUser, credential);
      } else if (hasGoogleProvider) {
        await reauthenticateWithPopup(currentUser, googleProvider);
      }

      await verifyBeforeUpdateEmail(currentUser, newEmail.trim());
    },
    []
  );

  const secureAccount = useCallback(async () => {
    const currentUser = auth.currentUser;
    if (!currentUser) {
      throw new Error('You must be signed in to secure your account.');
    }
    const cancelledTransfers = await secureOwnAccount(currentUser.uid);

    let resetEmailSent = false;
    const hasPasswordProvider = currentUser.providerData.some((p) => p.providerId === 'password');
    if (hasPasswordProvider && currentUser.email) {
      try {
        await sendPasswordResetEmail(auth, currentUser.email);
        resetEmailSent = true;
      } catch {
        // Account is already locked and pending transfers cancelled; continue signing out.
      }
    }

    await signOut(auth);
    setProfile(null);
    setEmailVerifiedState(false);
    return { cancelledTransfers, resetEmailSent };
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
    setProfile(null);
    setEmailVerifiedState(false);
  }, []);

  const isAdmin = isVerifiedAdminEmail(user?.email, emailVerifiedState);
  const isDeactivated = Boolean(profile && profile.status === 'deactivated');
  const isVerificationRequired = Boolean(profile && profile.status === 'verification_required');
  const isGoogleOnlyUser = Boolean(
    user &&
      user.providerData.some((p) => p.providerId === 'google.com') &&
      !user.providerData.some((p) => p.providerId === 'password')
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        authReady,
        profileLoading,
        emailVerified: emailVerifiedState,
        isAdmin,
        isDeactivated,
        isVerificationRequired,
        isGoogleOnlyUser,
        signUpWithEmail,
        signInWithEmail,
        signInWithGoogle,
        sendVerificationEmail,
        refreshAuthUser,
        sendResetPasswordEmail,
        changePasswordWithReauth,
        requestEmailChange,
        secureAccount,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
