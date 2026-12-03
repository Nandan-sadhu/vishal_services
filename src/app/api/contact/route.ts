import { NextRequest, NextResponse } from 'next/server';
import { createContactEnquiry } from '@/lib/repository';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const { name, phone, email, serviceOfInterest, message } = await req.json();

    if (!name || name.trim().length < 2) {
      return NextResponse.json(
        { error: 'Please enter your full name.' },
        { status: 400 }
      );
    }

    const cleanPhone = (phone || '').replace(/[^0-9]/g, '');
    if (cleanPhone.length < 10) {
      return NextResponse.json(
        { error: 'Please enter a valid 10-digit mobile number.' },
        { status: 400 }
      );
    }

    if (!message || message.trim().length < 5) {
      return NextResponse.json(
        { error: 'Please describe your enquiry (at least 5 characters).' },
        { status: 400 }
      );
    }

    await createContactEnquiry({
      name: name.trim(),
      phone: cleanPhone,
      email: email ? email.trim() : undefined,
      serviceOfInterest: serviceOfInterest || 'General Enquiry',
      message: message.trim(),
    });

    return NextResponse.json({
      success: true,
      message:
        'Thank you! Your enquiry has been received. Our team will contact you promptly.',
    });
  } catch (err: unknown) {
    console.error('Contact enquiry error:', err);
    return NextResponse.json(
      { error: 'Failed to submit enquiry. Please try again.' },
      { status: 500 }
    );
  }
}
