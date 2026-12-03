export type SubmissionStatus =
  | 'RECEIVED'
  | 'PENDING_PRINTING'
  | 'PRINTING_IN_PROGRESS'
  | 'COMPLETED'
  | 'CUSTOMER_CONTACT_REQUIRED';

export interface AdminUser {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  role: 'super_admin' | 'staff';
  createdAt: string;
  lastLogin?: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  createdAt: string;
}

export type ServiceCategory =
  | 'xerox-printing'
  | 'aadhaar-services'
  | 'banking-financial'
  | 'bill-payments'
  | 'ticket-booking'
  | 'online-government';

export interface ServiceItem {
  id: string;
  slug: string;
  category: ServiceCategory;
  categoryName: string;
  name: string;
  description: string;
  detailedInfo?: string;
  estimatedTime: string;
  pricingNote?: string;
  iconName: string;
  isPopular?: boolean;
}

export interface UploadedDocument {
  id: string;
  submissionId: string;
  originalFilename: string;
  storedFilename: string;
  fileSize: number; // in bytes
  mimeType: string;
  storagePath: string;
  createdAt: string;
}

export interface DocumentSubmission {
  id: string;
  submissionCode: string; // e.g. VS-20261124-78A2
  customerId?: string;
  customerName: string;
  customerPhone: string;
  serviceId: string;
  serviceName: string;
  instructions?: string;
  status: SubmissionStatus;
  adminRemarks?: string; // Visible to customer in tracking
  internalNotes?: string; // Strictly internal for admin staff only
  files: UploadedDocument[];
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

export interface SubmissionStatusHistory {
  id: string;
  submissionId: string;
  submissionCode: string;
  oldStatus: SubmissionStatus;
  newStatus: SubmissionStatus;
  changedBy: string;
  notes?: string;
  createdAt: string;
}

export interface BusinessSettings {
  id: string;
  businessName: string;
  tagline: string;
  phone: string;
  altPhone?: string;
  whatsappNumber: string;
  emailRecipient: string;
  address: string;
  landmark: string;
  city: string;
  pincode: string;
  googleMapsUrl: string;
  openingHoursWeekday: string;
  openingHoursSunday: string;
  maxFileSizeMb: number; // e.g. 25 MB
  allowedExtensions: string[];
  retentionDays: number; // e.g. 30 days
  smtpConfigured: boolean;
  resendApiKeySet: boolean;
}

export interface ContactEnquiry {
  id: string;
  name: string;
  phone: string;
  email?: string;
  serviceOfInterest?: string;
  message: string;
  status: 'NEW' | 'CONTACTED' | 'RESOLVED';
  createdAt: string;
}
