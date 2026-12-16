import React, { useMemo, useState } from 'react';
import {
  Briefcase,
  CheckCircle2,
  IndianRupee,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import { useAppStore } from '../../context/AppStoreContext';
import { SERVICE_TYPE_LABELS } from '../../data/catalog';
import { OrderStatus, PartnerAccount } from '../../types/app';
import {
  formatDateTime,
  formatINR,
  OrderStatusDisplay,
  PaymentStatusDisplay,
} from '../SharedUI';

export const PartnerModeView: React.FC = () => {
  const { orders, partners, commissionConfig, updateOrderProgress } =
    useAppStore();

  const [loggedPartnerId, setLoggedPartnerId] = useState<string | null>(null);
  const [phoneInput, setPhoneInput] = useState('');
  const [pinInput, setPinInput] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);

  const [showAllCounters, setShowAllCounters] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'ALL' | OrderStatus>('ALL');
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  const activePartner: PartnerAccount | null = useMemo(
    () => partners.find((p) => p.id === loggedPartnerId) || null,
    [partners, loggedPartnerId]
  );

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    const match = partners.find(
      (p) =>
        (p.phone === phoneInput.trim() || p.id === phoneInput.trim()) &&
        p.pin === pinInput.trim()
    );
    if (!match) {
      setLoginError(
        'Invalid Partner Phone/ID or PIN. Use one of the desk quick-sign-in cards below.'
      );
      return;
    }
    setLoggedPartnerId(match.id);
    setPhoneInput('');
    setPinInput('');
  };

  const partnerOrders = useMemo(() => {
    if (!activePartner) return [];
    return orders.filter((order) => {
      const matchesCounter =
        showAllCounters ||
        activePartner.serviceTypes.includes(order.serviceType) ||
        order.assignedPartnerId === activePartner.id;
      if (!matchesCounter) return false;
      if (statusFilter !== 'ALL' && order.status !== statusFilter) return false;
      return true;
    });
  }, [orders, activePartner, showAllCounters, statusFilter]);

  const partnerStats = useMemo(() => {
    if (!activePartner) {
      return { activeCount: 0, settledCount: 0, gross: 0, commission: 0, net: 0 };
    }
    const mine = orders.filter(
      (o) =>
        o.assignedPartnerId === activePartner.id ||
        (!o.assignedPartnerId && activePartner.serviceTypes.includes(o.serviceType))
    );
    const settled = mine.filter(
      (o) => o.paymentStatus === 'Paid' && o.assignedPartnerId === activePartner.id
    );
    return {
      activeCount: mine.filter((o) => o.status !== 'Completed').length,
      settledCount: settled.length,
      gross: settled.reduce((s, o) => s + o.grossAmount, 0),
      commission: settled.reduce((s, o) => s + (o.commissionAmount || 0), 0),
      net: settled.reduce((s, o) => s + (o.netPartnerEarning || 0), 0),
    };
  }, [orders, activePartner]);

  if (!activePartner) {
    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 space-y-6">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              Partner Desk Login · पार्टनर लॉगिन
            </h2>
            <p className="text-sm text-slate-600">
              For authorized Court Parisar Stamp Vendors, Notary Advocates, and E-Mitra Operators. Platform fee of ₹5–₹10 applies only upon confirmed payment.
            </p>
          </div>

          <form
            onSubmit={handleLoginSubmit}
            className="grid grid-cols-1 gap-4 sm:grid-cols-3 items-end"
          >
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-700">
                Registered Mobile / ID
              </label>
              <input
                type="text"
                placeholder="e.g. 9829011223"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-700">
                4-Digit Desk PIN
              </label>
              <input
                type="password"
                maxLength={6}
                placeholder="PIN (e.g. 1111)"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-mono"
              />
            </div>

            <button
              type="submit"
              className="min-h-[44px] rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition-colors"
            >
              Sign In to Desk
            </button>
          </form>

          {loginError && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
              {loginError}
            </p>
          )}

          <div className="border-t border-slate-200 pt-5 space-y-3">
            <p className="text-xs font-semibold text-slate-500">
              Quick Counter Sign-In · तुरंत डेस्क चुनें
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {partners.map((ptr) => (
                <button
                  key={ptr.id}
                  type="button"
                  onClick={() => setLoggedPartnerId(ptr.id)}
                  className="min-h-[96px] rounded-xl border border-slate-200 bg-slate-50 p-4 text-left hover:border-blue-600 hover:bg-blue-50/40 transition-colors space-y-1.5"
                >
                  <p className="text-xs font-semibold text-blue-700">
                    {ptr.role}
                  </p>
                  <p className="text-sm font-bold text-slate-900">{ptr.name}</p>
                  <p className="text-xs text-slate-600">{ptr.deskNumber}</p>
                  <p className="text-[11px] font-mono text-slate-500 pt-1">
                    Mobile: {ptr.phone} · PIN: {ptr.pin}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-700">
            <Briefcase className="h-4 w-4 shrink-0" />
            <span>
              {activePartner.role} · {activePartner.deskNumber}
            </span>
          </div>
          <h2 className="text-xl font-bold text-slate-900">
            {activePartner.name} ({activePartner.nameHi})
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAllCounters((prev) => !prev)}
            className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            {showAllCounters ? 'My Counter Only' : 'Show All Orders'}
          </button>
          <button
            type="button"
            onClick={() => setLoggedPartnerId(null)}
            className="min-h-[44px] inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 transition-colors whitespace-nowrap"
          >
            <LogOut className="h-4 w-4" />
            <span>Switch Partner</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-1">
          <p className="text-xs text-slate-500">Active Queue · लंबित कार्य</p>
          <p className="text-2xl font-bold font-mono text-slate-900 tabular-nums">
            {partnerStats.activeCount}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-1">
          <p className="text-xs text-slate-500">Gross Collected · कुल संग्रह</p>
          <p className="text-2xl font-bold font-mono text-slate-900 tabular-nums">
            {formatINR(partnerStats.gross)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-1">
          <p className="text-xs text-slate-500">
            Platform Commission · शुल्क
          </p>
          <p className="text-2xl font-bold font-mono text-amber-700 tabular-nums">
            −{formatINR(partnerStats.commission)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-1">
          <p className="text-xs text-slate-500">Net Partner Earning · शुद्ध आय</p>
          <p className="text-2xl font-bold font-mono text-emerald-700 tabular-nums">
            {formatINR(partnerStats.net)}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1">
        {(['ALL', 'Pending', 'In Progress', 'Ready', 'Completed'] as const).map(
          (st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`min-h-[40px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                statusFilter === st
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {st === 'ALL' ? `All (${partnerOrders.length})` : st}
            </button>
          )
        )}
      </div>

      {partnerOrders.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
          No customer orders match the selected filter right now.
        </div>
      ) : (
        <div className="space-y-4">
          {partnerOrders.map((order) => {
            const applicableCommission = Math.min(
              10,
              Math.max(5, commissionConfig[order.serviceType])
            );
            const previewCommission =
              order.commissionAmount ?? applicableCommission;
            const previewNet =
              order.netPartnerEarning ??
              Math.max(0, order.grossAmount - previewCommission);
            const noteValue =
              noteDrafts[order.id] !== undefined
                ? noteDrafts[order.id]
                : order.partnerNotes || '';

            return (
              <div
                key={order.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono font-bold text-slate-900">
                        {order.orderCode}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{SERVICE_TYPE_LABELS[order.serviceType].en}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">
                        {formatDateTime(order.createdAt)}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900">
                      {order.serviceTitle}
                    </h3>
                    <p className="text-sm text-slate-700">
                      Customer: <span className="font-medium">{order.customerName}</span> ·{' '}
                      <span className="font-mono">{order.customerPhone}</span>
                    </p>
                    <p className="text-xs text-slate-600">{order.summary}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 sm:flex-col sm:items-end shrink-0">
                    <OrderStatusDisplay status={order.status} />
                    <PaymentStatusDisplay status={order.paymentStatus} />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
                  <div>
                    <p className="text-slate-500">Gross Amount</p>
                    <p className="font-mono text-sm font-bold text-slate-900 tabular-nums mt-0.5">
                      {formatINR(order.grossAmount)}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Platform Commission</p>
                    <p className="font-mono text-sm font-bold text-amber-700 tabular-nums mt-0.5">
                      −{formatINR(previewCommission)}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Partner Net Earning</p>
                    <p className="font-mono text-sm font-bold text-emerald-700 tabular-nums mt-0.5">
                      {formatINR(previewNet)}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 items-end">
                  <div className="sm:col-span-5 space-y-1">
                    <label className="block text-xs font-medium text-slate-700">
                      Counter Note · ग्राहक के लिए संदेश
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Ready at Chamber 07 / Stamp printed"
                      value={noteValue}
                      onChange={(e) =>
                        setNoteDrafts((prev) => ({
                          ...prev,
                          [order.id]: e.target.value,
                        }))
                      }
                      className="min-h-[44px] w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
                    />
                  </div>

                  <div className="sm:col-span-7 flex flex-wrap items-center gap-2">
                    {(['In Progress', 'Ready', 'Completed'] as OrderStatus[]).map(
                      (nextStatus) => (
                        <button
                          key={nextStatus}
                          type="button"
                          onClick={() =>
                            updateOrderProgress({
                              orderId: order.id,
                              status: nextStatus,
                              partnerId: activePartner.id,
                              partnerName: activePartner.name,
                              partnerNotes: noteValue,
                            })
                          }
                          className={`min-h-[44px] rounded-lg border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                            order.status === nextStatus
                              ? 'border-blue-700 bg-blue-50 text-blue-800'
                              : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {nextStatus}
                        </button>
                      )
                    )}

                    {order.paymentStatus !== 'Paid' ? (
                      <button
                        type="button"
                        onClick={() =>
                          updateOrderProgress({
                            orderId: order.id,
                            status: 'Completed',
                            paymentStatus: 'Paid',
                            partnerId: activePartner.id,
                            partnerName: activePartner.name,
                            partnerNotes: noteValue,
                          })
                        }
                        className="min-h-[44px] inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 transition-colors whitespace-nowrap"
                      >
                        <IndianRupee className="h-3.5 w-3.5" />
                        <span>Mark Paid & Complete</span>
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 px-2">
                        <ShieldCheck className="h-4 w-4" />
                        <span>Commission Settled</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
