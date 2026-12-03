import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import {
  AdminUser,
  Customer,
  ServiceItem,
  DocumentSubmission,
  UploadedDocument,
  SubmissionStatusHistory,
  BusinessSettings,
  ContactEnquiry,
} from './types';

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

export interface DatabaseSchema {
  admins: AdminUser[];
  customers: Customer[];
  services: ServiceItem[];
  submissions: DocumentSubmission[];
  statusHistory: SubmissionStatusHistory[];
  settings: BusinessSettings;
  contactEnquiries: ContactEnquiry[];
}

export const DEFAULT_SERVICES: ServiceItem[] = [
  // A. Xerox & Printing
  {
    id: 'srv-bw-xerox',
    slug: 'black-and-white-photocopy',
    category: 'xerox-printing',
    categoryName: 'Xerox & Printing',
    name: 'Black & White Photocopy',
    description: 'High-speed single and double-sided B/W photocopies with crisp clarity on 75 GSM to 100 GSM paper.',
    detailedInfo: 'High-speed industrial Xerox machines delivering sharp text and clear graphics. Bulk discounts available for schools, colleges, and offices.',
    estimatedTime: 'Instant (2-5 mins)',
    pricingNote: 'Starting at ₹2/page',
    iconName: 'Copy',
    isPopular: true,
  },
  {
    id: 'srv-color-xerox',
    slug: 'color-photocopy',
    category: 'xerox-printing',
    categoryName: 'Xerox & Printing',
    name: 'Color Photocopy & Printing',
    description: 'Vibrant laser color copying and document printing on premium bond and glossy paper.',
    detailedInfo: 'High-resolution color printing for charts, project reports, certificates, and marketing brochures.',
    estimatedTime: '2-10 mins',
    pricingNote: 'Starting at ₹10/page',
    iconName: 'Printer',
    isPopular: true,
  },
  {
    id: 'srv-doc-printing',
    slug: 'document-printing',
    category: 'xerox-printing',
    categoryName: 'Xerox & Printing',
    name: 'Document Printing (PDF/Word)',
    description: 'Direct printing from WhatsApp, Pen Drive, Google Drive, or our Document Drop Portal.',
    detailedInfo: 'Send your assignments, legal documents, stamp papers, or office forms and collect them instantly.',
    estimatedTime: '5-15 mins',
    pricingNote: 'A4 / Legal / A3 sizes available',
    iconName: 'FileText',
    isPopular: true,
  },
  {
    id: 'srv-photo-printing',
    slug: 'photo-printing',
    category: 'xerox-printing',
    categoryName: 'Xerox & Printing',
    name: 'Glossy Photo Printing',
    description: 'Studio-grade photo printing in 4x6, 5x7, 8x10, and A4 sizes on high-gloss water-resistant paper.',
    detailedInfo: 'Preserve your family memories, vacation photos, and event captures in vivid, fade-resistant color.',
    estimatedTime: '10-20 mins',
    pricingNote: 'From 4x6 up to A4 photo sheet',
    iconName: 'Image',
    isPopular: false,
  },
  {
    id: 'srv-passport-photo',
    slug: 'passport-size-photos',
    category: 'xerox-printing',
    categoryName: 'Xerox & Printing',
    name: 'Passport Size Photos (Instant)',
    description: 'Instant 8, 16, or 32 copies with custom background (White/Blue), studio lighting, and digital touch-up.',
    detailedInfo: 'Strictly compliant with Passport, Visa, PAN Card, Driving License, and Government job guidelines.',
    estimatedTime: '10 mins',
    pricingNote: '8 Photos @ ₹50 | 16 Photos @ ₹80',
    iconName: 'UserSquare2',
    isPopular: true,
  },
  {
    id: 'srv-doc-scanning',
    slug: 'document-scanning',
    category: 'xerox-printing',
    categoryName: 'Xerox & Printing',
    name: 'High-Resolution Document Scanning',
    description: 'Scan books, ID cards, mark sheets, and deeds to PDF, JPEG, or TIFF with OCR searchability.',
    detailedInfo: 'Multi-page feeder for fast bulk scanning. Sent directly to your email or WhatsApp on the spot.',
    estimatedTime: 'Instant',
    pricingNote: 'Starting at ₹5/page',
    iconName: 'ScanLine',
    isPopular: false,
  },
  {
    id: 'srv-lamination',
    slug: 'lamination',
    category: 'xerox-printing',
    categoryName: 'Xerox & Printing',
    name: 'Document Lamination',
    description: 'Heavy-duty 125 to 250 micron thermal lamination for Aadhaar cards, certificates, and marksheets.',
    detailedInfo: 'Protects critical documents from water, tears, dust, and aging with crystal clear gloss finish.',
    estimatedTime: '5 mins',
    pricingNote: 'ID size: ₹20 | A4: ₹30 | Legal: ₹40',
    iconName: 'Layers',
    isPopular: true,
  },
  {
    id: 'srv-spiral-binding',
    slug: 'spiral-binding',
    category: 'xerox-printing',
    categoryName: 'Xerox & Printing',
    name: 'Spiral & Soft Binding',
    description: 'Spiral ring binding, comb binding, and thermal soft covers for project reports and books.',
    detailedInfo: 'Includes heavy transparent OHP front sheet and sturdy card back sheet. Ideal for college projects and manuals.',
    estimatedTime: '15-30 mins',
    pricingNote: 'Starting at ₹40/booklet',
    iconName: 'BookOpen',
    isPopular: false,
  },
  {
    id: 'srv-resume-printing',
    slug: 'resume-printing-making',
    category: 'xerox-printing',
    categoryName: 'Xerox & Printing',
    name: 'Resume Design & Printing',
    description: 'Professional ATS-friendly CV/Resume formatting, typing, editing, and bond paper printing.',
    detailedInfo: 'Stand out in job interviews with sleek layouts, clear typography, and executive-grade paper stock.',
    estimatedTime: '20-45 mins',
    pricingNote: 'Design + 5 prints @ ₹150',
    iconName: 'FileCheck',
    isPopular: true,
  },

  // B. Aadhaar Services
  {
    id: 'srv-aadhaar-download',
    slug: 'aadhaar-download-assistance',
    category: 'aadhaar-services',
    categoryName: 'Aadhaar Assistance',
    name: 'Aadhaar Download & Print',
    description: 'Assistance in downloading official e-Aadhaar via UIDAI portal with OTP and color card printing.',
    detailedInfo: 'Fast retrieval of your electronic Aadhaar letter. We assist in opening the password-protected PDF and printing it cleanly.',
    estimatedTime: '5-10 mins',
    pricingNote: 'Service fee + Print charge',
    iconName: 'CreditCard',
    isPopular: true,
  },
  {
    id: 'srv-aadhaar-update',
    slug: 'aadhaar-update-guidance',
    category: 'aadhaar-services',
    categoryName: 'Aadhaar Assistance',
    name: 'Aadhaar Update Guidance & Booking',
    description: 'Guidance for name, address, DOB correction, biometric update appointment booking at official Seva Kendra.',
    detailedInfo: 'We check your supporting valid document checklist and book the nearest official UIDAI appointment slot.',
    estimatedTime: '15 mins',
    pricingNote: 'Nominal service guidance fee',
    iconName: 'CheckCircle2',
    isPopular: false,
  },
  {
    id: 'srv-aadhaar-pvc',
    slug: 'aadhaar-pvc-card-order',
    category: 'aadhaar-services',
    categoryName: 'Aadhaar Assistance',
    name: 'Official Aadhaar PVC Card Order',
    description: 'Assistance in ordering weather-proof, pocket-sized secure official UIDAI PVC card delivered to your home.',
    detailedInfo: 'Authentic PVC card with hologram, microtext, ghost image, and secure QR code delivered by speed post.',
    estimatedTime: '10 mins to apply',
    pricingNote: 'UIDAI fee + nominal assistance fee',
    iconName: 'ShieldCheck',
    isPopular: true,
  },
  {
    id: 'srv-aadhaar-kyc',
    slug: 'aadhaar-kyc-assistance',
    category: 'aadhaar-services',
    categoryName: 'Aadhaar Assistance',
    name: 'Aadhaar KYC Verification Assistance',
    description: 'Assistance with paperless offline e-KYC XML generation and Masked Aadhaar download for bank/SIM verification.',
    detailedInfo: 'Protect your privacy using Masked Aadhaar which hides the first 8 digits as recommended by RBI.',
    estimatedTime: '10 mins',
    pricingNote: 'Service assistance fee',
    iconName: 'Shield',
    isPopular: false,
  },

  // C. Banking & Financial Services
  {
    id: 'srv-aeps-cash',
    slug: 'aeps-cash-withdrawal',
    category: 'banking-financial',
    categoryName: 'Banking & Financial',
    name: 'Aadhaar Cash Withdrawal (AEPS)',
    description: 'Instant cash withdrawal through authorized banking correspondent partner using Aadhaar biometric authentication.',
    detailedInfo: 'No ATM card needed. Withdraw cash from your linked bank account securely using your fingerprint at our authorized counter.',
    estimatedTime: '3-5 mins',
    pricingNote: 'Authorized transaction partner',
    iconName: 'Banknote',
    isPopular: true,
  },
  {
    id: 'srv-balance-enquiry',
    slug: 'balance-enquiry',
    category: 'banking-financial',
    categoryName: 'Banking & Financial',
    name: 'Balance Enquiry & Mini Statement',
    description: 'Check bank account balance and get printed last 5-10 transactions receipt on the spot.',
    detailedInfo: 'Supports all major nationalized, private, and Gramin banks across India.',
    estimatedTime: '2 mins',
    pricingNote: 'Free with transactions / nominal fee',
    iconName: 'Receipt',
    isPopular: false,
  },
  {
    id: 'srv-money-transfer',
    slug: 'domestic-money-transfer',
    category: 'banking-financial',
    categoryName: 'Banking & Financial',
    name: 'Domestic Money Transfer (DMT)',
    description: 'Instant IMPS money transfer to any bank account in India 24x7, even on bank holidays and Sundays.',
    detailedInfo: 'Quick funds transfer for family support, rent, fees, and vendor payments with instant SMS confirmation.',
    estimatedTime: '5 mins',
    pricingNote: 'Standard RBI remittance slab rates',
    iconName: 'Send',
    isPopular: true,
  },

  // D. Bill Payments
  {
    id: 'srv-electricity-bill',
    slug: 'electricity-bill-payment',
    category: 'bill-payments',
    categoryName: 'Utility Bill Payments',
    name: 'Electricity Bill Payment',
    description: 'Instant BBPS payment for state electricity boards with instant computerized receipt.',
    detailedInfo: 'Never miss due dates or face late fees. Instant clearance and verified confirmation receipt provided.',
    estimatedTime: '3 mins',
    pricingNote: 'Zero to nominal processing charge',
    iconName: 'Zap',
    isPopular: true,
  },
  {
    id: 'srv-water-gas-bill',
    slug: 'water-gas-bill-payment',
    category: 'bill-payments',
    categoryName: 'Utility Bill Payments',
    name: 'Water & Piped Gas Bill Payment',
    description: 'Pay Municipal Corporation water tax and piped natural gas (PNG) / LPG cylinder booking.',
    detailedInfo: 'Instant payment for IGL, Adani Gas, HP Gas, Indane, Bharat Gas, and city Jal Boards.',
    estimatedTime: '3 mins',
    pricingNote: 'Instant receipt provided',
    iconName: 'Flame',
    isPopular: false,
  },
  {
    id: 'srv-mobile-dth',
    slug: 'mobile-dth-recharge',
    category: 'bill-payments',
    categoryName: 'Utility Bill Payments',
    name: 'Mobile & DTH Recharge',
    description: 'Prepaid & Postpaid recharges for Jio, Airtel, Vi, BSNL, Tata Play, Airtel Digital TV, and Sun Direct.',
    detailedInfo: 'We help you choose the best validity packs, unlimited 5G offers, and OTT bundle plans.',
    estimatedTime: 'Instant (1 min)',
    pricingNote: 'Best cashback and offer recommendation',
    iconName: 'Smartphone',
    isPopular: true,
  },
  {
    id: 'srv-broadband-fastag',
    slug: 'broadband-fastag-recharge',
    category: 'bill-payments',
    categoryName: 'Utility Bill Payments',
    name: 'Broadband & FASTag Recharge',
    description: 'Instant fiber internet bill payments and vehicle FASTag instant wallet top-ups.',
    detailedInfo: 'Avoid toll booth delays with prompt FASTag recharges across all issuing banks.',
    estimatedTime: '2 mins',
    pricingNote: 'Instant confirmation SMS',
    iconName: 'Wifi',
    isPopular: false,
  },

  // E. Ticket Booking
  {
    id: 'srv-flight-booking',
    slug: 'flight-ticket-booking',
    category: 'ticket-booking',
    categoryName: 'Ticket Booking',
    name: 'Domestic & International Flight Booking',
    description: 'Best flight search, ticket booking, web check-in, seat selection, and boarding pass printing.',
    detailedInfo: 'Compare all airlines (IndiGo, Air India, SpiceJet, etc.) to get the lowest fares and luggage options.',
    estimatedTime: '15 mins',
    pricingNote: 'Lowest agency fare + Boarding print',
    iconName: 'Plane',
    isPopular: true,
  },
  {
    id: 'srv-train-booking',
    slug: 'train-ticket-booking',
    category: 'ticket-booking',
    categoryName: 'Ticket Booking',
    name: 'IRCTC Train Ticket Booking Assistance',
    description: 'Assistance with Sleeper, 3AC, 2AC, Tatkal train ticket reservations and PNR status tracking.',
    detailedInfo: 'Clear advice on confirmation probabilities, alternative trains, and cancellation refunds.',
    estimatedTime: '10-20 mins',
    pricingNote: 'Authorized IRCTC agent booking',
    iconName: 'Train',
    isPopular: true,
  },
  {
    id: 'srv-bus-hotel',
    slug: 'bus-hotel-booking',
    category: 'ticket-booking',
    categoryName: 'Ticket Booking',
    name: 'Interstate Bus & Hotel Booking',
    description: 'AC Sleeper, Volvo bus tickets, and budget or family hotel reservations across India.',
    detailedInfo: 'Direct live seat layouts, boarding point selection, and printable hotel vouchers.',
    estimatedTime: '10 mins',
    pricingNote: 'Best price guaranteed',
    iconName: 'Bus',
    isPopular: false,
  },

  // F. Online & Government Services
  {
    id: 'srv-pan-card',
    slug: 'pan-card-assistance',
    category: 'online-government',
    categoryName: 'Online & Government',
    name: 'New PAN Card & Correction Assistance',
    description: 'Assistance with Form 49A application, lost PAN re-issue, and correction of Name/DOB/Father name.',
    detailedInfo: 'Complete documentation scan, biometric/OTP submission, e-PAN delivered in 48-72 hours, physical card to home.',
    estimatedTime: '15-25 mins',
    pricingNote: 'Government fee + processing charge',
    iconName: 'Contact',
    isPopular: true,
  },
  {
    id: 'srv-voter-id',
    slug: 'voter-id-card-assistance',
    category: 'online-government',
    categoryName: 'Online & Government',
    name: 'Voter ID Application & Correction',
    description: 'Assistance with Election Commission Form 6 (New Voter), Form 8 (Shift of residence/Correction).',
    detailedInfo: 'Track EPIC number, download digital e-EPIC card, and link Aadhaar with Voter ID.',
    estimatedTime: '15 mins',
    pricingNote: 'Nominal online filling fee',
    iconName: 'Vote',
    isPopular: false,
  },
  {
    id: 'srv-passport-assistance',
    slug: 'passport-application-assistance',
    category: 'online-government',
    categoryName: 'Online & Government',
    name: 'Passport Seva Kendra Appointment',
    description: 'Online application filling, document checklist verification, fee payment, and PSK appointment booking.',
    detailedInfo: 'Guidance on required original documents, Annexures, police verification procedure, and appointment slip printing.',
    estimatedTime: '30 mins',
    pricingNote: 'Complete application support',
    iconName: 'Globe2',
    isPopular: false,
  },
  {
    id: 'srv-exam-job-forms',
    slug: 'online-form-filling-exam-jobs',
    category: 'online-government',
    categoryName: 'Online & Government',
    name: 'Job Applications & Exam Registration',
    description: 'Error-free online form submission for SSC, UPSC, Railway, Police, Banking, CUET, NEET, and JEE.',
    detailedInfo: 'Exact photo and signature resizing to required KB specifications, document conversion, fee payment, and final printout.',
    estimatedTime: '20-40 mins',
    pricingNote: 'Form filling fee + exam fee',
    iconName: 'GraduationCap',
    isPopular: true,
  },
  {
    id: 'srv-scholarship-forms',
    slug: 'scholarship-forms-assistance',
    category: 'online-government',
    categoryName: 'Online & Government',
    name: 'Scholarship Forms & College Admissions',
    description: 'Assistance with National Scholarship Portal (NSP), State scholarship schemes, and university admission portals.',
    detailedInfo: 'Assistance in attaching income certificate, caste certificate, domicile, and fee receipts cleanly.',
    estimatedTime: '25 mins',
    pricingNote: 'Affordable student rates',
    iconName: 'Award',
    isPopular: false,
  },
];

