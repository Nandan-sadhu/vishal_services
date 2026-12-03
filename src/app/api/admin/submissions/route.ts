import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedAdmin } from '@/lib/auth';
import { listAdminSubmissionsAndStats } from '@/lib/repository';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const admin = await getAuthenticatedAdmin(req);
  if (!admin) {
    return NextResponse.json(
      { error: 'Unauthorized admin access.' },
      { status: 401 }
    );
  }

  try {
    const url = new URL(req.url);
    const search = url.searchParams.get('search') || '';
    const status = url.searchParams.get('status') || '';
    const service = url.searchParams.get('service') || '';

    const data = await listAdminSubmissionsAndStats({
      search,
      status,
      service,
    });

    return NextResponse.json({
      success: true,
      ...data,
    });
  } catch (err: unknown) {
    console.error('Error listing admin submissions:', err);
    return NextResponse.json(
      { error: 'Failed to load submissions.' },
      { status: 500 }
    );
  }
}
