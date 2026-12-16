import React, { useMemo, useState } from 'react';
import { Calculator, FileText, Stamp } from 'lucide-react';
import { useAppStore } from '../../context/AppStoreContext';
import { ESTAMP_DENOMINATIONS, ESTAMP_PURPOSES } from '../../data/catalog';
import { ServiceOrder } from '../../types/app';
import { BookingConfirmationBanner, formatINR } from '../SharedUI';

interface EStampSectionProps {
  onOrderCreated: (order: ServiceOrder) => void;
  onGoToTrack: () => void;
}

export const EStampSection: React.FC<EStampSectionProps> = ({
  onOrderCreated,
  onGoToTrack,
}) => {
  const { createOrder } = useAppStore();

  const [selectedDenom, setSelectedDenom] = useState<number>(100);
  const [customDenom, setCustomDenom] = useState<string>('');
  const [useCustom, setUseCustom] = useState(false);
  const [purposeId, setPurposeId] = useState(ESTAMP_PURPOSES[0].id);
  const [includeTyping, setIncludeTyping] = useState(true);
  const [urgent, setUrgent] = useState(false);
  const [firstParty, setFirstParty] = useState('');
  const [secondParty, setSecondParty] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [createdOrder, setCreatedOrder] = useState<ServiceOrder | null>(null);

  const stampValue = useMemo(() => {
    if (!useCustom) return selectedDenom;
    const parsed = Number(customDenom);
    return Number.isFinite(parsed) && parsed >= 10 ? Math.round(parsed) : 0;
  }, [useCustom, selectedDenom, customDenom]);

  const feeBreakdown = useMemo(() => {
    const items = [{ label: 'e-Stamp Face Value · स्टाम्प राशि', amount: stampValue }];
    if (includeTyping) {
      items.push({ label: 'Typing & Legal Drafting · टाइपिंग शुल्क', amount: 70 });
    }
    const handlingFee = stampValue >= 500 ? 30 : 20;
    items.push({ label: 'Counter Facilitation Fee · सेवा शुल्क', amount: handlingFee });
    if (urgent) {
      items.push({ label: 'Urgent Priority Desk · त्वरित सेवा', amount: 40 });
    }
    return items;
  }, [stampValue, includeTyping, urgent]);

  const totalAmount = useMemo(
    () => feeBreakdown.reduce((sum, item) => sum + item.amount, 0),
    [feeBreakdown]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (stampValue < 10) {
      setError('Minimum e-Stamp value is ₹10. कृपया कम से कम ₹10 दर्ज करें।');
      return;
    }
    if (!firstParty.trim()) {
      setError('Please enter Applicant / First Party Name. आवेदक का नाम दर्ज करें।');
      return;
    }
    if (customerPhone.trim().length < 10) {
      setError('Please enter a valid 10-digit mobile number. सही मोबाइल नंबर लिखें।');
      return;
    }

    const purpose = ESTAMP_PURPOSES.find((p) => p.id === purposeId) || ESTAMP_PURPOSES[0];
    const order = createOrder({
      serviceType: 'estamp',
      serviceTitle: `e-Stamp (${formatINR(stampValue)})${includeTyping ? ' + Drafting' : ''}`,
      serviceTitleHi: `ई-स्टाम्प (${formatINR(stampValue)})${includeTyping ? ' + टाइपिंग' : ''}`,
      customerName: firstParty.trim(),
      customerPhone: customerPhone.trim(),
      summary: `${formatINR(stampValue)} · ${purpose.en} / ${purpose.hi}${
        includeTyping ? ' · Typing included' : ''
      }${urgent ? ' · Urgent' : ''}`,
      details: {
        stampValue,
        purpose: `${purpose.en} (${purpose.hi})`,
        firstParty: firstParty.trim(),
        secondParty: secondParty.trim() || 'Self / Authority',
        includeTyping,
        urgent,
        notes: notes.trim(),
      },
      grossAmount: totalAmount,
      feeBreakdown,
    });

    setCreatedOrder(order);
    onOrderCreated(order);
    setNotes('');
  };

  return (
    <div className="space-y-6">
      {createdOrder && (
        <BookingConfirmationBanner
          orderCode={createdOrder.orderCode}
          title={createdOrder.serviceTitle}
          grossAmount={createdOrder.grossAmount}
          onTrack={onGoToTrack}
          onDismiss={() => setCreatedOrder(null)}
        />
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 space-y-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
        >
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-slate-900">
              e-Stamp Booking · ई-स्टाम्प बुकिंग
            </h2>
            <p className="text-sm text-slate-600">
              Select denomination, legal purpose, and optional typing/drafting for Court Parisar counter issuance.
            </p>
          </div>

          <div className="space-y-2.5">
            <label className="block text-sm font-medium text-slate-800">
              1. Stamp Value · स्टाम्प मूल्य चुनें (₹)
            </label>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {ESTAMP_DENOMINATIONS.map((val) => {
                const active = !useCustom && selectedDenom === val;
                return (
                  <button
                    key={val}
                    type="button"
                    onClick={() => {
                      setUseCustom(false);
                      setSelectedDenom(val);
                    }}
                    className={`min-h-[44px] rounded-lg border px-3 py-2 text-sm font-mono font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'border-blue-700 bg-blue-700 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    ₹{val}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setUseCustom((prev) => !prev)}
                className={`min-h-[44px] rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                  useCustom
                    ? 'border-blue-700 bg-blue-50 text-blue-800'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {useCustom ? 'Using Custom Amount' : 'Enter Custom Amount · अन्य राशि'}
              </button>
              {useCustom && (
                <input
                  type="number"
                  min={10}
                  max={100000}
                  placeholder="e.g. 200 or 2000"
                  value={customDenom}
                  onChange={(e) => setCustomDenom(e.target.value)}
                  className="min-h-[44px] w-44 rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              )}
            </div>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="estamp-purpose"
              className="block text-sm font-medium text-slate-800"
            >
              2. Purpose of Stamp · स्टाम्प का उद्देश्य
            </label>
            <select
              id="estamp-purpose"
              value={purposeId}
              onChange={(e) => setPurposeId(e.target.value)}
              className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            >
              {ESTAMP_PURPOSES.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.en} — {p.hi}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="estamp-first-party"
                className="block text-sm font-medium text-slate-800"
              >
                First Party / Applicant · प्रथम पक्ष *
              </label>
              <input
                id="estamp-first-party"
                type="text"
                required
                placeholder="Full name (e.g. Rajesh Kumar)"
                value={firstParty}
                onChange={(e) => setFirstParty(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="estamp-second-party"
                className="block text-sm font-medium text-slate-800"
              >
                Second Party · द्वितीय पक्ष (Optional)
              </label>
              <input
                id="estamp-second-party"
                type="text"
                placeholder="Authority / Tenant / Other Party"
                value={secondParty}
                onChange={(e) => setSecondParty(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="estamp-phone"
                className="block text-sm font-medium text-slate-800"
              >
                Mobile Number · मोबाइल नंबर *
              </label>
              <input
                id="estamp-phone"
                type="tel"
                required
                placeholder="10-digit mobile number"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-mono text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="estamp-notes"
                className="block text-sm font-medium text-slate-800"
              >
                Extra Instructions · अतिरिक्त विवरण
              </label>
              <input
                id="estamp-notes"
                type="text"
                placeholder="Father's name / Address / Article note"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 pt-1">
            <label className="flex min-h-[52px] cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 hover:bg-slate-100 transition-colors">
              <div className="flex items-center gap-2.5">
                <FileText className="h-4 w-4 text-blue-700 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-slate-900">
                    Include Typing / Drafting
                  </p>
                  <p className="text-xs text-slate-500">टाइपिंग सहित (+₹70)</p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={includeTyping}
                onChange={(e) => setIncludeTyping(e.target.checked)}
                className="h-5 w-5 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
              />
            </label>

            <label className="flex min-h-[52px] cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 hover:bg-slate-100 transition-colors">
              <div className="flex items-center gap-2.5">
                <Stamp className="h-4 w-4 text-amber-700 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-slate-900">
                    Urgent Desk Priority
                  </p>
                  <p className="text-xs text-slate-500">अर्जेंट प्रिंट (+₹40)</p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={urgent}
                onChange={(e) => setUrgent(e.target.checked)}
                className="h-5 w-5 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
              />
            </label>
          </div>

          {error && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="min-h-[48px] w-full rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800 transition-colors"
          >
            Confirm e-Stamp Request · {formatINR(totalAmount)}
          </button>
        </form>

        <aside className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
          <div className="flex items-center gap-2.5">
            <Calculator className="h-5 w-5 text-blue-700 shrink-0" />
            <h3 className="text-base font-bold text-slate-900">
              Automatic Fee Calculator · शुल्क विवरण
            </h3>
          </div>

          <div className="divide-y divide-slate-100 border-y border-slate-200">
            {feeBreakdown.map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between gap-4 py-3 text-sm"
              >
                <span className="text-slate-600">{row.label}</span>
                <span className="font-mono font-medium text-slate-900 tabular-nums shrink-0">
                  {formatINR(row.amount)}
                </span>
              </div>
            ))}
          </div>

          <div className="flex items-baseline justify-between">
            <span className="text-sm font-semibold text-slate-900">
              Total Payable · कुल देय राशि
            </span>
            <span className="text-2xl font-bold font-mono text-blue-700 tabular-nums">
              {formatINR(totalAmount)}
            </span>
          </div>

          <div className="rounded-xl bg-slate-50 p-4 text-xs leading-relaxed text-slate-600 space-y-1.5 border border-slate-200">
            <p className="font-semibold text-slate-800">
              Court Parisar Counter Rule · काउंटर नियम
            </p>
            <p>
              Official SHCIL e-Stamp issuance requires valid Aadhaar / ID details of First Party at pickup. Payment is settled directly with the Stamp Vendor desk or UPI counter upon verification.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};