export const DEFAULT_SETTINGS: BusinessSettings = {
  id: 'settings-1',
  businessName: 'VISHAL SERVICES',
  tagline: 'Your One-Stop Digital Service Destination',
  phone: '+91 9334930996',
  whatsappNumber: '919334930996',
  emailRecipient: 'poonamdevi25@gmail.com',
  address: 'Shop No - G27 KailashDham Hill View Colony Dimna Road Mango Near Suman Hotel Jamshedpur Jharkhand - 831018',
  landmark: 'Near Suman Hotel, Dimna Road, Mango',
  city: 'Jamshedpur, Jharkhand',
  pincode: '831018',
  googleMapsUrl: 'https://maps.google.com/?q=vishal+services%2C+Shop+No+G27+KailashDham+Hill+View+Colony+Dimna+Road+Mango+Jamshedpur+831018',
  openingHoursWeekday: 'Monday to Sunday: 8:30 AM – 9:00 PM',
  openingHoursSunday: 'All 7 Days Working',
  maxFileSizeMb: 25,
  allowedExtensions: ['pdf', 'jpg', 'jpeg', 'png', 'doc', 'docx', 'xls', 'xlsx'],
  retentionDays: 30,
  smtpConfigured: false,
  resendApiKeySet: false,
};

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function buildDefaultAdmins(): AdminUser[] {
  const salt1 = bcrypt.genSaltSync(10);
  const salt2 = bcrypt.genSaltSync(10);
  const nowIso = new Date().toISOString();

  return [
    {
      id: 'admin-1',
      email: 'admin@vishalservices.com',
      name: 'Vishal Sharma (Manager)',
      role: 'super_admin',
      passwordHash: bcrypt.hashSync('VishalAdmin2026!', salt1),
      createdAt: nowIso,
    },
    {
      id: 'admin-2',
      email: 'nandan',
      name: 'Nandan Sadhu (Admin)',
      role: 'super_admin',
      passwordHash: bcrypt.hashSync('Nandan@7110', salt2),
      createdAt: nowIso,
    },
  ];
}

