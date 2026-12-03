import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import {
  DEFAULT_SERVICES,
  DEFAULT_SETTINGS,
  readDatabase,
  writeDatabase,
} from './db';
import { getSupabaseAdmin, isSupabaseEnabled } from './supabase';
import { deleteDocumentFile } from './storage';
import {
  AdminUser,
  BusinessSettings,
  ContactEnquiry,
  DocumentSubmission,
  ServiceItem,
  SubmissionStatus,
  SubmissionStatusHistory,
  UploadedDocument,
} from './types';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isUuid(val: string): boolean {
  return UUID_REGEX.test(val);
}

// ============================================================================
// ROW MAPPERS (PostgreSQL snake_case <-> TypeScript camelCase)
// ============================================================================

function mapServiceRow(row: Record<string, unknown>): ServiceItem {
  return {
    id: String(row.id),
    slug: String(row.slug),
    category: row.category as ServiceItem['category'],
    categoryName: String(row.category_name),
    name: String(row.name),
    description: String(row.description),
    detailedInfo: row.detailed_info ? String(row.detailed_info) : undefined,
    estimatedTime: String(row.estimated_time || ''),
    pricingNote: row.pricing_note ? String(row.pricing_note) : undefined,
    iconName: String(row.icon_name || 'FileText'),
    isPopular: Boolean(row.is_popular),
  };
}

function mapDocRow(row: Record<string, unknown>): UploadedDocument {
  return {
    id: String(row.id),
    submissionId: String(row.submission_id),
    originalFilename: String(row.original_filename),
    storedFilename: String(row.stored_filename),
    fileSize: Number(row.file_size),
    mimeType: String(row.mime_type),
    storagePath: String(row.storage_path),
    createdAt: String(row.created_at),
  };
}

function mapSubmissionRow(
  row: Record<string, unknown>,
  files: UploadedDocument[] = []
): DocumentSubmission {
  return {
    id: String(row.id),
    submissionCode: String(row.submission_code),
    customerId: row.customer_id ? String(row.customer_id) : undefined,
    customerName: String(row.customer_name),
    customerPhone: String(row.customer_phone),
    serviceId: String(row.service_id),
    serviceName: String(row.service_name),
    instructions: row.instructions ? String(row.instructions) : undefined,
    status: row.status as SubmissionStatus,
    adminRemarks: row.admin_remarks ? String(row.admin_remarks) : undefined,
    internalNotes: row.internal_notes ? String(row.internal_notes) : undefined,
    files,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
    completedAt: row.completed_at ? String(row.completed_at) : undefined,
  };
}

function mapHistoryRow(row: Record<string, unknown>): SubmissionStatusHistory {
  return {
    id: String(row.id),
    submissionId: String(row.submission_id),
    submissionCode: String(row.submission_code),
    oldStatus: row.old_status as SubmissionStatus,
    newStatus: row.new_status as SubmissionStatus,
    changedBy: String(row.changed_by),
    notes: row.notes ? String(row.notes) : undefined,
    createdAt: String(row.created_at),
  };
}

function mapAdminRow(row: Record<string, unknown>): AdminUser {
  return {
    id: String(row.id),
    email: String(row.email),
    passwordHash: String(row.password_hash),
    name: String(row.name),
    role: row.role as AdminUser['role'],
    createdAt: String(row.created_at),
    lastLogin: row.last_login ? String(row.last_login) : undefined,
  };
}

function mapSettingsRow(row: Record<string, unknown>): BusinessSettings {
  return {
    id: String(row.id || 'settings-1'),
    businessName: String(row.business_name || DEFAULT_SETTINGS.businessName),
    tagline: String(row.tagline || DEFAULT_SETTINGS.tagline),
    phone: String(row.phone || DEFAULT_SETTINGS.phone),
    altPhone: row.alt_phone ? String(row.alt_phone) : undefined,
    whatsappNumber: String(row.whatsapp_number || DEFAULT_SETTINGS.whatsappNumber),
    emailRecipient: String(row.email_recipient || DEFAULT_SETTINGS.emailRecipient),
    address: String(row.address || DEFAULT_SETTINGS.address),
    landmark: String(row.landmark || DEFAULT_SETTINGS.landmark),
    city: String(row.city || DEFAULT_SETTINGS.city),
    pincode: String(row.pincode || DEFAULT_SETTINGS.pincode),
    googleMapsUrl: String(row.google_maps_url || DEFAULT_SETTINGS.googleMapsUrl),
    openingHoursWeekday: String(
      row.opening_hours_weekday || DEFAULT_SETTINGS.openingHoursWeekday
    ),
    openingHoursSunday: String(
      row.opening_hours_sunday || DEFAULT_SETTINGS.openingHoursSunday
    ),
    maxFileSizeMb: Number(row.max_file_size_mb || DEFAULT_SETTINGS.maxFileSizeMb),
    allowedExtensions: Array.isArray(row.allowed_extensions)
      ? row.allowed_extensions.map(String)
      : DEFAULT_SETTINGS.allowedExtensions,
    retentionDays: Number(row.retention_days || DEFAULT_SETTINGS.retentionDays),
    smtpConfigured: Boolean(process.env.SMTP_HOST && process.env.SMTP_USER),
    resendApiKeySet: Boolean(process.env.RESEND_API_KEY),
  };
}

