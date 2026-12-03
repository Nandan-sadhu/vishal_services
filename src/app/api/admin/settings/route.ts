import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedAdmin } from '@/lib/auth';
import { getBusinessSettings, updateBusinessSettings } from '@/lib/repository';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const admin = await getAuthenticatedAdmin(req);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  const settings = await getBusinessSettings();
  return NextResponse.json({ success: true, settings });
}

export async function POST(req: NextRequest) {
  const admin = await getAuthenticatedAdmin(req);
  if (!admin || admin.role !== 'super_admin') {
    return NextResponse.json(
      { error: 'Super Admin permission required.' },
      { status: 403 }
    );
  }

  const body = await req.json();
  const updated = await updateBusinessSettings(body);

  return NextResponse.json({ success: true, settings: updated });
}
