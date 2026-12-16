import React from 'react';
import {
  CheckCircle2,
  Clock,
  FileCheck2,
  IndianRupee,
  Loader2,
  Paperclip,
  Trash2,
  Upload,
  AlertCircle,
} from 'lucide-react';
import { OrderStatus, PaymentStatus, UploadedAttachment } from '../types/app';

export const OrderStatusDisplay: React.FC<{ status: OrderStatus }> = ({
  status,
}) => {
  switch (status) {
    case 'Pending':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700">
          <Clock className="h-3.5 w-3.5 shrink-0" />
          <span>Pending · लंबित</span>
        </span>
      );
    case 'In Progress':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700">
          <Loader2 className="h-3.5 w-3.5 shrink-0" />
          <span>In Progress · प्रगति पर</span>
        </span>
      );
    case 'Ready':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700">
          <FileCheck2 className="h-3.5 w-3.5 shrink-0" />
          <span>Ready · तैयार</span>
        </span>
      );
    case 'Completed':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          <span>Completed · पूर्ण</span>
        </span>
      );
  }
};

export const PaymentStatusDisplay: React.FC<{ status: PaymentStatus }> = ({
  status,
}) => {
  if (status === 'Paid') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
        <span>Paid · भुगतान प्राप्त</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600">
      <AlertCircle className="h-3.5 w-3.5 shrink-0 text-amber-600" />
      <span>Unpaid · भुगतान शेष</span>
    </span>
  );
};

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function formatDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

interface AttachmentUploaderProps {
  attachments: UploadedAttachment[];
  onChange: (next: UploadedAttachment[]) => void;
  label?: string;
  helperText?: string;
}

export const AttachmentUploader: React.FC<AttachmentUploaderProps> = ({
  attachments,
  onChange,
  label = 'Upload Document Photos / Files (दस्तावेज़ फोटो अपलोड करें)',
  helperText = 'JPG, PNG, or PDF. Stored securely with your request.',
}) => {
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newAttachments: UploadedAttachment[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const kb = Math.max(1, Math.round(file.size / 1024));
      const sizeLabel = kb > 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`;
      let previewDataUrl: string | undefined;

      if (file.type.startsWith('image/') && file.size <= 800 * 1024) {
        previewDataUrl = await new Promise<string | undefined>((resolve) => {
          const reader = new FileReader();
          reader.onload = () =>
            resolve(typeof reader.result === 'string' ? reader.result : undefined);
          reader.onerror = () => resolve(undefined);
          reader.readAsDataURL(file);
        });
      }

      newAttachments.push({
        id: `att_${Date.now()}_${i}_${Math.random().toString(36).slice(2, 5)}`,
        name: file.name,
        sizeLabel,
        mimeType: file.type || 'application/octet-stream',
        previewDataUrl,
      });
    }

    onChange([...attachments, ...newAttachments]);
    e.target.value = '';
  };

  const removeAttachment = (id: string) => {
    onChange(attachments.filter((item) => item.id !== id));
  };

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-slate-800">{label}</label>
      <label className="flex min-h-[52px] cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700 transition-colors hover:border-blue-500 hover:bg-blue-50/40">
        <Upload className="h-4 w-4 text-blue-700 shrink-0" />
        <span>Choose Photos or Documents · फाइल चुनें</span>
        <input
          type="file"
          multiple
          accept="image/*,.pdf"
          onChange={handleFileChange}
          className="sr-only"
        />
      </label>
      <p className="text-xs text-slate-500">{helperText}</p>

      {attachments.length > 0 && (
        <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
          {attachments.map((att) => (
            <li
              key={att.id}
              className="flex items-center justify-between gap-3 px-3.5 py-2.5"
            >
              <div className="flex min-w-0 items-center gap-3">
                {att.previewDataUrl ? (
                  <img
                    src={att.previewDataUrl}
                    alt={att.name}
                    referrerPolicy="no-referrer"
                    className="h-9 w-9 rounded-md object-cover border border-slate-200 shrink-0"
                  />
                ) : (
                  <div className="flex h-9 w-9 items-center justify-center rounded-md bg-slate-100 text-slate-600 shrink-0">
                    <Paperclip className="h-4 w-4" />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-800">
                    {att.name}
                  </p>
                  <p className="text-xs text-slate-500 font-mono tabular-nums">
                    {att.sizeLabel}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => removeAttachment(att.id)}
                aria-label={`Remove ${att.name}`}
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-700 transition-colors shrink-0"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

interface BookingConfirmationProps {
  orderCode: string;
  title: string;
  grossAmount: number;
  onTrack: () => void;
  onDismiss: () => void;
}

export const BookingConfirmationBanner: React.FC<BookingConfirmationProps> = ({
  orderCode,
  title,
  grossAmount,
  onTrack,
  onDismiss,
}) => {
  return (
    <div className="rounded-xl border border-emerald-300 bg-emerald-50/70 p-4 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-sm font-semibold text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>Request Confirmed · बुकिंग दर्ज हो गई</span>
          </div>
          <p className="text-sm text-slate-800">
            Order ID{' '}
            <span className="font-mono font-semibold text-slate-900">
              {orderCode}
            </span>{' '}
            · {title} · Estimated{' '}
            <span className="font-mono font-semibold inline-flex items-center">
              <IndianRupee className="h-3.5 w-3.5" />
              {grossAmount}
            </span>
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onTrack}
            className="min-h-[44px] rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            Track Status · स्थिति देखें
          </button>
          <button
            type="button"
            onClick={onDismiss}
            className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
          >
            New Request
          </button>
        </div>
      </div>
    </div>
  );
};