// ============================================================================
// AUTO-SEEDING HELPERS FOR SUPABASE
// ============================================================================

async function ensureSupabaseSeededServices(): Promise<ServiceItem[]> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase.from('services').select('*');

  if (error) {
    console.error('Supabase services query error:', error.message);
    return DEFAULT_SERVICES;
  }

  if (!data || data.length === 0) {
    const seedRows = DEFAULT_SERVICES.map((s) => ({
      id: s.id,
      slug: s.slug,
      category: s.category,
      category_name: s.categoryName,
      name: s.name,
      description: s.description,
      detailed_info: s.detailedInfo || null,
      estimated_time: s.estimatedTime,
      pricing_note: s.pricingNote || null,
      icon_name: s.iconName,
      is_popular: Boolean(s.isPopular),
    }));

    const { error: insertErr } = await supabase
      .from('services')
      .upsert(seedRows, { onConflict: 'id' });

    if (insertErr) {
      console.error('Failed seeding Supabase services:', insertErr.message);
    }
    return DEFAULT_SERVICES;
  }

  // Maintain consistent ordering matching DEFAULT_SERVICES
  const orderMap = new Map(DEFAULT_SERVICES.map((s, idx) => [s.id, idx]));
  return data
    .map(mapServiceRow)
    .sort((a, b) => (orderMap.get(a.id) ?? 999) - (orderMap.get(b.id) ?? 999));
}

async function ensureSupabaseDefaultAdmin(): Promise<void> {
  const supabase = getSupabaseAdmin();
  const { data: existingRows, error } = await supabase
    .from('admins')
    .select('email');

  if (error) {
    console.error('Supabase admins check error:', error.message);
    return;
  }

  const existingEmails = new Set(
    (existingRows || []).map((r) => String(r.email || '').toLowerCase().trim())
  );

  const requiredAdmins = [
    {
      email: 'admin@vishalservices.com',
      password: process.env.DEFAULT_ADMIN_PASSWORD || 'VishalAdmin2026!',
      name: 'Vishal Sharma (Manager)',
      role: 'super_admin',
    },
    {
      email: 'nandan',
      password: process.env.SECOND_ADMIN_PASSWORD || 'Nandan@7110',
      name: 'Nandan Sadhu (Admin)',
      role: 'super_admin',
    },
  ];

  const toInsert = requiredAdmins
    .filter((a) => !existingEmails.has(a.email.toLowerCase()))
    .map((a) => ({
      id: crypto.randomUUID(),
      email: a.email,
      password_hash: bcrypt.hashSync(a.password, bcrypt.genSaltSync(10)),
      name: a.name,
      role: a.role,
    }));

  if (toInsert.length > 0) {
    const { error: insertErr } = await supabase.from('admins').insert(toInsert);
    if (insertErr) {
      console.error('Failed seeding Supabase admin accounts:', insertErr.message);
    }
  }
}

// ============================================================================
// PUBLIC / SHARED REPOSITORY FUNCTIONS
// ============================================================================

export async function getServices(): Promise<ServiceItem[]> {
  if (isSupabaseEnabled()) {
    return ensureSupabaseSeededServices();
  }
  return readDatabase().services;
}

export async function getPopularServices(): Promise<ServiceItem[]> {
  const services = await getServices();
  return services.filter((s) => s.isPopular);
}

