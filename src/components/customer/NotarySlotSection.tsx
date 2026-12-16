import React, { useMemo, useState } from 'react';
import { CalendarClock, Scale, ShieldAlert } from 'lucide-react';
import { useAppStore } from '../../context/AppStoreContext';
import { NOTARY_DOC_TYPES, NOTARY_SLOTS } from '../../data/catalog';
import { ServiceOrder } from '../../types/app';
import { BookingConfirmationBanner, formatINR } from '../SharedUI';

interface NotarySlotSectionProps {
  onOrderCreated: (order: ServiceOrder) => void;
  onGoToTrack: () => void;
}

export const NotarySlotSection: React.FC<NotarySlotSectionProps> = ({
  onOrderCreated,
  onGoToTrack,
}) => {
  const { createOrder } = useAppStore();

  const todayStr = new Date().toISOString().split('T')[0];
  const [date, setDate] = useState(todayStr);
  const [slotId, setSlotId] = useState(NOTARY_SLOTS[0].id);
  const [docTypeId, setDocTypeId] = useState(NOTARY_DOC_TYPES[0].id);
  const [witnesses, setWitnesses] = useState(1);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [acceptedNotice, setAcceptedNotice] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [createdOrder, setCreatedOrder] = useState<ServiceOrder | null>(null);

  const selectedDoc = useMemo(
    () => NOTARY_DOC_TYPES.find((d) => d.id === docTypeId) || NOTARY_DOC_TYPES[0],
    [docTypeId]
  );

  const selectedSlot = useMemo(
    () => NOTARY_SLOTS.find((s) => s.id === slotId) || NOTARY_SLOTS[0],
    [slotId]
  );

  const feeBreakdown = useMemo(
    () => [
      { label: `${selectedDoc.en} · सत्यापन शुल्क`, amount: selectedDoc.fee },
      { label: 'Slot Reservation & Register Prep · स्लॉट शुल्क', amount: 20 },
    ],
    [selectedDoc]
  );

  const totalAmount = selectedDoc.fee + 20;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!customerName.trim()) {
      setError('Please enter Deponent / Applicant Name.');
      return;
    }
    if (customerPhone.trim().length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!acceptedNotice) {
      setError('Please acknowledge the physical verification & register signing rule.');
      return;
    }

    const order = createOrder({
      serviceType: 'notary',
      serviceTitle: `Notary Slot · ${selectedDoc.en}`,
      serviceTitleHi: `नोटरी स्लॉट · ${selectedDoc.hi}`,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      summary: `${date} · ${selectedSlot.label} · ${witnesses} witness(es)`,
      details: {
        date,
        slot: selectedSlot.label,
        docType: selectedDoc.en,
        witnesses,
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

      <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <ShieldAlert className="h-5 w-5 text-amber-800 shrink-0 mt-0.5" />
          <div className="space-y-1 text-sm text-amber-950">
            <p className="font-semibold">
              Mandatory Legal Notice · आवश्यक विधिक सूचना
            </p>
            <p className="leading-relaxed text-amber-900">
              Online slot booking reserves your priority queue time at Court Parisar. Final physical verification of original Aadhaar/ID, in-person appearance of deponent/parties, Notary Register signing, and official stamping/notary/E-Mitra processing strictly follow the Notaries Act & applicable government rules.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-8 space-y-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
        >
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-slate-900">
              Notary Slot & Verification · नोटरी स्लॉट बुकिंग
            </h2>
            <p className="text-sm text-slate-600">
              Book an appointment slot with our Court Parisar Notary Advocate to avoid queue wait times.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="notary-doctype"
                className="block text-sm font-medium text-slate-800"
              >
                Verification Type · सत्यापन प्रकार
              </label>
              <select
                id="notary-doctype"
                value={docTypeId}
                onChange={(e) => setDocTypeId(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                {NOTARY_DOC_TYPES.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.en} ({d.hi}) — ₹{d.fee}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="notary-date"
                className="block text-sm font-medium text-slate-800"
              >
                Preferred Date · दिनांक
              </label>
              <input
                id="notary-date"
                type="date"
                min={todayStr}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-mono text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-800">
              Select Court Parisar Time Slot · समय स्लॉट चुनें
            </label>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {NOTARY_SLOTS.map((slot) => {
                const active = slotId === slot.id;
                return (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => setSlotId(slot.id)}
                    className={`min-h-[48px] rounded-xl border px-3 py-2 text-left transition-colors ${
                      active
                        ? 'border-blue-700 bg-blue-700 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100'
                    }`}
                  >
                    <p className="text-xs font-mono font-semibold">{slot.label}</p>
                    <p
                      className={`text-xs ${
                        active ? 'text-blue-100' : 'text-slate-500'
                      }`}
                    >
                      {slot.labelHi}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <label
                htmlFor="notary-name"
                className="block text-sm font-medium text-slate-800"
              >
                Deponent Name · शपथकर्ता नाम *
              </label>
              <input
                id="notary-name"
                type="text"
                required
                placeholder="Full name as on Aadhaar"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="notary-phone"
                className="block text-sm font-medium text-slate-800"
              >
                Mobile Number · मोबाइल *
              </label>
              <input
                id="notary-phone"
                type="tel"
                required
                placeholder="10-digit mobile"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-mono text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="notary-witnesses"
                className="block text-sm font-medium text-slate-800"
              >
                Witness Count · गवाह संख्या
              </label>
              <select
                id="notary-witnesses"
                value={witnesses}
                onChange={(e) => setWitnesses(Number(e.target.value))}
                className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-mono text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                <option value={0}>0 (Self Affidavit)</option>
                <option value={1}>1 Witness</option>
                <option value={2}>2 Witnesses</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="notary-notes"
              className="block text-sm font-medium text-slate-800"
            >
              Document Details · दस्तावेज़ विवरण (Optional)
            </label>
            <input
              id="notary-notes"
              type="text"
              placeholder="e.g. Bringing ₹100 e-Stamp and original Aadhaar + 2 photos"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="min-h-[44px] w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <label className="flex min-h-[48px] cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
            <input
              type="checkbox"
              checked={acceptedNotice}
              onChange={(e) => setAcceptedNotice(e.target.checked)}
              className="mt-0.5 h-5 w-5 rounded border-slate-300 text-blue-700 focus:ring-blue-600 shrink-0"
            />
            <span className="text-xs leading-relaxed text-slate-700">
              I confirm that the deponent/parties will appear in person at Court Parisar with original photo ID for physical verification and official Notary Register signing.
            </span>
          </label>

          {error && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="min-h-[48px] w-full rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800 transition-colors"
          >
            Reserve Notary Slot · {formatINR(totalAmount)}
          </button>
        </form>

        <aside className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <Scale className="h-5 w-5 text-blue-700 shrink-0" />
            <h3 className="text-base font-bold text-slate-900">
              Slot Summary & Checklist
            </h3>
          </div>

          <div className="space-y-2 rounded-xl bg-slate-50 p-3.5 border border-slate-200 text-sm">
            <div className="flex items-center gap-2 font-medium text-slate-900">
              <CalendarClock className="h-4 w-4 text-blue-700 shrink-0" />
              <span className="font-mono">{date} · {selectedSlot.label}</span>
            </div>
            <p className="text-xs text-slate-600">
              Chamber 07, Court Parisar · Adv. Ramesh Chandra Sharma
            </p>
          </div>

          <div className="divide-y divide-slate-100 border-y border-slate-200">
            {feeBreakdown.map((f) => (
              <div
                key={f.label}
                className="flex items-center justify-between gap-3 py-2.5 text-sm"
              >
                <span className="text-slate-600">{f.label}</span>
                <span className="font-mono font-medium text-slate-900 tabular-nums shrink-0">
                  {formatINR(f.amount)}
                </span>
              </div>
            ))}
          </div>

          <div className="flex items-baseline justify-between">
            <span className="text-sm font-semibold text-slate-900">Total Fee</span>
            <span className="text-2xl font-bold font-mono text-blue-700 tabular-nums">
              {formatINR(totalAmount)}
            </span>
          </div>

          <div className="space-y-1.5 text-xs text-slate-600">
            <p className="font-semibold text-slate-800">Carry to Court Parisar:</p>
            <ul className="list-disc pl-4 space-y-1">
              <li>Original Aadhaar / Voter ID / PAN Card</li>
              <li>2 recent passport-size photographs</li>
              <li>Printed e-Stamp or draft paper (if already typed)</li>
              <li>Witnesses with original IDs (for agreements/POA)</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
};
