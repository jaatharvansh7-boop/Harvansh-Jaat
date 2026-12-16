import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  DEFAULT_COMMISSION_CONFIG,
  INITIAL_LEDGER,
  INITIAL_ORDERS,
  INITIAL_PARTNERS,
} from '../data/catalog';
import {
  connectCustomFirestore,
  disconnectCustomFirestore,
  pullStateFromFirestore,
  pushStateToFirestore,
} from '../services/firebaseSync';
import {
  CommissionConfig,
  CommissionLedgerEntry,
  FeeLineItem,
  FirebaseCustomConfig,
  OrderStatus,
  PartnerAccount,
  PaymentStatus,
  ServiceOrder,
  ServiceType,
  UploadedAttachment,
} from '../types/app';

const STORAGE_KEYS = {
  orders: 'cp_hf_orders_v1',
  commissions: 'cp_hf_commissions_v1',
  ledger: 'cp_hf_ledger_v1',
  partners: 'cp_hf_partners_v1',
  firebaseConfig: 'cp_hf_firebase_cfg_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export interface CreateOrderInput {
  serviceType: ServiceType;
  serviceTitle: string;
  serviceTitleHi: string;
  customerName: string;
  customerPhone: string;
  summary: string;
  details: Record<string, string | number | boolean>;
  grossAmount: number;
  feeBreakdown: FeeLineItem[];
  attachments?: UploadedAttachment[];
}

interface AppStoreContextValue {
  orders: ServiceOrder[];
  commissionConfig: CommissionConfig;
  ledger: CommissionLedgerEntry[];
  partners: PartnerAccount[];
  firebaseConfig: FirebaseCustomConfig | null;
  firebaseConnected: boolean;
  firebaseSyncing: boolean;
  firebaseMessage: string | null;
  createOrder: (input: CreateOrderInput) => ServiceOrder;
  updateOrderProgress: (params: {
    orderId: string;
    status: OrderStatus;
    paymentStatus?: PaymentStatus;
    partnerId?: string;
    partnerName?: string;
    partnerNotes?: string;
  }) => void;
  updateCommissionConfig: (next: CommissionConfig) => void;
  connectFirebase: (config: FirebaseCustomConfig) => Promise<void>;
  disconnectFirebase: () => Promise<void>;
  syncPushToFirebase: () => Promise<void>;
  syncPullFromFirebase: () => Promise<void>;
  resetDemoData: () => void;
}

const AppStoreContext = createContext<AppStoreContextValue | null>(null);