export async function getBusinessSettings(): Promise<BusinessSettings> {
  if (isSupabaseEnabled()) {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('business_settings')
      .select('*')
      .limit(1)
      .maybeSingle();

    if (error) {
      console.error('Supabase settings query error:', error.message);
      return DEFAULT_SETTINGS;
    }

    if (!data) {
      await supabase.from('business_settings').upsert({
        id: 'settings-1',
        business_name: DEFAULT_SETTINGS.businessName,
        tagline: DEFAULT_SETTINGS.tagline,
        phone: DEFAULT_SETTINGS.phone,
        whatsapp_number: DEFAULT_SETTINGS.whatsappNumber,
        email_recipient: DEFAULT_SETTINGS.emailRecipient,
        address: DEFAULT_SETTINGS.address,
        landmark: DEFAULT_SETTINGS.landmark,
        city: DEFAULT_SETTINGS.city,
        pincode: DEFAULT_SETTINGS.pincode,
        google_maps_url: DEFAULT_SETTINGS.googleMapsUrl,
        opening_hours_weekday: DEFAULT_SETTINGS.openingHoursWeekday,
        opening_hours_sunday: DEFAULT_SETTINGS.openingHoursSunday,
        max_file_size_mb: DEFAULT_SETTINGS.maxFileSizeMb,
        allowed_extensions: DEFAULT_SETTINGS.allowedExtensions,
        retention_days: DEFAULT_SETTINGS.retentionDays,
      });
      return DEFAULT_SETTINGS;
    }

    return mapSettingsRow(data);
  }

  return readDatabase().settings;
}

