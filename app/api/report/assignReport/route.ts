import { NextRequest, NextResponse } from 'next/server';
import { firestore as db } from '@/lib/firebaseAdmin';
import { getToken } from 'next-auth/jwt';
import { FieldValue, Timestamp } from 'firebase-admin/firestore';

export async function POST(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  if (!token) {
    return NextResponse.json({ message: 'Not authenticated' }, { status: 401 });
  }

  try {
    const { reportIds, memberId } = await req.json();
    console.log('Assigning reports:', reportIds, 'to member:', memberId);
    if (!Array.isArray(reportIds) || reportIds.length === 0 || !memberId) {
      return NextResponse.json(
        { message: 'Invalid payload' },
        { status: 400 }
      );
    }

    const batch = db.batch();

    for (const reportId of reportIds) {
      const reportRef = db.collection('reports').doc(reportId);

      batch.update(reportRef, {
        handledBy: FieldValue.arrayUnion(memberId),
        updatedAt: Timestamp.now(),
      });
    }

    await batch.commit();

    return NextResponse.json(
      {
        message: 'Reports assigned successfully',
        assignedReports: reportIds,
        memberId,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error assigning reports:', error);
    return NextResponse.json(
      { message: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
