import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedAdmin } from '@/lib/auth';
import { getUploadedDocumentById } from '@/lib/repository';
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

  const foundDoc = await getUploadedDocumentById(params.id);

  if (!foundDoc) {
    return NextResponse.json(
      { error: 'Requested document file not found.' },
      { status: 404 }
    );
  }

  const fileBuffer = await readDocumentFileBuffer(foundDoc.storedFilename);
  if (!fileBuffer) {
    return NextResponse.json(
      { error: 'File data missing on storage volume.' },
      { status: 404 }
    );
  }

  return new NextResponse(new Uint8Array(fileBuffer), {
    headers: {
      'Content-Type': foundDoc.mimeType || 'application/octet-stream',
      'Content-Disposition': `attachment; filename="${encodeURIComponent(foundDoc.originalFilename)}"`,
      'Content-Length': String(fileBuffer.length),
    },
  });
}