export async function updateBusinessSettings(
  updates: Partial<BusinessSettings>
): Promise<BusinessSettings> {
  if (isSupabaseEnabled()) {
    const supabase = getSupabaseAdmin();
    const current = await getBusinessSettings();
    const merged: BusinessSettings = { ...current, ...updates };

    const { data, error } = await supabase
      .from('business_settings')
      .upsert(
        {
          id: merged.id || 'settings-1',
          business_name: merged.businessName,
          tagline: merged.tagline,
          phone: merged.phone,
          alt_phone: merged.altPhone || null,
          whatsapp_number: merged.whatsappNumber,
          email_recipient: merged.emailRecipient,
          address: merged.address,
          landmark: merged.landmark,
          city: merged.city,
          pincode: merged.pincode,
          google_maps_url: merged.googleMapsUrl,
          opening_hours_weekday: merged.openingHoursWeekday,
          opening_hours_sunday: merged.openingHoursSunday,
          max_file_size_mb: merged.maxFileSizeMb,
          allowed_extensions: merged.allowedExtensions,
          retention_days: merged.retentionDays,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' }
      )
      .select()
      .single();

    if (error) {
      throw new Error(`Failed updating settings in Supabase: ${error.message}`);
    }
    return mapSettingsRow(data);
  }

  const db = readDatabase();
  db.settings = { ...db.settings, ...updates };
  writeDatabase(db);
  return db.settings;
}

// ============================================================================
// UPLOAD & SUBMISSION CREATION
// ============================================================================

export interface CreateSubmissionInput {
  submissionCode: string;
  customerName: string;
  customerPhone: string;
  serviceId: string;
  serviceName: string;
  instructions?: string;
  files: Array<{
    originalFilename: string;
    storedFilename: string;
    fileSize: number;
    mimeType: string;
    storagePath: string;
  }>;
}

export async function createSubmissionRecord(
  input: CreateSubmissionInput
): Promise<DocumentSubmission> {
  const nowIso = new Date().toISOString();

  if (isSupabaseEnabled()) {
    const supabase = getSupabaseAdmin();

    // 1. Upsert customer
    let customerId: string | undefined;
    const { data: existingCust } = await supabase
      .from('customers')
      .select('id')
      .eq('phone', input.customerPhone)
      .limit(1)
      .maybeSingle();

    if (existingCust) {
      customerId = String(existingCust.id);
      await supabase
        .from('customers')
        .update({ name: input.customerName })
        .eq('id', customerId);
    } else {
      customerId = crypto.randomUUID();
      await supabase.from('customers').insert({
        id: customerId,
        name: input.customerName,
        phone: input.customerPhone,
        created_at: nowIso,
      });
    }

    // 2. Insert document_submissions
    const submissionId = crypto.randomUUID();
    const adminRemarks =
      'We have received your document drop. Our team is reviewing the files.';

    const { data: subRow, error: subErr } = await supabase
      .from('document_submissions')
      .insert({
        id: submissionId,
        submission_code: input.submissionCode,
        customer_id: customerId,
        customer_name: input.customerName,
        customer_phone: input.customerPhone,
        service_id: input.serviceId,
        service_name: input.serviceName,
        instructions: input.instructions || null,
        status: 'RECEIVED',
        admin_remarks: adminRemarks,
        created_at: nowIso,
        updated_at: nowIso,
      })
      .select()
      .single();

    if (subErr) {
      throw new Error(`Supabase submission insert failed: ${subErr.message}`);
    }

    // 3. Insert uploaded_documents
    const docRowsToInsert = input.files.map((f) => ({
      id: crypto.randomUUID(),
      submission_id: submissionId,
      original_filename: f.originalFilename,
      stored_filename: f.storedFilename,
      file_size: f.fileSize,
      mime_type: f.mimeType,
      storage_path: f.storagePath,
      created_at: nowIso,
    }));

    const { data: docRows, error: docErr } = await supabase
      .from('uploaded_documents')
      .insert(docRowsToInsert)
      .select();

    if (docErr) {
      throw new Error(`Supabase documents insert failed: ${docErr.message}`);
    }

    // 4. Insert initial status history
    await supabase.from('submission_status_history').insert({
      id: crypto.randomUUID(),
      submission_id: submissionId,
      submission_code: input.submissionCode,
      old_status: 'RECEIVED',
      new_status: 'RECEIVED',
      changed_by: 'System (Customer Drop Portal)',
      notes: `Uploaded ${docRowsToInsert.length} files.`,
      created_at: nowIso,
    });

    return mapSubmissionRow(
      subRow,
      (docRows || []).map(mapDocRow)
    );
  }

  // Fallback: Local JSON DB
  const db = readDatabase();
  const submissionId = `sub-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;

  let customer = db.customers.find((c) => c.phone === input.customerPhone);
  if (!customer) {
    customer = {
      id: `cust-${Date.now()}`,
      name: input.customerName,
      phone: input.customerPhone,
      createdAt: nowIso,
    };
    db.customers.push(customer);
  } else {
    customer.name = input.customerName;
  }

  const uploadedDocs: UploadedDocument[] = input.files.map((f) => ({
    id: `doc-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    submissionId,
    originalFilename: f.originalFilename,
    storedFilename: f.storedFilename,
    fileSize: f.fileSize,
    mimeType: f.mimeType,
    storagePath: f.storagePath,
    createdAt: nowIso,
  }));

  const submission: DocumentSubmission = {
    id: submissionId,
    submissionCode: input.submissionCode,
    customerId: customer.id,
    customerName: input.customerName,
    customerPhone: input.customerPhone,
    serviceId: input.serviceId,
    serviceName: input.serviceName,
    instructions: input.instructions || undefined,
    status: 'RECEIVED',
    adminRemarks:
      'We have received your document drop. Our team is reviewing the files.',
    files: uploadedDocs,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  db.submissions.unshift(submission);
  db.statusHistory.unshift({
    id: `hist-${Date.now()}`,
    submissionId,
    submissionCode: input.submissionCode,
    oldStatus: 'RECEIVED',
    newStatus: 'RECEIVED',
    changedBy: 'System (Customer Drop Portal)',
    notes: `Uploaded ${uploadedDocs.length} files.`,
    createdAt: nowIso,
  });

  writeDatabase(db);
  return submission;
}

// ============================================================================
// TRACKING LOOKUP
// ============================================================================

