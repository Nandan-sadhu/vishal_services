import fs from 'fs';
import path from 'path';
import {
  getSupabaseAdmin,
  isSupabaseEnabled,
  SUPABASE_STORAGE_BUCKET,
} from './supabase';

const UPLOAD_ROOT = path.join(process.cwd(), 'data', 'uploads', 'documents');

export function ensureUploadDir() {
  if (!fs.existsSync(UPLOAD_ROOT)) {
    fs.mkdirSync(UPLOAD_ROOT, { recursive: true });
  }
}

export const ALLOWED_EXTENSIONS = ['pdf', 'jpg', 'jpeg', 'png', 'doc', 'docx', 'xls', 'xlsx'];
export const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB

export interface SaveFileResult {
  originalFilename: string;
  storedFilename: string;
  fileSize: number;
  mimeType: string;
  storagePath: string;
}

export function validateFile(file: { name: string; size: number }): { valid: boolean; error?: string } {
  const parts = file.name.split('.');
  const ext = parts.length > 1 ? parts.pop()!.toLowerCase() : '';

  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    return {
      valid: false,
      error: `File format .${ext || 'unknown'} is not supported. Allowed formats: ${ALLOWED_EXTENSIONS.join(', ').toUpperCase()}`,
    };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: `File "${file.name}" exceeds maximum allowed size of 25MB (${(file.size / (1024 * 1024)).toFixed(1)}MB).`,
    };
  }

  return { valid: true };
}

async function ensureSupabaseBucket() {
  const supabase = getSupabaseAdmin();
  const { data: bucket } = await supabase.storage.getBucket(SUPABASE_STORAGE_BUCKET);
  if (!bucket) {
    await supabase.storage.createBucket(SUPABASE_STORAGE_BUCKET, {
      public: false,
      fileSizeLimit: MAX_FILE_SIZE_BYTES,
    });
  }
}

export async function saveDocumentFile(
  submissionCode: string,
  originalFilename: string,
  buffer: Buffer,
  mimeType: string
): Promise<SaveFileResult> {
  // Sanitize filename
  const cleanOriginal = path.basename(originalFilename).replace(/[^a-zA-Z0-9._-]/g, '_');
  const ext = path.extname(cleanOriginal);
  const base = path.basename(cleanOriginal, ext);
  const timestamp = Date.now();
  const randomSuffix = Math.random().toString(36).substring(2, 7);
  const storedFilename = `${submissionCode}_${timestamp}_${base}_${randomSuffix}${ext}`;
  const resolvedMime = mimeType || 'application/octet-stream';

  if (isSupabaseEnabled()) {
    await ensureSupabaseBucket();
    const supabase = getSupabaseAdmin();
    const { error } = await supabase.storage
      .from(SUPABASE_STORAGE_BUCKET)
      .upload(storedFilename, buffer, {
        contentType: resolvedMime,
        upsert: false,
      });

    if (error) {
      throw new Error(`Supabase Storage upload failed: ${error.message}`);
    }

    return {
      originalFilename: cleanOriginal,
      storedFilename,
      fileSize: buffer.length,
      mimeType: resolvedMime,
      storagePath: storedFilename,
    };
  }

  // Fallback: Local private storage folder
  ensureUploadDir();
  const destinationPath = path.join(UPLOAD_ROOT, storedFilename);
  fs.writeFileSync(destinationPath, buffer);

  return {
    originalFilename: cleanOriginal,
    storedFilename,
    fileSize: buffer.length,
    mimeType: resolvedMime,
    storagePath: storedFilename,
  };
}

export function getDocumentFilePath(storedFilename: string): string | null {
  ensureUploadDir();
  const safeFilename = path.basename(storedFilename);
  const fullPath = path.join(UPLOAD_ROOT, safeFilename);

  if (fs.existsSync(fullPath)) {
    return fullPath;
  }
  return null;
}

export async function readDocumentFileBuffer(storedFilename: string): Promise<Buffer | null> {
  const safeFilename = path.basename(storedFilename);

  if (isSupabaseEnabled()) {
    try {
      const supabase = getSupabaseAdmin();
      const { data, error } = await supabase.storage
        .from(SUPABASE_STORAGE_BUCKET)
        .download(safeFilename);

      if (!error && data) {
        const arrayBuffer = await data.arrayBuffer();
        return Buffer.from(arrayBuffer);
      }
    } catch (err) {
      console.error('Supabase Storage download error:', err);
    }
  }

  const fullPath = getDocumentFilePath(safeFilename);
  if (fullPath && fs.existsSync(fullPath)) {
    return fs.readFileSync(fullPath);
  }
  return null;
}

export async function createSignedDownloadUrl(
  storedFilename: string,
  expiresInSeconds = 86400
): Promise<string | null> {
  if (!isSupabaseEnabled()) {
    return null;
  }

  try {
    const supabase = getSupabaseAdmin();
    const safeFilename = path.basename(storedFilename);
    const { data, error } = await supabase.storage
      .from(SUPABASE_STORAGE_BUCKET)
      .createSignedUrl(safeFilename, expiresInSeconds);

    if (!error && data?.signedUrl) {
      return data.signedUrl;
    }
  } catch (err) {
    console.error('Error creating signed URL:', err);
  }
  return null;
}

export async function deleteDocumentFile(storedFilename: string): Promise<boolean> {
  const safeFilename = path.basename(storedFilename);

  if (isSupabaseEnabled()) {
    try {
      const supabase = getSupabaseAdmin();
      const { error } = await supabase.storage
        .from(SUPABASE_STORAGE_BUCKET)
        .remove([safeFilename]);
      if (!error) return true;
    } catch (err) {
      console.error('Error deleting file from Supabase Storage:', err);
    }
  }

  try {
    const fullPath = getDocumentFilePath(safeFilename);
    if (fullPath && fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
      return true;
    }
  } catch (err) {
    console.error('Error deleting local document file:', err);
  }
  return false;
}
