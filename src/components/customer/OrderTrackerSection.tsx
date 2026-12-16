import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Paperclip, Search } from 'lucide-react';
import { useAppStore } from '../../context/AppStoreContext';
import { SERVICE_TYPE_LABELS } from '../../data/catalog';
import { OrderStatus } from '../../types/app';
import {
  formatDateTime,
  formatINR,
  OrderStatusDisplay,
  PaymentStatusDisplay,
} from '../SharedUI';

const STATUS_STEPS: OrderStatus[] = [
  'Pending',
  'In Progress',
  'Ready',
  'Completed',
];

export const OrderTrackerSection: React.FC = () => {
  const { orders } = useAppStore();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | OrderStatus>('ALL');
  const [expandedId, setExpandedId] = useState<string | null>(
    orders[0]?.id || null
  );

  const filteredOrders = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== 'ALL' && order.status !== statusFilter) return false;
      if (!q) return true;
      return (
        order.orderCode.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        order.customerPhone.toLowerCase().includes(q) ||
        order.serviceTitle.toLowerCase().includes(q)
      );
    });
  }, [orders, query, statusFilter]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-slate-900">
            Track Order & Payment · ऑर्डर स्थिति देखें
          </h2>
          <p className="text-sm text-slate-600">
            Search by Order ID (e.g. CP-2402), Name, or Mobile Number to track progress and payment status.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Order ID, phone or name..."
            className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white pl-10 pr-3.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
          />
        </div>
      </div>

      <div className="flex items-center gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1">
        {(['ALL', ...STATUS_STEPS] as const).map((st) => {
          const active = statusFilter === st;
          return (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`min-h-[40px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {st === 'ALL' ? `All Orders (${orders.length})` : st}
            </button>
          );
        })}
      </div>

      {filteredOrders.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-2">
          <p className="text-base font-semibold text-slate-900">
            No matching orders found
          </p>
          <p className="text-sm text-slate-500">
            Try clearing the search box or switching the status filter above.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredOrders.map((order) => {
            const expanded = expandedId === order.id;
            const currentIdx = STATUS_STEPS.indexOf(order.status);

            return (
              <div
                key={order.id}
                className="rounded-2xl border border-slate-200 bg-white overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setExpandedId(expanded ? null : order.id)}
                  className="w-full min-h-[72px] p-4 sm:px-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between text-left hover:bg-slate-50/70 transition-colors"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono font-bold text-slate-900">
                        {order.orderCode}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{SERVICE_TYPE_LABELS[order.serviceType].en}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {formatDateTime(order.createdAt)}
                      </span>
                    </div>
                    <p className="text-sm sm:text-base font-semibold text-slate-900 truncate">
                      {order.serviceTitle}
                    </p>
                    <p className="text-xs text-slate-600">
                      {order.customerName} · {order.customerPhone}
                    </p>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-5 shrink-0">
                    <div className="space-y-1 sm:text-right">
                      <OrderStatusDisplay status={order.status} />
                      <div>
                        <PaymentStatusDisplay status={order.paymentStatus} />
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-base font-bold text-slate-900 tabular-nums">
                        {formatINR(order.grossAmount)}
                      </span>
                      {expanded ? (
                        <ChevronUp className="h-4 w-4 text-slate-500" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-slate-500" />
                      )}
                    </div>
                  </div>
                </button>

                {expanded && (
                  <div className="border-t border-slate-200 bg-slate-50/60 p-4 sm:p-5 space-y-4">
                    <div className="grid grid-cols-4 gap-2">
                      {STATUS_STEPS.map((step, idx) => {
                        const reached = idx <= currentIdx;
                        return (
                          <div key={step} className="space-y-1.5">
                            <div
                              className={`h-1.5 rounded-full ${
                                reached ? 'bg-blue-700' : 'bg-slate-200'
                              }`}
                            />
                            <p
                              className={`text-[11px] font-medium truncate ${
                                reached ? 'text-slate-900' : 'text-slate-400'
                              }`}
                            >
                              {step}
                            </p>
                          </div>
                        );
                      })}
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div className="space-y-2 text-xs">
                        <p className="font-semibold text-slate-800">
                          Request Summary · विवरण
                        </p>
                        <p className="text-slate-600 leading-relaxed">
                          {order.summary}
                        </p>
                        {order.assignedPartnerName && (
                          <p className="text-slate-700">
                            Assigned Counter:{' '}
                            <span className="font-semibold">
                              {order.assignedPartnerName}
                            </span>
                          </p>
                        )}
                        {order.partnerNotes && (
                          <p className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-700">
                            Desk Note: {order.partnerNotes}
                          </p>
                        )}
                        {order.attachments.length > 0 && (
                          <div className="flex flex-wrap gap-2 pt-1">
                            {order.attachments.map((att) => (
                              <span
                                key={att.id}
                                className="inline-flex items-center gap-1 text-xs text-slate-600"
                              >
                                <Paperclip className="h-3 w-3" />
                                <span>{att.name}</span>
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="space-y-2 text-xs">
                        <p className="font-semibold text-slate-800">
                          Fee Breakdown · शुल्क तालिका
                        </p>
                        <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white px-3">
                          {order.feeBreakdown.map((item) => (
                            <div
                              key={item.label}
                              className="flex items-center justify-between py-2"
                            >
                              <span className="text-slate-600">{item.label}</span>
                              <span className="font-mono font-medium text-slate-900 tabular-nums">
                                {formatINR(item.amount)}
                              </span>
                            </div>
                          ))}
                          <div className="flex items-center justify-between py-2 font-semibold text-slate-900">
                            <span>Gross Total</span>
                            <span className="font-mono tabular-nums">
                              {formatINR(order.grossAmount)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
