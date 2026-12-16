import React, { useMemo, useState } from 'react';
import {
  Cloud,
  CloudOff,
  Download,
  Lock,
  RefreshCw,
  RotateCcw,
  Sliders,
} from 'lucide-react';
import { useAppStore } from '../../context/AppStoreContext';
import { SERVICE_TYPE_LABELS } from '../../data/catalog';
import { parseFirebaseConfigInput } from '../../services/firebaseSync';
import { OrderStatus, ServiceType } from '../../types/app';
import {
  formatDateTime,
  formatINR,
  OrderStatusDisplay,
  PaymentStatusDisplay,
} from '../SharedUI';

const ADMIN_PIN = '7777';

export const SuperAdminView: React.FC = () => {
  const {
    orders,
    commissionConfig,
    ledger,
    partners,
    firebaseConfig,
    firebaseConnected,
    firebaseSyncing,
    firebaseMessage,
    updateCommissionConfig,
    updateOrderProgress,
    connectFirebase,
    disconnectFirebase,
    syncPushToFirebase,
    syncPullFromFirebase,
    resetDemoData,
  } = useAppStore();

  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<
    'orders' | 'commissions' | 'ledger' | 'cloud'
  >('orders');

  const [firebaseText, setFirebaseText] = useState(() =>
    firebaseConfig ? JSON.stringify(firebaseConfig, null, 2) : ''
  );
  const [cloudError, setCloudError] = useState<string | null>(null);

  const totals = useMemo(() => {
    const gross = ledger.reduce((s, e) => s + e.grossAmount, 0);
    const commission = ledger.reduce((s, e) => s + e.commissionAmount, 0);
    const net = ledger.reduce((s, e) => s + e.netEarning, 0);
    return {
      totalOrders: orders.length,
      paidOrders: orders.filter((o) => o.paymentStatus === 'Paid').length,
      gross,
      commission,
      net,
    };
  }, [orders, ledger]);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === ADMIN_PIN) {
      setUnlocked(true);
      setPinError(null);
    } else {
      setPinError('Incorrect Owner PIN. Default demo PIN is 7777.');
    }
  };

  const handleCommissionChange = (type: ServiceType, value: number) => {
    const clamped = Math.min(10, Math.max(5, Math.round(value)));
    updateCommissionConfig({
      ...commissionConfig,
      [type]: clamped,
    });
  };

  const downloadFile = (filename: string, content: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportJSON = () => {
    const backup = {
      exportedAt: new Date().toISOString(),
      owner: 'Harvansh Faujdar — Court Parisar Service Center',
      commissionConfig,
      partners,
      orders,
      commissionLedger: ledger,
    };
    downloadFile(
      `court-parisar-backup-${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(backup, null, 2),
      'application/json'
    );
  };

  const handleExportCSV = () => {
    const escapeCsv = (val: string | number | undefined) => {
      const str = String(val ?? '');
      return `"${str.replace(/"/g, '""')}"`;
    };
    const headers = [
      'OrderCode',
      'ServiceType',
      'ServiceTitle',
      'CustomerName',
      'CustomerPhone',
      'Status',
      'PaymentStatus',
      'GrossAmount',
      'PlatformCommission',
      'PartnerNetEarning',
      'AssignedPartner',
      'CreatedAt',
    ];
    const rows = orders.map((o) =>
      [
        o.orderCode,
        o.serviceType,
        o.serviceTitle,
        o.customerName,
        o.customerPhone,
        o.status,
        o.paymentStatus,
        o.grossAmount,
        o.commissionAmount ?? 0,
        o.netPartnerEarning ?? 0,
        o.assignedPartnerName ?? 'Unassigned',
        o.createdAt,
      ]
        .map(escapeCsv)
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    downloadFile(
      `court-parisar-orders-ledger-${new Date().toISOString().slice(0, 10)}.csv`,
      csv,
      'text/csv;charset=utf-8;'
    );
  };

  const handleConnectFirestore = async (e: React.FormEvent) => {
    e.preventDefault();
    setCloudError(null);
    try {
      const parsed = parseFirebaseConfigInput(firebaseText);
      await connectFirebase(parsed);
    } catch (err) {
      setCloudError(
        err instanceof Error
          ? err.message
          : 'Invalid Firebase config or Firestore permission error.'
      );
    }
  };

  if (!unlocked) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-700">
            <Lock className="h-4 w-4 shrink-0" />
            <span>Super Admin / Owner Console</span>
          </div>
          <h2 className="text-xl font-bold text-slate-900">
            Harvansh Faujdar · Owner Access
          </h2>
          <p className="text-sm text-slate-600">
            Enter Owner PIN to configure ₹5–₹10 service commissions, inspect the live ledger, export backups, or connect Firebase Firestore.
          </p>
        </div>

        <form onSubmit={handleUnlock} className="space-y-3">
          <input
            type="password"
            placeholder="Enter Owner PIN (7777)"
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
            className="min-h-[44px] w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-mono"
          />
          {pinError && <p className="text-xs text-red-700">{pinError}</p>}
          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="min-h-[44px] flex-1 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 transition-colors"
            >
              Unlock Owner Mode
            </button>
            <button
              type="button"
              onClick={() => setUnlocked(true)}
              className="min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors whitespace-nowrap"
            >
              Quick Unlock (7777)
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-blue-700">
            Super Admin / Owner Console · Made by Harvansh Faujdar
          </p>
          <h2 className="text-xl font-bold text-slate-900">
            Court Parisar Operations & Commission Ledger
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCSV}
            className="min-h-[44px] inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <Download className="h-4 w-4" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={handleExportJSON}
            className="min-h-[44px] inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <Download className="h-4 w-4" />
            <span>Backup JSON</span>
          </button>
          <button
            type="button"
            onClick={resetDemoData}
            className="min-h-[44px] inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset Sample Data</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-1">
          <p className="text-xs text-slate-500">Total Orders</p>
          <p className="text-2xl font-bold font-mono text-slate-900 tabular-nums">
            {totals.totalOrders}
          </p>
          <p className="text-xs text-slate-500 font-mono">
            {totals.paidOrders} settled
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-1">
          <p className="text-xs text-slate-500">Settled Gross Volume</p>
          <p className="text-2xl font-bold font-mono text-slate-900 tabular-nums">
            {formatINR(totals.gross)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-1">
          <p className="text-xs text-slate-500">Platform Commission Earned</p>
          <p className="text-2xl font-bold font-mono text-blue-700 tabular-nums">
            {formatINR(totals.commission)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-1">
          <p className="text-xs text-slate-500">Partner Net Payouts</p>
          <p className="text-2xl font-bold font-mono text-emerald-700 tabular-nums">
            {formatINR(totals.net)}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1">
        {[
          { id: 'orders', label: `All Orders (${orders.length})` },
          { id: 'commissions', label: 'Commission Rules (₹5–₹10)' },
          { id: 'ledger', label: `Commission Ledger (${ledger.length})` },
          { id: 'cloud', label: 'Firebase Cloud Sync' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() =>
              setActiveTab(
                tab.id as 'orders' | 'commissions' | 'ledger' | 'cloud'
              )
            }
            className={`min-h-[40px] rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === tab.id
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'orders' && (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Service</th>
                <th className="px-4 py-3 text-right">Gross</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Admin Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-mono text-xs font-bold text-slate-900">
                    {order.orderCode}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-900">
                      {order.customerName}
                    </p>
                    <p className="text-xs font-mono text-slate-500">
                      {order.customerPhone}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-xs font-semibold text-slate-800">
                      {order.serviceTitle}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {SERVICE_TYPE_LABELS[order.serviceType].en}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-semibold text-slate-900 tabular-nums">
                    {formatINR(order.grossAmount)}
                  </td>
                  <td className="px-4 py-3">
                    <OrderStatusDisplay status={order.status} />
                  </td>
                  <td className="px-4 py-3">
                    <PaymentStatusDisplay status={order.paymentStatus} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <select
                        aria-label={`Update status for ${order.orderCode}`}
                        value={order.status}
                        onChange={(e) =>
                          updateOrderProgress({
                            orderId: order.id,
                            status: e.target.value as OrderStatus,
                          })
                        }
                        className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-800"
                      >
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Ready">Ready</option>
                        <option value="Completed">Completed</option>
                      </select>

                      {order.paymentStatus !== 'Paid' && (
                        <button
                          type="button"
                          onClick={() =>
                            updateOrderProgress({
                              orderId: order.id,
                              status: 'Completed',
                              paymentStatus: 'Paid',
                              partnerId: order.assignedPartnerId || 'admin_desk',
                              partnerName:
                                order.assignedPartnerName || 'Harvansh Faujdar Desk',
                            })
                          }
                          className="min-h-[38px] rounded-lg bg-emerald-700 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-800 whitespace-nowrap"
                        >
                          Mark Paid
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'commissions' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
          <div className="flex items-start gap-3">
            <Sliders className="h-5 w-5 text-blue-700 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h3 className="text-base font-bold text-slate-900">
                Platform Commission Configuration (₹5 to ₹10 per Order)
              </h3>
              <p className="text-sm text-slate-600">
                Automatically deducted when a Partner or Owner marks an order as Paid. Allowed range is strictly ₹5 to ₹10.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {(Object.keys(SERVICE_TYPE_LABELS) as ServiceType[]).map(
              (serviceType) => {
                const current = commissionConfig[serviceType];
                return (
                  <div
                    key={serviceType}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-slate-900">
                          {SERVICE_TYPE_LABELS[serviceType].en}
                        </p>
                        <p className="text-xs text-slate-500">
                          {SERVICE_TYPE_LABELS[serviceType].hi}
                        </p>
                      </div>
                      <span className="font-mono text-xl font-bold text-blue-700 tabular-nums">
                        ₹{current}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs text-slate-500">₹5</span>
                      <input
                        type="range"
                        min={5}
                        max={10}
                        step={1}
                        value={current}
                        onChange={(e) =>
                          handleCommissionChange(
                            serviceType,
                            Number(e.target.value)
                          )
                        }
                        className="w-full accent-blue-700"
                      />
                      <span className="font-mono text-xs text-slate-500">₹10</span>
                    </div>

                    <div className="flex gap-1.5">
                      {[5, 6, 7, 8, 9, 10].map((val) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => handleCommissionChange(serviceType, val)}
                          className={`min-h-[36px] flex-1 rounded-md border text-xs font-mono font-semibold transition-colors ${
                            current === val
                              ? 'border-blue-700 bg-blue-700 text-white'
                              : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          ₹{val}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              }
            )}
          </div>
        </div>
      )}

      {activeTab === 'ledger' && (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          {ledger.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No commission transactions settled yet. Mark an order as Paid in Partner or Admin mode to record ledger entries.
            </div>
          ) : (
            <table className="w-full min-w-[740px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <tr>
                  <th className="px-4 py-3">Order ID</th>
                  <th className="px-4 py-3">Service</th>
                  <th className="px-4 py-3">Partner</th>
                  <th className="px-4 py-3 text-right">Gross</th>
                  <th className="px-4 py-3 text-right">Commission</th>
                  <th className="px-4 py-3 text-right">Net Partner</th>
                  <th className="px-4 py-3 text-right">Recorded</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ledger.map((entry) => (
                  <tr key={entry.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-mono text-xs font-bold text-slate-900">
                      {entry.orderCode}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-800">
                      {entry.serviceTitle}
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-slate-700">
                      {entry.partnerName}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-slate-900 tabular-nums">
                      {formatINR(entry.grossAmount)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-semibold text-blue-700 tabular-nums">
                      {formatINR(entry.commissionAmount)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-semibold text-emerald-700 tabular-nums">
                      {formatINR(entry.netEarning)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs text-slate-500 tabular-nums">
                      {formatDateTime(entry.recordedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="border-t border-slate-200 bg-slate-50 font-semibold text-slate-900">
                <tr>
                  <td colSpan={3} className="px-4 py-3 text-xs">
                    Ledger Totals ({ledger.length} entries)
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums">
                    {formatINR(totals.gross)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-blue-700 tabular-nums">
                    {formatINR(totals.commission)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-emerald-700 tabular-nums">
                    {formatINR(totals.net)}
                  </td>
                  <td className="px-4 py-3" />
                </tr>
              </tfoot>
            </table>
          )}
        </div>
      )}

      {activeTab === 'cloud' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                {firebaseConnected ? (
                  <Cloud className="h-5 w-5 text-emerald-600 shrink-0" />
                ) : (
                  <CloudOff className="h-5 w-5 text-slate-500 shrink-0" />
                )}
                <span>Optional Firebase Firestore Cloud Persistence</span>
              </div>
              <p className="text-sm text-slate-600">
                Data is automatically saved locally in this browser. Optionally connect your own Firebase Firestore project to push and pull orders, partners, commission rules, and ledger entries across devices.
              </p>
            </div>
            <span
              className={`text-xs font-semibold ${
                firebaseConnected ? 'text-emerald-700' : 'text-slate-500'
              }`}
            >
              {firebaseConnected
                ? `Connected · ${firebaseConfig?.projectId}`
                : 'Local Mode Active'}
            </span>
          </div>

          <form onSubmit={handleConnectFirestore} className="space-y-3">
            <label className="block text-xs font-medium text-slate-700">
              Paste Firebase Web Config (JSON or JS snippet with apiKey, projectId, appId)
            </label>
            <textarea
              rows={6}
              placeholder={`{\n  "apiKey": "AIzaSy...",\n  "authDomain": "your-app.firebaseapp.com",\n  "projectId": "your-app",\n  "appId": "1:123456:web:abcdef"\n}`}
              value={firebaseText}
              onChange={(e) => setFirebaseText(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3.5 font-mono text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            />

            {cloudError && (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs text-red-700">
                {cloudError}
              </p>
            )}
            {firebaseMessage && !cloudError && (
              <p className="rounded-lg border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs text-blue-800">
                {firebaseMessage}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="submit"
                disabled={firebaseSyncing}
                className="min-h-[44px] rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-50 transition-colors"
              >
                {firebaseSyncing ? 'Connecting...' : 'Connect & Verify Firestore'}
              </button>

              {firebaseConnected && (
                <>
                  <button
                    type="button"
                    disabled={firebaseSyncing}
                    onClick={syncPushToFirebase}
                    className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>Push Local Data to Cloud</span>
                  </button>
                  <button
                    type="button"
                    disabled={firebaseSyncing}
                    onClick={syncPullFromFirebase}
                    className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>Pull Cloud Data</span>
                  </button>
                  <button
                    type="button"
                    onClick={disconnectFirebase}
                    className="min-h-[44px] rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                  >
                    Disconnect
                  </button>
                </>
              )}
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
