import React, { useMemo, useState } from 'react';
import { Keyboard, Zap } from 'lucide-react';
import { useAppStore } from '../../context/AppStoreContext';
import { ServiceOrder, UploadedAttachment } from '../../types/app';
import {
  AttachmentUploader,
  BookingConfirmationBanner,
  formatINR,
} from '../SharedUI';

interface TypingDraftingSectionProps {
  onOrderCreated: (order: ServiceOrder) => void;
  onGoToTrack: () => void;
}

export const TypingDraftingSection: React.FC<TypingDraftingSectionProps> = ({
  onOrderCreated,
  onGoToTrack,
}) => {
  const { createOrder } = useAppStore();

  const [language, setLanguage] = useState<'Hindi' | 'English' | 'Bilingual'>('Bilingual');
  const [docType, setDocType] = useState('Application / Petition (प्रार्थना पत्र)');
  const [pages, setPages] = useState(2);
  const [urgent, setUrgent] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [draftText, setDraftText] = useState('');
  const [attachments, setAttachments] = useState<UploadedAttachment[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [createdOrder, setCreatedOrder] = useState<ServiceOrder | null>(null);

  const perPageRate = language === 'Bilingual' ? 40 : language === 'Hindi' ? 35 : 30;

  const feeBreakdown = useMemo(() => {
    const items = [
      {
        label: `${language} Legal Typing (${pages} page${pages > 1 ? 's' : ''} @ ₹${perPageRate})`,
        amount: pages * perPageRate,
      },
      {
        label: 'Draft Formatting & Printout · ड्राफ्ट सेटिंग',
        amount: 20,
      },
    ];
    if (urgent) {
      items.push({
        label: 'Urgent 1-Hour Processing · त्वरित टाइपिंग',
        amount: 50,
      });
    }
    return items;
  }, [language, pages, perPageRate, urgent]);

  const totalAmount = useMemo(
    () => feeBreakdown.reduce((sum, i) => sum + i.amount, 0),
    [feeBreakdown]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!customerName.trim()) {
      setError('Please enter your full name. कृपया अपना नाम लिखें।');
      return;
    }
    if (customerPhone.trim().length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!draftText.trim() && attachments.length === 0) {
      setError('Please type matter notes or upload a handwritten/document photo.');
      return;
    }

    const order = createOrder({
      serviceType: 'typing',
      serviceTitle: `Online Typing & Drafting (${language}${urgent ? ', Urgent' : ''})`,
      serviceTitleHi: `ऑनलाइन टाइपिंग व ड्राफ्टिंग (${language})`,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      summary: `${docType} · ${pages} page(s) · ${language}${
        attachments.length > 0 ? ` · ${attachments.length} file(s)` : ''
      }`,
      details: {
        language,
        docType,
        pages,
        urgent,
        notes: draftText.trim(),
      },
      grossAmount: totalAmount,
      feeBreakdown,
      attachments,
    });

    setCreatedOrder(order);
    onOrderCreated(order);
    setDraftText('');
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

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-8 space-y-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
        >
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-slate-900">
              Online Typing & Drafting · ऑनलाइन टाइपिंग व ड्राफ्टिंग
            </h2>
            <p className="text-sm text-slate-600">
              Upload photos of handwritten notes or old papers, enter matter instructions, and pick up your formatted court printout.
            </p>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-800">
              Typing Language · भाषा चुनें
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['Hindi', 'English', 'Bilingual'] as const).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={`min-h-[44px] rounded-lg border px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                    language === lang
                      ? 'border-blue-700 bg-blue-700 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  {lang === 'Hindi'
                    ? 'Hindi (₹35/p)'
                    : lang === 'English'
                    ? 'English (₹30/p)'
                    : 'Both (₹40/p)'}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="typing-doctype"
                className="block text-sm font-medium text-slate-800"
              >
                Document Type · दस्तावेज़ प्रकार
              </label>
              <select
                id="typing-doctype"
                value={docType}
                onChange={(e) => setDocType(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                <option>Application / Petition (प्रार्थना पत्र)</option>
                <option>Affidavit Draft (शपथ पत्र ड्राफ्ट)</option>
                <option>Agreement / Contract (इकरारनामा / किरायानामा)</option>
                <option>Legal Notice / Reply (कानूनी नोटिस / जवाब)</option>
                <option>Court Pleading / Vakalatnama</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="typing-pages"
                className="block text-sm font-medium text-slate-800"
              >
                Estimated Pages · अनुमानित पृष्ठ
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPages((p) => Math.max(1, p - 1))}
                  className="min-h-[44px] min-w-[44px] rounded-lg border border-slate-300 bg-slate-50 text-base font-bold text-slate-800 hover:bg-slate-100"
                >
                  −
                </button>
                <input
                  id="typing-pages"
                  type="number"
                  min={1}
                  max={50}
                  value={pages}
                  onChange={(e) =>
                    setPages(Math.max(1, Math.min(50, Number(e.target.value) || 1)))
                  }
                  className="min-h-[44px] w-full rounded-lg border border-slate-300 text-center font-mono text-sm font-semibold text-slate-900"
                />
                <button
                  type="button"
                  onClick={() => setPages((p) => Math.min(50, p + 1))}
                  className="min-h-[44px] min-w-[44px] rounded-lg border border-slate-300 bg-slate-50 text-base font-bold text-slate-800 hover:bg-slate-100"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="typing-name"
                className="block text-sm font-medium text-slate-800"
              >
                Your Name · आपका नाम *
              </label>
              <input
                id="typing-name"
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
                htmlFor="typing-phone"
                className="block text-sm font-medium text-slate-800"
              >
                Mobile Number · मोबाइल नंबर *
              </label>
              <input
                id="typing-phone"
                type="tel"
                required
                placeholder="10-digit mobile number"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-mono text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="typing-notes"
              className="block text-sm font-medium text-slate-800"
            >
              Matter / Text Instructions · टाइपिंग का विवरण या नोट्स
            </label>
            <textarea
              id="typing-notes"
              rows={4}
              placeholder="Write names, case/address details, or draft instructions in Hindi/English/Hinglish..."
              value={draftText}
              onChange={(e) => setDraftText(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <AttachmentUploader
            attachments={attachments}
            onChange={setAttachments}
          />

          <label className="flex min-h-[52px] cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 hover:bg-slate-100 transition-colors">
            <div className="flex items-center gap-2.5">
              <Zap className="h-4 w-4 text-amber-600 shrink-0" />
              <div>
                <p className="text-sm font-medium text-slate-900">
                  Urgent Processing (Within 1 Hour) · अर्जेंट टाइपिंग
                </p>
                <p className="text-xs text-slate-500">
                  Priority queue at typing counter (+₹50)
                </p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={urgent}
              onChange={(e) => setUrgent(e.target.checked)}
              className="h-5 w-5 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
            />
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
            Submit Typing Request · {formatINR(totalAmount)}
          </button>
        </form>

        <aside className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <Keyboard className="h-5 w-5 text-blue-700 shrink-0" />
            <h3 className="text-base font-bold text-slate-900">
              Estimate Summary · अनुमानित शुल्क
            </h3>
          </div>

          <div className="divide-y divide-slate-100 border-y border-slate-200">
            {feeBreakdown.map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between gap-3 py-3 text-sm"
              >
                <span className="text-slate-600">{item.label}</span>
                <span className="font-mono font-medium text-slate-900 tabular-nums shrink-0">
                  {formatINR(item.amount)}
                </span>
              </div>
            ))}
          </div>

          <div className="flex items-baseline justify-between">
            <span className="text-sm font-semibold text-slate-900">
              Total Estimate
            </span>
            <span className="text-2xl font-bold font-mono text-blue-700 tabular-nums">
              {formatINR(totalAmount)}
            </span>
          </div>

          <p className="text-xs leading-relaxed text-slate-500">
            Final page count is confirmed after formatting on A4 / Legal Bond paper. Draft preview can be reviewed at Court Parisar desk before final printing.
          </p>
        </aside>
      </div>
    </div>
  );
};
