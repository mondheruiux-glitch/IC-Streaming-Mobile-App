import { initializeApp } from "firebase/app";
import { GoogleAuthProvider, getAuth, type User } from "firebase/auth";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  initializeFirestore,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Firestore,
  type Timestamp,
} from "firebase/firestore";

// Firebase web config comes from VITE_FIREBASE_* environment variables
// (see .env.example), so no config file is committed to the repository.
const firebaseConfig = {
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID as string,
  appId: import.meta.env.VITE_FIREBASE_APP_ID as string,
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY as string,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string,
  firestoreDatabaseId: import.meta.env.VITE_FIREBASE_FIRESTORE_DATABASE_ID as string,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string,
  measurementId: (import.meta.env.VITE_FIREBASE_MEASUREMENT_ID as string) || "",
};

const app = initializeApp(firebaseConfig);

function createFirestoreInstance(): Firestore {
  if (typeof window === "undefined") {
    return getFirestore(app, firebaseConfig.firestoreDatabaseId);
  }
  try {
    return initializeFirestore(
      app,
      {
        experimentalForceLongPolling: true,
        experimentalLongPollingOptions: { timeoutSeconds: 8 },
      },
      firebaseConfig.firestoreDatabaseId
    );
  } catch {
    return getFirestore(app, firebaseConfig.firestoreDatabaseId);
  }
}

export const db = createFirestoreInstance();
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

