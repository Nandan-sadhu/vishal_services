-- ============================================================================
-- VISHAL SERVICES - COMPLETE DATABASE SCHEMA (POSTGRESQL / SUPABASE)
-- Digital Service Center, Xerox, Printing, Aadhaar & Online Services
-- Run this script once in your Supabase Project -> SQL Editor
-- ============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. ADMINS TABLE
CREATE TABLE IF NOT EXISTS admins (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'staff' CHECK (role IN ('super_admin', 'staff')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_login TIMESTAMP WITH TIME ZONE
);

-- 2. CUSTOMERS TABLE
CREATE TABLE IF NOT EXISTS customers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_customers_phone ON customers(phone);

-- 3. SERVICES TABLE
CREATE TABLE IF NOT EXISTS services (
    id VARCHAR(100) PRIMARY KEY,
    slug VARCHAR(150) UNIQUE NOT NULL,
    category VARCHAR(50) NOT NULL,
    category_name VARCHAR(100) NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    detailed_info TEXT,
    estimated_time VARCHAR(100),
    pricing_note VARCHAR(150),
    icon_name VARCHAR(100),
    is_popular BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_services_category ON services(category);

-- 4. DOCUMENT_SUBMISSIONS TABLE
CREATE TABLE IF NOT EXISTS document_submissions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    submission_code VARCHAR(50) UNIQUE NOT NULL,
    customer_id UUID REFERENCES customers(id) ON DELETE SET NULL,
    customer_name VARCHAR(255) NOT NULL,
    customer_phone VARCHAR(20) NOT NULL,
    service_id VARCHAR(100) NOT NULL DEFAULT 'custom-service',
    service_name VARCHAR(255) NOT NULL,
    instructions TEXT,
    status VARCHAR(50) DEFAULT 'RECEIVED' CHECK (
        status IN ('RECEIVED', 'PENDING_PRINTING', 'PRINTING_IN_PROGRESS', 'COMPLETED', 'CUSTOMER_CONTACT_REQUIRED')
    ),
    admin_remarks TEXT, -- Visible to customer on tracking page
    internal_notes TEXT, -- Strictly private to admin staff
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE
);
CREATE INDEX IF NOT EXISTS idx_submissions_code ON document_submissions(submission_code);
CREATE INDEX IF NOT EXISTS idx_submissions_phone ON document_submissions(customer_phone);
CREATE INDEX IF NOT EXISTS idx_submissions_status ON document_submissions(status);
CREATE INDEX IF NOT EXISTS idx_submissions_service ON document_submissions(service_id);
CREATE INDEX IF NOT EXISTS idx_submissions_created ON document_submissions(created_at DESC);

-- 5. UPLOADED_DOCUMENTS TABLE
CREATE TABLE IF NOT EXISTS uploaded_documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    submission_id UUID NOT NULL REFERENCES document_submissions(id) ON DELETE CASCADE,
    original_filename VARCHAR(255) NOT NULL,
    stored_filename VARCHAR(255) NOT NULL,
    file_size BIGINT NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    storage_path TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_documents_submission ON uploaded_documents(submission_id);

-- 6. SUBMISSION_STATUS_HISTORY TABLE
CREATE TABLE IF NOT EXISTS submission_status_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    submission_id UUID NOT NULL REFERENCES document_submissions(id) ON DELETE CASCADE,
    submission_code VARCHAR(50) NOT NULL,
    old_status VARCHAR(50) NOT NULL,
    new_status VARCHAR(50) NOT NULL,
    changed_by VARCHAR(255) NOT NULL,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_history_submission ON submission_status_history(submission_id);

-- 7. BUSINESS_SETTINGS TABLE
CREATE TABLE IF NOT EXISTS business_settings (
    id VARCHAR(50) PRIMARY KEY DEFAULT 'settings-1',
    business_name VARCHAR(255) DEFAULT 'VISHAL SERVICES',
    tagline TEXT DEFAULT 'Your One-Stop Digital Service Destination',
    phone VARCHAR(50) DEFAULT '+91 9334930996',
    alt_phone VARCHAR(50),
    whatsapp_number VARCHAR(50) DEFAULT '919334930996',
    email_recipient VARCHAR(255) DEFAULT 'poonamdevi25@gmail.com',
    address TEXT DEFAULT 'Shop No - G27 KailashDham Hill View Colony Dimna Road Mango Near Suman Hotel Jamshedpur Jharkhand - 831018',
    landmark VARCHAR(255) DEFAULT 'Near Suman Hotel, Dimna Road, Mango',
    city VARCHAR(100) DEFAULT 'Jamshedpur, Jharkhand',
    pincode VARCHAR(20) DEFAULT '831018',
    google_maps_url TEXT DEFAULT 'https://maps.google.com/?q=vishal+services%2C+Shop+No+G27+KailashDham+Hill+View+Colony+Dimna+Road+Mango+Jamshedpur+831018',
    opening_hours_weekday VARCHAR(255) DEFAULT 'Monday to Sunday: 8:30 AM – 9:00 PM',
    opening_hours_sunday VARCHAR(255) DEFAULT 'All 7 Days Working',
    max_file_size_mb INT DEFAULT 25,
    allowed_extensions TEXT[] DEFAULT ARRAY['pdf', 'jpg', 'jpeg', 'png', 'doc', 'docx', 'xls', 'xlsx'],
    retention_days INT DEFAULT 30,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Seed default settings row if missing
INSERT INTO business_settings (id) VALUES ('settings-1') ON CONFLICT (id) DO NOTHING;

-- 8. CONTACT_ENQUIRIES TABLE
CREATE TABLE IF NOT EXISTS contact_enquiries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(50) NOT NULL,
    email VARCHAR(255),
    service_of_interest VARCHAR(100),
    message TEXT NOT NULL,
    status VARCHAR(50) DEFAULT 'NEW' CHECK (status IN ('NEW', 'CONTACTED', 'RESOLVED')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_enquiries_status ON contact_enquiries(status);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- All reads/writes are performed server-side via Next.js API routes using the
-- SUPABASE_SERVICE_ROLE_KEY, keeping private customer data inaccessible via anon key.
-- ============================================================================

ALTER TABLE admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE document_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE uploaded_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE submission_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE business_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_enquiries ENABLE ROW LEVEL SECURITY;

-- Public read-only access for services catalog
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read services" ON services;
CREATE POLICY "Public read services" ON services
    FOR SELECT
    USING (true);

-- ============================================================================
-- PRIVATE SUPABASE STORAGE BUCKET FOR CUSTOMER DOCUMENTS
-- ============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('customer-documents', 'customer-documents', false)
ON CONFLICT (id) DO NOTHING;
