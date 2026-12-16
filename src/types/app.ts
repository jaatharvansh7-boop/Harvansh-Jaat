export type UserMode = 'customer' | 'partner' | 'admin';

export type CustomerTab =
  | 'estamp'
  | 'typing'
  | 'notary'
  | 'forms'
  | 'emitra'
  | 'track';

export type ServiceType = 'estamp' | 'typing' | 'notary' | 'emitra';

export type OrderStatus = 'Pending' | 'In Progress' | 'Ready' | 'Completed';

export type PaymentStatus = 'Unpaid' | 'Paid';

export type PartnerRole = 'Stamp Vendor' | 'Notary Advocate' | 'E-Mitra Operator';

export interface PartnerAccount {
  id: string;
  name: string;
  nameHi: string;
  role: PartnerRole;
  serviceTypes: ServiceType[];
  deskNumber: string;
  phone: string;
  pin: string;
}

export interface CommissionConfig {
  estamp: number;
  typing: number;
  notary: number;
  emitra: number;
}

export interface UploadedAttachment {
  id: string;
  name: string;
  sizeLabel: string;
  mimeType: string;
  previewDataUrl?: string;
}

export interface FeeLineItem {
  label: string;
  amount: number;
}

export interface ServiceOrder {
  id: string;
  orderCode: string;
  serviceType: ServiceType;
  serviceTitle: string;
  serviceTitleHi: string;
  customerName: string;
  customerPhone: string;
  summary: string;
  details: Record<string, string | number | boolean>;
  grossAmount: number;
  feeBreakdown: FeeLineItem[];
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  assignedPartnerId?: string;
  assignedPartnerName?: string;
  commissionSettled: boolean;
  commissionAmount?: number;
  netPartnerEarning?: number;
  attachments: UploadedAttachment[];
  partnerNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CommissionLedgerEntry {
  id: string;
  orderId: string;
  orderCode: string;
  serviceType: ServiceType;
  serviceTitle: string;
  partnerId: string;
  partnerName: string;
  grossAmount: number;
  commissionAmount: number;
  netEarning: number;
  recordedAt: string;
}

export interface FirebaseCustomConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId: string;
}

export type EmitraCategoryId =
  | 'certificates'
  | 'welfare'
  | 'banking'
  | 'farmer_recruitment';

export interface EmitraServiceItem {
  id: string;
  category: EmitraCategoryId;
  title: string;
  titleHi: string;
  baseFee: number;
  estimatedTime: string;
  requiredDocs: string[];
  requiredDocsHi: string[];
  notes: string;
}

export type TemplateId =
  | 'affidavit'
  | 'rent_agreement'
  | 'biodata'
  | 'certificate_guidance';