function getInitialDatabase(): DatabaseSchema {
  const defaultAdmins = buildDefaultAdmins();

  const sampleSubmissions: DocumentSubmission[] = [
    {
      id: 'sub-sample-1',
      submissionCode: 'VS-20261124-78A1',
      customerName: 'Ramesh Verma',
      customerPhone: '9876512345',
      serviceId: 'srv-bw-xerox',
      serviceName: 'Black & White Photocopy',
      instructions: 'Please take 3 copies of each page, back-to-back (duplex) on 80 GSM paper.',
      status: 'PRINTING_IN_PROGRESS',
      adminRemarks: 'Printing currently on high-speed machine. Will be ready in 10 minutes.',
      internalNotes: 'Customer confirmed pickup at 4:30 PM.',
      files: [
        {
          id: 'doc-sample-1',
          submissionId: 'sub-sample-1',
          originalFilename: 'Project_Report_Final.pdf',
          storedFilename: 'sample-project-report.pdf',
          fileSize: 2450000,
          mimeType: 'application/pdf',
          storagePath: 'sample-project-report.pdf',
          createdAt: new Date(Date.now() - 3600000).toISOString(),
        },
      ],
      createdAt: new Date(Date.now() - 3600000).toISOString(),
      updatedAt: new Date(Date.now() - 1800000).toISOString(),
    },
    {
      id: 'sub-sample-2',
      submissionCode: 'VS-20261124-94B2',
      customerName: 'Pooja Sharma',
      customerPhone: '9812345678',
      serviceId: 'srv-passport-photo',
      serviceName: 'Passport Size Photos (Instant)',
      instructions: 'Need 16 copies with white background for Visa application.',
      status: 'RECEIVED',
      adminRemarks: 'We have received your photo. Processing digital background adjustment.',
      internalNotes: 'White background check needed.',
      files: [
        {
          id: 'doc-sample-2',
          submissionId: 'sub-sample-2',
          originalFilename: 'Pooja_Portrait.jpg',
          storedFilename: 'sample-pooja-portrait.jpg',
          fileSize: 1850000,
          mimeType: 'image/jpeg',
          storagePath: 'sample-pooja-portrait.jpg',
          createdAt: new Date(Date.now() - 7200000).toISOString(),
        },
      ],
      createdAt: new Date(Date.now() - 7200000).toISOString(),
      updatedAt: new Date(Date.now() - 7200000).toISOString(),
    },
    {
      id: 'sub-sample-3',
      submissionCode: 'VS-20261123-55C3',
      customerName: 'Amit Kumar',
      customerPhone: '9765432100',
      serviceId: 'srv-pan-card',
      serviceName: 'New PAN Card & Correction Assistance',
      instructions: 'Applying for correction of date of birth in PAN card as per 10th marksheet.',
      status: 'COMPLETED',
      adminRemarks: 'Documents printed, verified and online application submitted. Acknowledgement receipt ready.',
      internalNotes: 'Ack No: 882910488 handed over.',
      files: [
        {
          id: 'doc-sample-3',
          submissionId: 'sub-sample-3',
          originalFilename: 'Aadhaar_Card_Front_Back.pdf',
          storedFilename: 'sample-aadhaar.pdf',
          fileSize: 1200000,
          mimeType: 'application/pdf',
          storagePath: 'sample-aadhaar.pdf',
          createdAt: new Date(Date.now() - 86400000).toISOString(),
        },
      ],
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      updatedAt: new Date(Date.now() - 43200000).toISOString(),
      completedAt: new Date(Date.now() - 43200000).toISOString(),
    },
  ];

  return {
    admins: defaultAdmins,
    customers: [
      {
        id: 'cust-1',
        name: 'Ramesh Verma',
        phone: '9876512345',
        createdAt: new Date(Date.now() - 3600000).toISOString(),
      },
      {
        id: 'cust-2',
        name: 'Pooja Sharma',
        phone: '9812345678',
        createdAt: new Date(Date.now() - 7200000).toISOString(),
      },
    ],
    services: DEFAULT_SERVICES,
    submissions: sampleSubmissions,
    statusHistory: [
      {
        id: 'hist-1',
        submissionId: 'sub-sample-1',
        submissionCode: 'VS-20261124-78A1',
        oldStatus: 'RECEIVED',
        newStatus: 'PRINTING_IN_PROGRESS',
        changedBy: 'Vishal Sharma',
        notes: 'Loaded into Canon ImageRUNNER',
        createdAt: new Date(Date.now() - 1800000).toISOString(),
      },
    ],
    settings: DEFAULT_SETTINGS,
    contactEnquiries: [
      {
        id: 'enq-1',
        name: 'Sunil Mehta',
        phone: '9988776655',
        email: 'sunil.mehta@example.com',
        serviceOfInterest: 'Flight Ticket Booking',
        message: 'Looking for 3 flight tickets to Mumbai next Friday morning.',
        status: 'NEW',
        createdAt: new Date(Date.now() - 10800000).toISOString(),
      },
    ],
  };
}