export enum OperationType {
  CREATE = "create",
  UPDATE = "update",
  DELETE = "delete",
  LIST = "list",
  GET = "get",
  WRITE = "write",
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error("Firestore Error: ", JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function warmFirestoreBackend(): Promise<void> {
  if (typeof fetch !== "function") return;
  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), 5000) : null;
  try {
    const endpoint = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
      firebaseConfig.projectId
    )}/databases/${encodeURIComponent(
      firebaseConfig.firestoreDatabaseId
    )}/documents/test/connection?key=${encodeURIComponent(firebaseConfig.apiKey)}`;
    await fetch(endpoint, {
      method: "GET",
      cache: "no-store",
      signal: controller?.signal,
    });
  } catch {
    // Ignore warm-up failures; getDocFromServer below performs the authoritative SDK check.
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function testConnection() {
  if (typeof window === "undefined") return;
  if (typeof navigator !== "undefined" && navigator.onLine === false) return;

  await warmFirestoreBackend();

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      await getDocFromServer(doc(db, "test", "connection"));
      return;
    } catch (error) {
      const isOfflineErr =
        error instanceof Error && error.message.includes("the client is offline");
      if (!isOfflineErr) {
        return;
      }
      if (attempt === 0) {
        await new Promise((resolve) => setTimeout(resolve, 800));
        continue;
      }
      console.error("Please check your Firebase configuration.");
    }
  }
}

void testConnection();

export async function syncUserProfile(
  user: User,
  options: {
    rememberMe: boolean;
    provider: "google" | "password";
    displayNameOverride?: string;
  }
): Promise<void> {
  if (!user.emailVerified || !user.email) {
    return;
  }

  const uidPattern = /^[a-zA-Z0-9_-]+$/;
  if (!uidPattern.test(user.uid) || user.uid.length > 128) {
    return;
  }

  const rawName =
    options.displayNameOverride?.trim() ||
    user.displayName?.trim() ||
    user.email.split("@")[0] ||
    "Member";
  const displayName = rawName.slice(0, 80);
  const email = user.email.trim().slice(0, 254);

  if (displayName.length < 1 || email.length < 3) {
    return;
  }

  const docPath = `users/${user.uid}`;
  const userRef = doc(db, "users", user.uid);

  let existsAlready = false;
  try {
    const snap = await getDoc(userRef);
    existsAlready = snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, docPath);
  }

  if (existsAlready) {
    try {
      await updateDoc(userRef, {
        displayName,
        rememberMe: Boolean(options.rememberMe),
        provider: options.provider,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, docPath);
    }
  } else {
    try {
      await setDoc(userRef, {
        uid: user.uid,
        displayName,
        email,
        rememberMe: Boolean(options.rememberMe),
        provider: options.provider,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, docPath);
    }
  }
}

export type DonationFrequency = "monthly" | "one-time";
export type DonationCurrency = "GBP" | "USD" | "EUR";

export interface DonationPledgeRecord {
  id: string;
  uid: string;
  frequency: DonationFrequency;
  currency: DonationCurrency;
  amount: number;
  giftAid: boolean;
  giftAidBonus: number;
  referenceCode: string;
  note: string;
  status: "pledged";
  createdAtMs: number;
}

const VALID_ID_RE = /^[a-zA-Z0-9_-]+$/;

function generateReferenceCode(): string {
  const year = new Date().getFullYear();
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, "X");
  return `IC-${year}-${suffix}`;
}

export async function saveDonationPledge(
  user: User,
  input: {
    frequency: DonationFrequency;
    currency: DonationCurrency;
    amount: number;
    giftAid: boolean;
    note?: string;
  }
): Promise<DonationPledgeRecord> {
  if (!user.emailVerified || !VALID_ID_RE.test(user.uid) || user.uid.length > 128) {
    throw new Error("A verified member account is required to save your pledge.");
  }

  const roundedAmount = Math.round(Number(input.amount) * 100) / 100;
  if (!Number.isFinite(roundedAmount) || roundedAmount < 1 || roundedAmount > 100000) {
    throw new Error("Please enter an amount between 1 and 100,000.");
  }

  const giftAidEligible = input.currency === "GBP" && Boolean(input.giftAid);
  const giftAidBonus = giftAidEligible ? Math.round(roundedAmount * 0.25 * 100) / 100 : 0;
  const note = (input.note ?? "").trim().slice(0, 280);
  const id = `plg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const referenceCode = generateReferenceCode();
  const docPath = `users/${user.uid}/pledges/${id}`;

  try {
    await setDoc(doc(db, "users", user.uid, "pledges", id), {
      id,
      uid: user.uid,
      frequency: input.frequency,
      currency: input.currency,
      amount: roundedAmount,
      giftAid: giftAidEligible,
      giftAidBonus,
      referenceCode,
      note,
      status: "pledged",
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }

  return {
    id,
    uid: user.uid,
    frequency: input.frequency,
    currency: input.currency,
    amount: roundedAmount,
    giftAid: giftAidEligible,
    giftAidBonus,
    referenceCode,
    note,
    status: "pledged",
    createdAtMs: Date.now(),
  };
}

export async function fetchUserPledges(user: User): Promise<DonationPledgeRecord[]> {
  if (!user.emailVerified || !VALID_ID_RE.test(user.uid) || user.uid.length > 128) {
    return [];
  }

  const listPath = `users/${user.uid}/pledges`;
  try {
    const q = query(
      collection(db, "users", user.uid, "pledges"),
      where("uid", "==", user.uid),
      limit(25)
    );
    const snapshot = await getDocs(q);
    const records: DonationPledgeRecord[] = snapshot.docs.map((snap) => {
      const data = snap.data();
      const ts = data.createdAt as Timestamp | undefined;
      return {
        id: String(data.id || snap.id),
        uid: String(data.uid || user.uid),
        frequency: data.frequency === "monthly" ? "monthly" : "one-time",
        currency: data.currency === "USD" || data.currency === "EUR" ? data.currency : "GBP",
        amount: typeof data.amount === "number" ? data.amount : 0,
        giftAid: Boolean(data.giftAid),
        giftAidBonus: typeof data.giftAidBonus === "number" ? data.giftAidBonus : 0,
        referenceCode: String(data.referenceCode || "IC-PLEDGE"),
        note: typeof data.note === "string" ? data.note : "",
        status: "pledged",
        createdAtMs: ts && typeof ts.toMillis === "function" ? ts.toMillis() : Date.now(),
      };
    });
    return records.sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, listPath);
  }
}

export async function deleteUserPledge(user: User, pledgeId: string): Promise<void> {
  if (
    !user.emailVerified ||
    !VALID_ID_RE.test(user.uid) ||
    !VALID_ID_RE.test(pledgeId) ||
    pledgeId.length > 128
  ) {
    return;
  }

  const docPath = `users/${user.uid}/pledges/${pledgeId}`;
  try {
    await deleteDoc(doc(db, "users", user.uid, "pledges", pledgeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}