export async function findSubmissionsForTracking(
  submissionCode?: string,
  phone?: string
): Promise<DocumentSubmission[]> {
  const cleanCode = (submissionCode || '').trim().toUpperCase();
  const cleanPhone = (phone || '').trim().replace(/[^0-9]/g, '');
  const targetLast10 = cleanPhone.slice(-10);

  if (isSupabaseEnabled()) {
    const supabase = getSupabaseAdmin();
    let query = supabase
      .from('document_submissions')
      .select('*, uploaded_documents(*)')
      .order('created_at', { ascending: false });

    if (cleanCode) {
      query = query.eq('submission_code', cleanCode);
    }

    if (cleanPhone) {
      // Support stored numbers with or without +91 prefix
      query = query.ilike('customer_phone', `%${targetLast10}`);
    }

    const { data, error } = await query;
    if (error) {
      console.error('Supabase track lookup error:', error.message);
      return [];
    }

    return (data || [])
      .filter((row) => {
        if (!cleanPhone) return true;
        const rowLast10 = String(row.customer_phone || '')
          .replace(/[^0-9]/g, '')
          .slice(-10);
        return rowLast10 === targetLast10;
      })
      .map((row) => {
        const docs = Array.isArray(row.uploaded_documents)
          ? row.uploaded_documents.map(mapDocRow)
          : [];
        return mapSubmissionRow(row, docs);
      });
  }

  const db = readDatabase();
  return db.submissions
    .filter((s) => {
      const subPhoneLast10 = s.customerPhone.replace(/[^0-9]/g, '').slice(-10);
      const codeMatches = cleanCode
        ? s.submissionCode.toUpperCase() === cleanCode
        : true;
      const phoneMatches = cleanPhone ? subPhoneLast10 === targetLast10 : true;
      return codeMatches && phoneMatches;
    })
    .sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
}

// ============================================================================
// CONTACT ENQUIRIES
// ============================================================================

export async function createContactEnquiry(input: {
  name: string;
  phone: string;
  email?: string;
  serviceOfInterest?: string;
  message: string;
}): Promise<ContactEnquiry> {
  const nowIso = new Date().toISOString();

  if (isSupabaseEnabled()) {
    const supabase = getSupabaseAdmin();
    const id = crypto.randomUUID();

    const { data, error } = await supabase
      .from('contact_enquiries')
      .insert({
        id,
        name: input.name,
        phone: input.phone,
        email: input.email || null,
        service_of_interest: input.serviceOfInterest || 'General Enquiry',
        message: input.message,
        status: 'NEW',
        created_at: nowIso,
      })
      .select()
      .single();

    if (error) {
      throw new Error(`Supabase contact enquiry insert failed: ${error.message}`);
    }

    return {
      id: String(data.id),
      name: String(data.name),
      phone: String(data.phone),
      email: data.email ? String(data.email) : undefined,
      serviceOfInterest: data.service_of_interest
        ? String(data.service_of_interest)
        : undefined,
      message: String(data.message),
      status: data.status as ContactEnquiry['status'],
      createdAt: String(data.created_at),
    };
  }

  const db = readDatabase();
  const newEnquiry: ContactEnquiry = {
    id: `enq-${Date.now()}`,
    name: input.name,
    phone: input.phone,
    email: input.email,
    serviceOfInterest: input.serviceOfInterest || 'General Enquiry',
    message: input.message,
    status: 'NEW',
    createdAt: nowIso,
  };

  db.contactEnquiries.unshift(newEnquiry);
  writeDatabase(db);
  return newEnquiry;
}

// ============================================================================
// ADMIN AUTHENTICATION & MANAGEMENT
// ============================================================================

export async function findAdminByEmail(email: string): Promise<AdminUser | null> {
  const cleanEmail = email.toLowerCase().trim();

  if (isSupabaseEnabled()) {
    await ensureSupabaseDefaultAdmin();
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('admins')
      .select('*')
      .ilike('email', cleanEmail)
      .limit(1)
      .maybeSingle();

    if (error || !data) return null;
    return mapAdminRow(data);
  }

  const db = readDatabase();
  return db.admins.find((a) => a.email.toLowerCase() === cleanEmail) || null;
}

export async function findAdminById(id: string): Promise<AdminUser | null> {
  if (isSupabaseEnabled()) {
    if (!isUuid(id)) return null;
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('admins')
      .select('*')
      .eq('id', id)
      .limit(1)
      .maybeSingle();

    if (error || !data) return null;
    return mapAdminRow(data);
  }

  const db = readDatabase();
  return db.admins.find((a) => a.id === id) || null;
}

export async function updateAdminLastLogin(id: string): Promise<void> {
  const nowIso = new Date().toISOString();

  if (isSupabaseEnabled()) {
    if (!isUuid(id)) return;
    const supabase = getSupabaseAdmin();
    await supabase
      .from('admins')
      .update({ last_login: nowIso })
      .eq('id', id);
    return;
  }

  const db = readDatabase();
  const admin = db.admins.find((a) => a.id === id);
  if (admin) {
    admin.lastLogin = nowIso;
    writeDatabase(db);
  }
}

