import React, { useMemo, useState } from 'react';
import { CheckSquare, Landmark } from 'lucide-react';
import { useAppStore } from '../../context/AppStoreContext';
import { EMITRA_CATEGORIES, EMITRA_SERVICES } from '../../data/catalog';
import {
  EmitraCategoryId,
  EmitraServiceItem,
  ServiceOrder,
  UploadedAttachment,
} from '../../types/app';
import {
  AttachmentUploader,
  BookingConfirmationBanner,
  formatINR,
} from '../SharedUI';

interface EmitraServicesSectionProps {
  onOrderCreated: (order: ServiceOrder) => void;
  onGoToTrack: () => void;
}

export const EmitraServicesSection: React.FC<EmitraServicesSectionProps> = ({
  onOrderCreated,
  onGoToTrack,
}) => {
  const { createOrder } = useAppStore();

  const [activeCategory, setActiveCategory] =
    useState<EmitraCategoryId>('certificates');
  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    EMITRA_SERVICES[0].id
  );
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [attachments, setAttachments] = useState<UploadedAttachment[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [createdOrder, setCreatedOrder] = useState<ServiceOrder | null>(null);

  const categoryServices = useMemo(
    () => EMITRA_SERVICES.filter((s) => s.category === activeCategory),
    [activeCategory]
  );

  const selectedService: EmitraServiceItem = useMemo(() => {
    const found = EMITRA_SERVICES.find((s) => s.id === selectedServiceId);
    if (found && found.category === activeCategory) return found;
    return categoryServices[0] || EMITRA_SERVICES[0];
  }, [selectedServiceId, activeCategory, categoryServices]);

  const handleCategoryChange = (catId: EmitraCategoryId) => {
    setActiveCategory(catId);
    const firstInCat = EMITRA_SERVICES.find((s) => s.category === catId);
    if (firstInCat) setSelectedServiceId(firstInCat.id);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!customerName.trim()) {
      setError('Please enter Applicant Name. कृपया आवेदक का नाम दर्ज करें।');
      return;
    }
    if (customerPhone.trim().length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    const order = createOrder({
      serviceType: 'emitra',
      serviceTitle: `E-Mitra · ${selectedService.title}`,
      serviceTitleHi: `ई-मित्र · ${selectedService.titleHi}`,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      summary: `${selectedService.titleHi} · ${
        attachments.length > 0
          ? `${attachments.length} document(s) uploaded`
          : 'Documents to be verified at desk'
      }`,
      details: {
        category: selectedService.category,
        serviceId: selectedService.id,
        estimatedTime: selectedService.estimatedTime,
        notes: notes.trim(),
      },
      grossAmount: selectedService.baseFee,
      feeBreakdown: [
        {
          label: `${selectedService.title} Fee`,
          amount: selectedService.baseFee,
        },
      ],
      attachments,
    });

    setCreatedOrder(order);
    onOrderCreated(order);
    setNotes('');
    setAttachments([]);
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

      <div className="space-y-3">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-slate-900">
            E-Mitra Services · ई-मित्र नागरिक सेवाएं
          </h2>
          <p className="text-sm text-slate-600">
            Choose a category to check required documents, upload scans, and book token at Court Parisar E-Mitra Kiosk.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {EMITRA_CATEGORIES.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryChange(cat.id)}
                className={`min-h-[60px] rounded-xl border p-3.5 text-left transition-colors ${
                  active
                    ? 'border-blue-700 bg-blue-700 text-white'
                    : 'border-slate-200 bg-white text-slate-900 hover:bg-slate-50'
                }`}
              >
                <p className="text-sm font-semibold">{cat.title}</p>
                <p
                  className={`text-xs mt-0.5 ${
                    active ? 'text-blue-100' : 'text-slate-500'
                  }`}
                >
                  {cat.titleHi}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-5 space-y-2.5">
          <p className="text-xs font-semibold text-slate-500">
            Select Service · सेवा चुनें
          </p>
          <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white overflow-hidden">
            {categoryServices.map((service) => {
              const selected = selectedService.id === service.id;
              return (
                <button
                  key={service.id}
                  type="button"
                  onClick={() => setSelectedServiceId(service.id)}
                  className={`w-full min-h-[64px] px-4 py-3.5 text-left transition-colors flex items-center justify-between gap-3 ${
                    selected
                      ? 'bg-blue-50/80 text-blue-950'
                      : 'bg-white text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-sm font-semibold leading-snug">
                      {service.title}
                    </p>
                    <p className="text-xs text-slate-500">
                      {service.titleHi} · {service.estimatedTime}
                    </p>
                  </div>
                  <span className="font-mono text-sm font-bold text-blue-700 tabular-nums shrink-0">
                    {formatINR(service.baseFee)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 space-y-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                <Landmark className="h-3.5 w-3.5 text-blue-700 shrink-0" />
                <span>{selectedService.estimatedTime}</span>
              </div>
              <h3 className="text-lg font-bold text-slate-900">
                {selectedService.title}
              </h3>
              <p className="text-sm text-slate-600">{selectedService.titleHi}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-500">Service Fee</p>
              <p className="text-xl font-bold font-mono text-blue-700 tabular-nums">
                {formatINR(selectedService.baseFee)}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <CheckSquare className="h-4 w-4 text-blue-700 shrink-0" />
              <span>Required Documents Checklist · आवश्यक दस्तावेज़</span>
            </div>
            <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {selectedService.requiredDocs.map((doc, idx) => (
                <li
                  key={doc}
                  className="text-xs text-slate-700 leading-relaxed flex items-start gap-2"
                >
                  <span className="font-mono text-slate-400 shrink-0">
                    0{idx + 1}.
                  </span>
                  <span>
                    {doc}
                    {selectedService.requiredDocsHi[idx]
                      ? ` (${selectedService.requiredDocsHi[idx]})`
                      : ''}
                  </span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-slate-500 pt-1 border-t border-slate-200">
              Note: {selectedService.notes}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="emitra-name"
                className="block text-sm font-medium text-slate-800"
              >
                Applicant Name · आवेदक का नाम *
              </label>
              <input
                id="emitra-name"
                type="text"
                required
                placeholder="Full name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="emitra-phone"
                className="block text-sm font-medium text-slate-800"
              >
                Mobile Number · मोबाइल नंबर *
              </label>
              <input
                id="emitra-phone"
                type="tel"
                required
                placeholder="10-digit mobile number"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-mono text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <AttachmentUploader
            attachments={attachments}
            onChange={setAttachments}
            label="Upload Document Scans / Photos (Optional) · दस्तावेज़ अपलोड करें"
          />

          <div className="space-y-1.5">
            <label
              htmlFor="emitra-notes"
              className="block text-sm font-medium text-slate-800"
            >
              Reference Number / Remarks · के-नंबर / जन आधार / टिप्पणी
            </label>
            <input
              id="emitra-notes"
              type="text"
              placeholder="e.g. Jan Aadhaar ID, K-Number, or correction note"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="min-h-[44px] w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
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
            Book E-Mitra Request · {formatINR(selectedService.baseFee)}
          </button>
        </form>
      </div>
    </div>
  );
};
