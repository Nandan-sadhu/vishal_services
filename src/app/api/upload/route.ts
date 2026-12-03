import { NextRequest, NextResponse } from 'next/server';
import { createSubmissionRecord, getBusinessSettings } from '@/lib/repository';
import { saveDocumentFile, SaveFileResult, validateFile } from '@/lib/storage';
import { sendSubmissionEmail } from '@/lib/email';

export const dynamic = 'force-dynamic';

function generateSubmissionCode(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `VS-${year}${month}${day}-${random}`;
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();

    const customerName = ((formData.get('customerName') as string) || '').trim();
    const customerPhone = ((formData.get('customerPhone') as string) || '')
      .trim()
      .replace(/[^0-9]/g, '');
    const serviceName = ((formData.get('serviceName') as string) || '').trim();
    const serviceId = (
      (formData.get('serviceId') as string) || 'custom-service'
    ).trim();
    const instructions = ((formData.get('instructions') as string) || '').trim();

    if (!customerName || customerName.length < 2) {
      return NextResponse.json(
        { error: 'Please enter a valid customer name (at least 2 characters).' },
        { status: 400 }
      );
    }

    if (!customerPhone || customerPhone.length < 10) {
      return NextResponse.json(
        { error: 'Please enter a valid 10-digit mobile number.' },
        { status: 400 }
      );
    }

    if (!serviceName) {
      return NextResponse.json(
        { error: 'Please select a service for your documents.' },
        { status: 400 }
      );
    }

    const files = formData.getAll('files') as File[];
    if (!files || files.length === 0) {
      return NextResponse.json(
        { error: 'Please select at least one document or photo to upload.' },
        { status: 400 }
      );
    }

    for (const file of files) {
      const val = validateFile({ name: file.name, size: file.size });
      if (!val.valid) {
        return NextResponse.json({ error: val.error }, { status: 400 });
      }
    }

    const submissionCode = generateSubmissionCode();
    const savedFiles: SaveFileResult[] = [];

    for (const file of files) {
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      const saved = await saveDocumentFile(
        submissionCode,
        file.name,
        buffer,
        file.type
      );
      savedFiles.push(saved);
    }

    const submission = await createSubmissionRecord({
      submissionCode,
      customerName,
      customerPhone,
      serviceId,
      serviceName,
      instructions: instructions || undefined,
      files: savedFiles,
    });

    const settings = await getBusinessSettings();

    const emailResult = await sendSubmissionEmail({
      submission,
      recipientEmail: settings.emailRecipient,
      businessName: settings.businessName,
    });

    return NextResponse.json({
      success: true,
      submissionCode: submission.submissionCode,
      submissionId: submission.id,
      customerName: submission.customerName,
      customerPhone: submission.customerPhone,
      serviceName: submission.serviceName,
      fileCount: submission.files.length,
      createdAt: submission.createdAt,
      emailNotified: emailResult.success,
      emailProvider: emailResult.provider,
    });
  } catch (err: unknown) {
    console.error('Error in /api/upload:', err);
    return NextResponse.json(
      {
        error:
          'An unexpected error occurred while processing your upload. Please try again.',
      },
      { status: 500 }
    );
  }
}
