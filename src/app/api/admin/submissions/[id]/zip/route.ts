import { NextRequest, NextResponse } from 'next/server';
import JSZip from 'jszip';
import { getAuthenticatedAdmin } from '@/lib/auth';
import { getSubmissionDetail } from '@/lib/repository';
import { readDocumentFileBuffer } from '@/lib/storage';

export const dynamic = 'force-dynamic';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const admin = await getAuthenticatedAdmin(req);
  if (!admin) {
    return NextResponse.json(
      { error: 'Unauthorized admin access.' },
      { status: 401 }
    );
  }

  const { submission: sub } = await getSubmissionDetail(params.id);

  if (!sub || sub.files.length === 0) {
    return NextResponse.json(
      { error: 'Submission has no files to bundle.' },
      { status: 404 }
    );
  }

  const zip = new JSZip();

  // Add files to ZIP from Supabase Storage or local disk
  for (const file of sub.files) {
    const buffer = await readDocumentFileBuffer(file.storedFilename);
    if (buffer) {
      zip.file(file.originalFilename, buffer);
    }
  }

  const jobSheetText = `
================================================================================
VISHAL SERVICES - PRINT JOB SHEET & CUSTOMER SPECIFICATION
================================================================================
Submission ID:    ${sub.submissionCode}
Date & Time:      ${new Date(sub.createdAt).toLocaleString('en-IN')}
Customer Name:    ${sub.customerName}
Mobile Number:    ${sub.customerPhone}
Service Category: ${sub.serviceName}
Current Status:   ${sub.status}

CUSTOMER INSTRUCTIONS:
${sub.instructions || 'Standard print specifications.'}

ATTACHED DOCUMENTS (${sub.files.length} Files):
${sub.files.map((f, i) => `${i + 1}. ${f.originalFilename} (${(f.fileSize / 1024).toFixed(1)} KB)`).join('\n')}

INTERNAL OPERATOR NOTES:
${sub.internalNotes || 'None'}
================================================================================
`;

  zip.file(`JOB_SHEET_${sub.submissionCode}.txt`, jobSheetText);

  const zipBuffer = await zip.generateAsync({
    type: 'nodebuffer',
    compression: 'DEFLATE',
  });

  const safeZipName = `${sub.submissionCode}_${sub.customerName.replace(/[^a-zA-Z0-9]/g, '_')}_Documents.zip`;

  return new NextResponse(new Uint8Array(zipBuffer), {
    headers: {
      'Content-Type': 'application/zip',
      'Content-Disposition': `attachment; filename="${safeZipName}"`,
      'Content-Length': String(zipBuffer.length),
    },
  });
}
