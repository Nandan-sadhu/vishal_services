import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { findAdminByEmail, updateAdminLastLogin } from '@/lib/repository';
import { signAdminToken } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Please enter both email / user ID and password.' },
        { status: 400 }
      );
    }

    const admin = await findAdminByEmail(email);

    if (!admin) {
      return NextResponse.json(
        { error: 'Invalid admin credentials provided.' },
        { status: 401 }
      );
    }

    const isMatch = bcrypt.compareSync(password, admin.passwordHash);
    if (!isMatch) {
      return NextResponse.json(
        { error: 'Invalid admin credentials provided.' },
        { status: 401 }
      );
    }

    await updateAdminLastLogin(admin.id);

    const token = signAdminToken(admin);

    const response = NextResponse.json({
      success: true,
      admin: {
        id: admin.id,
        email: admin.email,
        name: admin.name,
        role: admin.role,
      },
    });

    response.cookies.set('vs_admin_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60, // 7 days
    });

    return response;
  } catch (err: unknown) {
    console.error('Admin login error:', err);
    return NextResponse.json(
      { error: 'An unexpected error occurred during admin authentication.' },
      { status: 500 }
    );
  }
}
