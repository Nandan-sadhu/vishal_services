import { NextRequest, NextResponse } from 'next/server';
import { findSubmissionsForTracking } from '@/lib/repository';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const submissionCode = ((body.submissionCode as string) || '')
      .trim()
      .toUpperCase();
    const phone = ((body.phone as string) || '').trim().replace(/[^0-9]/g, '');

    if (!submissionCode && !phone) {
      return NextResponse.json(
        {
          error:
            'Please enter either your Submission ID (Tracking Number) or Registered Mobile Number.',
        },
        { status: 400 }
      );
    }

    if (phone && phone.length < 10) {
      return NextResponse.json(
        { error: 'Please enter a valid 10-digit Mobile Number.' },
        { status: 400 }
      );
    }

    const matches = await findSubmissionsForTracking(submissionCode, phone);

    if (matches.length === 0) {
      return NextResponse.json(
        {
          error:
            'No matching orders found. Please verify your Submission ID or Mobile Number and try again.',
        },
        { status: 404 }
      );
    }

    // Return sanitized data (never expose internalNotes or private storage filenames)
    const sanitized = matches.map((sub) => ({
      id: sub.id,
      submissionCode: sub.submissionCode,
      customerName: sub.customerName,
      customerPhone:
        sub.customerPhone.length >= 4
          ? sub.customerPhone.slice(0, 2) +
            '******' +
            sub.customerPhone.slice(-2)
          : sub.customerPhone,
      serviceName: sub.serviceName,
      status: sub.status,
      adminRemarks:
        sub.adminRemarks || 'Document received. Ready for queue processing.',
      fileCount: sub.files.length,
      fileNames: sub.files.map((f) => f.originalFilename),
      createdAt: sub.createdAt,
      updatedAt: sub.updatedAt,
      completedAt: sub.completedAt,
    }));

    return NextResponse.json({
      success: true,
      count: sanitized.length,
      submissions: sanitized,
      submission: sanitized[0],
    });
  } catch (err: unknown) {
    console.error('Error in /api/track:', err);
    return NextResponse.json(
      { error: 'An error occurred while tracking your request.' },
      { status: 500 }
    );
  }
}
