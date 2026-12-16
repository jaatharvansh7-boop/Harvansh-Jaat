import { deleteApp, getApps, initializeApp, FirebaseApp } from 'firebase/app';
import {
  collection,
  doc,
  getDocs,
  getFirestore,
  setDoc,
  writeBatch,
  Firestore,
} from 'firebase/firestore';
import {
  CommissionConfig,
  CommissionLedgerEntry,
  FirebaseCustomConfig,
  PartnerAccount,
  ServiceOrder,
} from '../types/app';

const APP_NAME = 'court-parisar-cloud-sync';

let activeApp: FirebaseApp | null = null;
let activeDb: Firestore | null = null;

export function parseFirebaseConfigInput(raw: string): FirebaseCustomConfig {
  let cleaned = raw.trim();
  // Allow users to paste JS snippet like `const firebaseConfig = { ... };`
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    cleaned = cleaned.slice(firstBrace, lastBrace + 1);
  }
  // Convert unquoted JS keys to valid JSON keys if needed
  const jsonReady = cleaned
    .replace(/([{,]\s*)([a-zA-Z0-9_]+)\s*:/g, '$1"$2":')
    .replace(/'/g, '"')
    .replace(/,\s*}/g, '}');

  const parsed = JSON.parse(jsonReady) as Partial<FirebaseCustomConfig>;
  if (!parsed.apiKey || !parsed.projectId || !parsed.appId) {
    throw new Error(
      'Config must include apiKey, projectId, and appId.'
    );
  }
  return {
    apiKey: parsed.apiKey,
    authDomain: parsed.authDomain || `${parsed.projectId}.firebaseapp.com`,
    projectId: parsed.projectId,
    storageBucket: parsed.storageBucket,
    messagingSenderId: parsed.messagingSenderId,
    appId: parsed.appId,
  };
}

export async function connectCustomFirestore(
  config: FirebaseCustomConfig
): Promise<Firestore> {
  const existing = getApps().find((a) => a.name === APP_NAME);
  if (existing) {
    await deleteApp(existing);
    activeApp = null;
    activeDb = null;
  }
  activeApp = initializeApp(config, APP_NAME);
  activeDb = getFirestore(activeApp);

  // Test read access to verify connectivity & rules
  await getDocs(collection(activeDb, 'cp_settings'));
  return activeDb;
}

export async function disconnectCustomFirestore(): Promise<void> {
  const existing = getApps().find((a) => a.name === APP_NAME);
  if (existing) {
    await deleteApp(existing);
  }
  activeApp = null;
  activeDb = null;
}

export async function pushStateToFirestore(payload: {
  orders: ServiceOrder[];
  ledger: CommissionLedgerEntry[];
  partners: PartnerAccount[];
  commissionConfig: CommissionConfig;
}): Promise<void> {
  if (!activeDb) {
    throw new Error('Firestore is not connected.');
  }
  const db = activeDb;
  await setDoc(doc(db, 'cp_settings', 'commissions'), {
    ...payload.commissionConfig,
    updatedAt: new Date().toISOString(),
  });

  const batch = writeBatch(db);
  for (const order of payload.orders) {
    // Strip heavy base64 previews if close to 1MB Firestore limit
    const safeAttachments = order.attachments.map((att) => ({
      id: att.id,
      name: att.name,
      sizeLabel: att.sizeLabel,
      mimeType: att.mimeType,
    }));
    batch.set(doc(db, 'cp_orders', order.id), {
      ...order,
      attachments: safeAttachments,
    });
  }
  for (const entry of payload.ledger) {
    batch.set(doc(db, 'cp_ledger', entry.id), entry);
  }
  for (const partner of payload.partners) {
    batch.set(doc(db, 'cp_partners', partner.id), partner);
  }
  await batch.commit();
}

export async function pullStateFromFirestore(): Promise<{
  orders: ServiceOrder[];
  ledger: CommissionLedgerEntry[];
  partners: PartnerAccount[];
  commissionConfig: CommissionConfig | null;
}> {
  if (!activeDb) {
    throw new Error('Firestore is not connected.');
  }
  const db = activeDb;
  const [ordersSnap, ledgerSnap, partnersSnap, settingsSnap] = await Promise.all([
    getDocs(collection(db, 'cp_orders')),
    getDocs(collection(db, 'cp_ledger')),
    getDocs(collection(db, 'cp_partners')),
    getDocs(collection(db, 'cp_settings')),
  ]);

  const orders = ordersSnap.docs.map((d) => d.data() as ServiceOrder);
  const ledger = ledgerSnap.docs.map((d) => d.data() as CommissionLedgerEntry);
  const partners = partnersSnap.docs.map((d) => d.data() as PartnerAccount);

  let commissionConfig: CommissionConfig | null = null;
  const commDoc = settingsSnap.docs.find((d) => d.id === 'commissions');
  if (commDoc) {
    const data = commDoc.data() as Partial<CommissionConfig>;
    if (
      typeof data.estamp === 'number' &&
      typeof data.typing === 'number' &&
      typeof data.notary === 'number' &&
      typeof data.emitra === 'number'
    ) {
      commissionConfig = {
        estamp: data.estamp,
        typing: data.typing,
        notary: data.notary,
        emitra: data.emitra,
      };
    }
  }

  return { orders, ledger, partners, commissionConfig };
}