export function readDatabase(): DatabaseSchema {
  ensureDataDir();
  if (!fs.existsSync(DB_FILE)) {
    const initial = getInitialDatabase();
    writeDatabase(initial);
    return initial;
  }

  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as DatabaseSchema;
    // ensure services, settings, and default admins exist if upgraded
    if (!parsed.admins) {
      parsed.admins = [];
    }
    const existingAdminEmails = new Set(
      parsed.admins.map((a) => a.email.toLowerCase())
    );
    const defaults = buildDefaultAdmins();
    let adminsAdded = false;
    for (const def of defaults) {
      if (!existingAdminEmails.has(def.email.toLowerCase())) {
        parsed.admins.push(def);
        adminsAdded = true;
      }
    }
    if (adminsAdded) {
      writeDatabase(parsed);
    }
    if (!parsed.services || parsed.services.length === 0) {
      parsed.services = DEFAULT_SERVICES;
    }
    if (!parsed.settings) {
      parsed.settings = DEFAULT_SETTINGS;
    }
    return parsed;
  } catch (err) {
    console.error('Error reading db.json, returning initial:', err);
    return getInitialDatabase();
  }
}

export function writeDatabase(data: DatabaseSchema): void {
  ensureDataDir();
  const tempFile = `${DB_FILE}.tmp`;
  fs.writeFileSync(tempFile, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tempFile, DB_FILE);
}
