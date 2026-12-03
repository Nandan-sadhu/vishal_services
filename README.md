# VISHAL SERVICES – DIGITAL SERVICE CENTER WEB APPLICATION

A complete, modern, commercial-grade digital service center web application built for **VISHAL SERVICES**.

Vishal Services provides Xerox, photocopying, document printing, scanning, lamination, spiral binding, Aadhaar assistance, AEPS cash withdrawals (via authorized banking partner), utility bill payments (BBPS), flight/train ticket bookings, and online government form filling.

---

## 🌟 Key Highlights

1. **Document Drop Portal (`/upload`) - Flagship Feature**:
   - Designed for non-technical customers who don't know how to send documents through email.
   - Customers simply open the site, enter their Name & Mobile number, choose a service, and drag-and-drop their files (PDF, JPG, PNG, DOCX, XLSX up to 25MB).
   - Generates an instant reference code (e.g. `VS-20261124-78A1`).
   - Automatically dispatches an alert email to the business with the customer's instructions and attached files.
   - Beautiful receipt screen with 1-click copy code and WhatsApp confirmation.

2. **Real-Time Request Tracking (`/track`)**:
   - Customers track their job status by entering their Submission ID and Registered Mobile Number.
   - Visual timeline stepper: `Received` &rarr; `Queued` &rarr; `In Progress` &rarr; `Ready for Pickup`.
   - Displays center remarks intended for the customer.
   - Secure: Never exposes internal admin notes or other customer files.

3. **Complete Services Catalog (`/services`)**:
   - 30+ categorized services across 6 categories:
     - Xerox & Printing
     - Aadhaar Assistance
     - Banking & Financial (AEPS)
     - Bill Payments (BBPS)
     - Ticket Booking
     - Online & Government Forms
   - Real-time search by keyword, estimated completion times, pricing guidelines, detailed modals, and pre-filled WhatsApp enquiry buttons.

4. **Secure Admin Document Management Dashboard (`/admin`)**:
   - Protected by bcrypt password authentication and JWT session cookies.
   - **Default Admin Account**: `admin@vishalservices.com` | Password: `VishalAdmin2026!`
   - Overview metrics: Total Uploads, Today's Jobs, Queue Pending, In Progress, Completed, Total Customers.
   - Real-time search and filtering by status and service.
   - Open individual submissions, download individual files, or download **All Files as a ZIP** (including an auto-generated printable `JOB_SHEET.txt`).
   - One-click **Print Job Sheet** formatted for physical envelopes / counter job trays.
   - Internal notes editor, customer remarks updater, and status audit trail.
   - Business settings editor (`/admin/settings`) to update phone numbers, WhatsApp, opening hours, and recipient emails.

5. **WhatsApp Integration**:
   - Floating interactive WhatsApp widget across every page.
   - Pre-filled enquiry prompts and quick-response assistant.

6. **About Us (`/about`) & Contact Us (`/contact`)**:
   - Authentic business mission, privacy guarantee, patient support for seniors/students.
   - Physical address, interactive map landmark card, opening hours, and online enquiry form saving directly to the admin inquiries database.

---

## 🚀 Getting Started

### 1. Installation
```bash
cd C:\Users\nanda\.gemini\antigravity\scratch\vishal-services
npm install
```

### 2. Run in Development Mode
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 3. Production Build & Start
```bash
npm run build
npm run start
```

### 4. Admin Credentials
- **URL**: `http://localhost:3000/admin/login`
- **Email**: `admin@vishalservices.com`
- **Password**: `VishalAdmin2026!`

---

## 🔒 Security Architecture
- **Private Storage Vault**: Uploaded files are stored in `data/uploads/documents` (outside the `public/` directory), preventing unauthorized directory listing or file browsing.
- **Controlled File Streaming**: Files are only accessible via authenticated admin endpoints (`/api/admin/documents/[id]/download` and `/api/admin/submissions/[id]/zip`).
- **File Validation**: Strict whitelist of extensions (`.pdf`, `.jpg`, `.jpeg`, `.png`, `.doc`, `.docx`, `.xls`, `.xlsx`) and 25MB per file size limit.
- **Sensitive Data Protection**: No Aadhaar OTPs, banking PINs, or biometric data are ever requested or stored.
- **Supabase / PostgreSQL Ready**: Full SQL schema provided in `supabase/schema.sql` with Row Level Security (RLS) policies and indexing.