export async function listAdminSubmissionsAndStats(filters: {
  search?: string;
  status?: string;
  service?: string;
}) {
  const search = (filters.search || '').toLowerCase().trim();
  const status = filters.status || '';
  const service = filters.service || '';
  const todayStr = new Date().toISOString().split('T')[0];

  let allSubmissions: DocumentSubmission[] = [];
  let totalCustomers = 0;
  const services = await getServices();

  if (isSupabaseEnabled()) {
    const supabase = getSupabaseAdmin();
    const [subsRes, custCountRes] = await Promise.all([
      supabase
        .from('document_submissions')
        .select('*, uploaded_documents(*)')
        .order('created_at', { ascending: false }),
      supabase.from('customers').select('id', { count: 'exact', head: true }),
    ]);

    if (subsRes.error) {
      throw new Error(`Supabase list submissions error: ${subsRes.error.message}`);
    }

    allSubmissions = (subsRes.data || []).map((row) => {
      const docs = Array.isArray(row.uploaded_documents)
        ? row.uploaded_documents.map(mapDocRow)
        : [];
      return mapSubmissionRow(row, docs);
    });
    totalCustomers = custCountRes.count || 0;
  } else {
    const db = readDatabase();
    allSubmissions = [...db.submissions];
    totalCustomers = db.customers.length;
  }

  const stats = {
    totalSubmissions: allSubmissions.length,
    todaySubmissions: allSubmissions.filter((s) =>
      s.createdAt.startsWith(todayStr)
    ).length,
    pendingRequests: allSubmissions.filter(
      (s) => s.status === 'RECEIVED' || s.status === 'PENDING_PRINTING'
    ).length,
    inProgressRequests: allSubmissions.filter(
      (s) => s.status === 'PRINTING_IN_PROGRESS'
    ).length,
    completedRequests: allSubmissions.filter((s) => s.status === 'COMPLETED')
      .length,
    totalCustomers,
  };

  let filtered = allSubmissions;
  if (search) {
    filtered = filtered.filter(
      (s) =>
        s.submissionCode.toLowerCase().includes(search) ||
        s.customerName.toLowerCase().includes(search) ||
        s.customerPhone.includes(search)
    );
  }
  if (status && status !== 'ALL') {
    filtered = filtered.filter((s) => s.status === status);
  }
  if (service && service !== 'ALL') {
    filtered = filtered.filter((s) => s.serviceName === service);
  }

  return {
    stats,
    submissions: filtered,
    services,
  };
}

export async function getSubmissionDetail(idOrCode: string): Promise<{
  submission: DocumentSubmission | null;
  history: SubmissionStatusHistory[];
}> {
  if (isSupabaseEnabled()) {
    const supabase = getSupabaseAdmin();
    let query = supabase
      .from('document_submissions')
      .select('*, uploaded_documents(*)');

    if (isUuid(idOrCode)) {
      query = query.eq('id', idOrCode);
    } else {
      query = query.eq('submission_code', idOrCode);
    }

    const { data: subRow, error } = await query.limit(1).maybeSingle();
    if (error || !subRow) {
      return { submission: null, history: [] };
    }

    const docs = Array.isArray(subRow.uploaded_documents)
      ? subRow.uploaded_documents.map(mapDocRow)
      : [];

    const { data: histRows } = await supabase
      .from('submission_status_history')
      .select('*')
      .eq('submission_id', subRow.id)
      .order('created_at', { ascending: false });

    return {
      submission: mapSubmissionRow(subRow, docs),
      history: (histRows || []).map(mapHistoryRow),
    };
  }

  const db = readDatabase();
  const sub = db.submissions.find(
    (s) => s.id === idOrCode || s.submissionCode === idOrCode
  );
  if (!sub) return { submission: null, history: [] };

  const history = db.statusHistory.filter((h) => h.submissionId === sub.id);
  return { submission: sub, history };
}

