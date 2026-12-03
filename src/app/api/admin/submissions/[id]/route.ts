import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedAdmin } from '@/lib/auth';
import {
  deleteSubmissionRecord,
  getSubmissionDetail,
  updateSubmissionDetail,
} from '@/lib/repository';
import { SubmissionStatus } from '@/lib/types';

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

  try {
    const { submission, history } = await getSubmissionDetail(params.id);

    if (!submission) {
      return NextResponse.json(
        { error: 'Submission not found.' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      submission,
      history,
    });
  } catch (err: unknown) {
    console.error('Error getting submission detail:', err);
    return NextResponse.json(
      { error: 'Failed to load submission detail.' },
      { status: 500 }
    );
  }
}

export async function PATCH(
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

  try {
    const body = await req.json();
    const updated = await updateSubmissionDetail(
      params.id,
      {
        status: body.status as SubmissionStatus | undefined,
        adminRemarks: body.adminRemarks,
        internalNotes: body.internalNotes,
        notes: body.notes,
      },
      admin.name
    );

    if (!updated) {
      return NextResponse.json(
        { error: 'Submission not found.' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      submission: updated,
    });
  } catch (err: unknown) {
    console.error('Error updating submission:', err);
    return NextResponse.json(
      { error: 'Failed to update submission.' },
      { status: 500 }
    );
  }
}

export async function DELETE(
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

  try {
    const result = await deleteSubmissionRecord(params.id);

    if (!result.deleted) {
      return NextResponse.json(
        { error: 'Submission not found.' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Submission ${result.submissionCode} and associated files deleted.`,
    });
  } catch (err: unknown) {
    console.error('Error deleting submission:', err);
    return NextResponse.json(
      { error: 'Failed to delete submission.' },
      { status: 500 }
    );
  }
}