export const AppStoreProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [orders, setOrders] = useState<ServiceOrder[]>(() =>
    readStorage(STORAGE_KEYS.orders, INITIAL_ORDERS)
  );
  const [commissionConfig, setCommissionConfig] = useState<CommissionConfig>(
    () => readStorage(STORAGE_KEYS.commissions, DEFAULT_COMMISSION_CONFIG)
  );
  const [ledger, setLedger] = useState<CommissionLedgerEntry[]>(() =>
    readStorage(STORAGE_KEYS.ledger, INITIAL_LEDGER)
  );
  const [partners, setPartners] = useState<PartnerAccount[]>(() =>
    readStorage(STORAGE_KEYS.partners, INITIAL_PARTNERS)
  );
  const [firebaseConfig, setFirebaseConfig] =
    useState<FirebaseCustomConfig | null>(() =>
      readStorage(STORAGE_KEYS.firebaseConfig, null)
    );
  const [firebaseConnected, setFirebaseConnected] = useState(false);
  const [firebaseSyncing, setFirebaseSyncing] = useState(false);
  const [firebaseMessage, setFirebaseMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
    } catch {
      // Ignore storage quota overflow if large attachment previews exist
    }
  }, [orders]);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEYS.commissions,
      JSON.stringify(commissionConfig)
    );
  }, [commissionConfig]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ledger, JSON.stringify(ledger));
  }, [ledger]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.partners, JSON.stringify(partners));
  }, [partners]);

  useEffect(() => {
    if (firebaseConfig) {
      localStorage.setItem(
        STORAGE_KEYS.firebaseConfig,
        JSON.stringify(firebaseConfig)
      );
    } else {
      localStorage.removeItem(STORAGE_KEYS.firebaseConfig);
    }
  }, [firebaseConfig]);

  const createOrder = (input: CreateOrderInput): ServiceOrder => {
    const now = new Date().toISOString();
    const numericSuffix = 2405 + orders.length;
    const orderCode = `CP-${numericSuffix}`;
    const newOrder: ServiceOrder = {
      id: `ord_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      orderCode,
      serviceType: input.serviceType,
      serviceTitle: input.serviceTitle,
      serviceTitleHi: input.serviceTitleHi,
      customerName: input.customerName.trim(),
      customerPhone: input.customerPhone.trim(),
      summary: input.summary,
      details: input.details,
      grossAmount: Math.round(input.grossAmount),
      feeBreakdown: input.feeBreakdown,
      status: 'Pending',
      paymentStatus: 'Unpaid',
      commissionSettled: false,
      attachments: input.attachments || [],
      createdAt: now,
      updatedAt: now,
    };
    setOrders((prev) => [newOrder, ...prev]);
    return newOrder;
  };

  const updateOrderProgress: AppStoreContextValue['updateOrderProgress'] = ({
    orderId,
    status,
    paymentStatus,
    partnerId,
    partnerName,
    partnerNotes,
  }) => {
    const targetOrder = orders.find((o) => o.id === orderId);
    if (!targetOrder) return;

    const now = new Date().toISOString();
    const nextPayment = paymentStatus ?? targetOrder.paymentStatus;
    const resolvedPartnerId =
      partnerId || targetOrder.assignedPartnerId || 'admin_desk';
    const resolvedPartnerName =
      partnerName || targetOrder.assignedPartnerName || 'Court Parisar Admin Desk';

    let commissionSettled = targetOrder.commissionSettled;
    let commissionAmount = targetOrder.commissionAmount;
    let netPartnerEarning = targetOrder.netPartnerEarning;
    let newLedgerEntry: CommissionLedgerEntry | null = null;

    // Deduct platform commission (₹5 to ₹10) once upon payment confirmation
    if (nextPayment === 'Paid' && !targetOrder.commissionSettled) {
      const configured = commissionConfig[targetOrder.serviceType];
      const clampedCommission = Math.min(10, Math.max(5, Math.round(configured)));
      const net = Math.max(0, targetOrder.grossAmount - clampedCommission);
      commissionSettled = true;
      commissionAmount = clampedCommission;
      netPartnerEarning = net;

      newLedgerEntry = {
        id: `led_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        orderId: targetOrder.id,
        orderCode: targetOrder.orderCode,
        serviceType: targetOrder.serviceType,
        serviceTitle: targetOrder.serviceTitle,
        partnerId: resolvedPartnerId,
        partnerName: resolvedPartnerName,
        grossAmount: targetOrder.grossAmount,
        commissionAmount: clampedCommission,
        netEarning: net,
        recordedAt: now,
      };
    }

    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId
          ? {
              ...order,
              status,
              paymentStatus: nextPayment,
              assignedPartnerId: resolvedPartnerId,
              assignedPartnerName: resolvedPartnerName,
              partnerNotes:
                partnerNotes !== undefined ? partnerNotes : order.partnerNotes,
              commissionSettled,
              commissionAmount,
              netPartnerEarning,
              updatedAt: now,
            }
          : order
      )
    );

    if (newLedgerEntry) {
      const entryToInsert = newLedgerEntry;
      setLedger((prev) => {
        if (prev.some((e) => e.orderId === entryToInsert.orderId)) {
          return prev;
        }
        return [entryToInsert, ...prev];
      });
    }
  };

  const updateCommissionConfig = (next: CommissionConfig) => {
    const clamped: CommissionConfig = {
      estamp: Math.min(10, Math.max(5, Math.round(next.estamp))),
      typing: Math.min(10, Math.max(5, Math.round(next.typing))),
      notary: Math.min(10, Math.max(5, Math.round(next.notary))),
      emitra: Math.min(10, Math.max(5, Math.round(next.emitra))),
    };
    setCommissionConfig(clamped);
  };

  const connectFirebase = async (config: FirebaseCustomConfig) => {
    setFirebaseSyncing(true);
    setFirebaseMessage(null);
    try {
      await connectCustomFirestore(config);
      setFirebaseConfig(config);
      setFirebaseConnected(true);
      setFirebaseMessage(`Connected to project "${config.projectId}".`);
    } catch (err) {
      setFirebaseConnected(false);
      setFirebaseMessage(
        err instanceof Error ? err.message : 'Failed to connect Firestore.'
      );
      throw err;
    } finally {
      setFirebaseSyncing(false);
    }
  };

  const disconnectFirebase = async () => {
    setFirebaseSyncing(true);
    try {
      await disconnectCustomFirestore();
      setFirebaseConnected(false);
      setFirebaseConfig(null);
      setFirebaseMessage('Disconnected from Firebase Firestore.');
    } finally {
      setFirebaseSyncing(false);
    }
  };

  const syncPushToFirebase = async () => {
    setFirebaseSyncing(true);
    setFirebaseMessage(null);
    try {
      await pushStateToFirestore({
        orders,
        ledger,
        partners,
        commissionConfig,
      });
      setFirebaseMessage(
        `Synced ${orders.length} orders & ${ledger.length} ledger records to Firestore.`
      );
    } catch (err) {
      setFirebaseMessage(
        err instanceof Error ? err.message : 'Cloud push failed.'
      );
    } finally {
      setFirebaseSyncing(false);
    }
  };

  const syncPullFromFirebase = async () => {
    setFirebaseSyncing(true);
    setFirebaseMessage(null);
    try {
      const data = await pullStateFromFirestore();
      if (data.orders.length > 0) setOrders(data.orders);
      if (data.ledger.length > 0) setLedger(data.ledger);
      if (data.partners.length > 0) setPartners(data.partners);
      if (data.commissionConfig) setCommissionConfig(data.commissionConfig);
      setFirebaseMessage(
        `Pulled ${data.orders.length} orders & ${data.ledger.length} ledger records from Firestore.`
      );
    } catch (err) {
      setFirebaseMessage(
        err instanceof Error ? err.message : 'Cloud pull failed.'
      );
    } finally {
      setFirebaseSyncing(false);
    }
  };

  const resetDemoData = () => {
    setOrders(INITIAL_ORDERS);
    setCommissionConfig(DEFAULT_COMMISSION_CONFIG);
    setLedger(INITIAL_LEDGER);
    setPartners(INITIAL_PARTNERS);
  };

  return (
    <AppStoreContext.Provider
      value={{
        orders,
        commissionConfig,
        ledger,
        partners,
        firebaseConfig,
        firebaseConnected,
        firebaseSyncing,
        firebaseMessage,
        createOrder,
        updateOrderProgress,
        updateCommissionConfig,
        connectFirebase,
        disconnectFirebase,
        syncPushToFirebase,
        syncPullFromFirebase,
        resetDemoData,
      }}
    >
      {children}
    </AppStoreContext.Provider>
  );
};

export function useAppStore(): AppStoreContextValue {
  const ctx = useContext(AppStoreContext);
  if (!ctx) {
    throw new Error('useAppStore must be used inside AppStoreProvider');
  }
  return ctx;
}