export async function updateSubmissionDetail(
  idOrCode: string,
  updates: {
    status?: SubmissionStatus;
    adminRemarks?: string;
    internalNotes?: string;
    notes?: string;
  },
  changedBy: string
): Promise<DocumentSubmission | null> {
  const nowIso = new Date().toISOString();

  if (isSupabaseEnabled()) {
    const { submission: existing } = await getSubmissionDetail(idOrCode);
    if (!existing) return null;

    const supabase = getSupabaseAdmin();
    const oldStatus = existing.status;
    const patchPayload: Record<string, unknown> = {
      updated_at: nowIso,
    };

    if (updates.status && updates.status !== oldStatus) {
      patchPayload.status = updates.status;
      if (updates.status === 'COMPLETED' && !existing.completedAt) {
        patchPayload.completed_at = nowIso;
      }

      await supabase.from('submission_status_history').insert({
        id: crypto.randomUUID(),
        submission_id: existing.id,
        submission_code: existing.submissionCode,
        old_status: oldStatus,
        new_status: updates.status,
        changed_by: changedBy,
        notes:
          updates.notes ||
          `Status changed from ${oldStatus} to ${updates.status}`,
        created_at: nowIso,
      });
    }

    if (updates.adminRemarks !== undefined) {
      patchPayload.admin_remarks = updates.adminRemarks;
    }
    if (updates.internalNotes !== undefined) {
      patchPayload.internal_notes = updates.internalNotes;
    }

    const { data: updatedRow, error } = await supabase
      .from('document_submissions')
      .update(patchPayload)
      .eq('id', existing.id)
      .select('*, uploaded_documents(*)')
      .single();

    if (error || !updatedRow) {
      throw new Error(`Supabase submission update failed: ${error?.message}`);
    }

    const docs = Array.isArray(updatedRow.uploaded_documents)
      ? updatedRow.uploaded_documents.map(mapDocRow)
      : existing.files;

    return mapSubmissionRow(updatedRow, docs);
  }

  const db = readDatabase();
  const subIndex = db.submissions.findIndex(
    (s) => s.id === idOrCode || s.submissionCode === idOrCode
  );
  if (subIndex === -1) return null;

  const sub = db.submissions[subIndex];
  const oldStatus = sub.status;

  if (updates.status && updates.status !== oldStatus) {
    sub.status = updates.status;
    if (updates.status === 'COMPLETED' && !sub.completedAt) {
      sub.completedAt = nowIso;
    }

    db.statusHistory.unshift({
      id: `hist-${Date.now()}`,
      submissionId: sub.id,
      submissionCode: sub.submissionCode,
      oldStatus,
      newStatus: updates.status,
      changedBy,
      notes:
        updates.notes || `Status changed from ${oldStatus} to ${updates.status}`,
      createdAt: nowIso,
    });
  }

  if (updates.adminRemarks !== undefined) {
    sub.adminRemarks = updates.adminRemarks;
  }
  if (updates.internalNotes !== undefined) {
    sub.internalNotes = updates.internalNotes;
  }

  sub.updatedAt = nowIso;
  db.submissions[subIndex] = sub;
  writeDatabase(db);
  return sub;
}

export async function deleteSubmissionRecord(
  idOrCode: string
): Promise<{ deleted: boolean; submissionCode?: string }> {
  const { submission } = await getSubmissionDetail(idOrCode);
  if (!submission) return { deleted: false };

  for (const f of submission.files) {
    await deleteDocumentFile(f.storedFilename);
  }

  if (isSupabaseEnabled()) {
    const supabase = getSupabaseAdmin();
    const { error } = await supabase
      .from('document_submissions')
      .delete()
      .eq('id', submission.id);

    if (error) {
      throw new Error(`Supabase delete submission error: ${error.message}`);
    }
    return { deleted: true, submissionCode: submission.submissionCode };
  }

  const db = readDatabase();
  db.submissions = db.submissions.filter((s) => s.id !== submission.id);
  db.statusHistory = db.statusHistory.filter(
    (h) => h.submissionId !== submission.id
  );
  writeDatabase(db);
  return { deleted: true, submissionCode: submission.submissionCode };
}

export async function getUploadedDocumentById(
  idOrFilename: string
): Promise<UploadedDocument | null> {
  if (isSupabaseEnabled()) {
    const supabase = getSupabaseAdmin();
    let query = supabase.from('uploaded_documents').select('*');

    if (isUuid(idOrFilename)) {
      query = query.eq('id', idOrFilename);
    } else {
      query = query.eq('stored_filename', idOrFilename);
    }

    const { data, error } = await query.limit(1).maybeSingle();
    if (error || !data) return null;
    return mapDocRow(data);
  }

  const db = readDatabase();
  for (const sub of db.submissions) {
    const doc = sub.files.find(
      (f) => f.id === idOrFilename || f.storedFilename === idOrFilename
    );
    if (doc) return doc;
  }
  return null;
}
