import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import { NextRequest } from 'next/server';
import { findAdminById } from './repository';
import { AdminUser } from './types';

const JWT_SECRET = process.env.JWT_SECRET || 'vishal-services-ultra-secure-jwt-secret-key-2026';
const COOKIE_NAME = 'vs_admin_token';

export interface AdminTokenPayload {
  adminId: string;
  email: string;
  name: string;
  role: string;
}

export function signAdminToken(admin: AdminUser): string {
  return jwt.sign(
    {
      adminId: admin.id,
      email: admin.email,
      name: admin.name,
      role: admin.role,
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

export function verifyAdminToken(token: string): AdminTokenPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as AdminTokenPayload;
    return decoded;
  } catch {
    return null;
  }
}

export async function getAuthenticatedAdmin(req?: NextRequest): Promise<AdminUser | null> {
  let token: string | undefined;

  if (req) {
    const authHeader = req.headers.get('authorization');
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7);
    }
    if (!token) {
      token = req.cookies.get(COOKIE_NAME)?.value;
    }
  } else {
    const cookieStore = cookies();
    token = cookieStore.get(COOKIE_NAME)?.value;
  }

  if (!token) {
    return null;
  }

  const payload = verifyAdminToken(token);
  if (!payload) {
    return null;
  }

  const admin = await findAdminById(payload.adminId);
  return admin || null;
}
