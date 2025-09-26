// app/api/report/[reportId]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { firestore as db } from '@/lib/firebaseAdmin';
import { getToken } from 'next-auth/jwt';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ reportId: string }> }
) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });

  if (!token) {
    return NextResponse.json({ message: 'Not authenticated' }, { status: 401 });
  }

  const userId = token.id || token.sub;
   const { reportId } = await context.params;
  try {
    const reportRef = db.collection('reports').doc(reportId);
    const reportSnap = await reportRef.get();

    if (!reportSnap.exists) {
      return NextResponse.json({ message: 'Report not found' }, { status: 404 });
    }

    const report = reportSnap.data();

    // Only allow access if it's public
    if (!report?.isPublic && !report?.hackerIds?.includes(userId)) {
      return NextResponse.json({ message: 'This report is private' }, { status: 403 });
    }

    let programTitle = null;
    let companyName = 'Unknown Company';

    if (report.programId) {
      const programSnap = await db.collection('program').doc(report.programId).get();

      if (programSnap.exists) {
        const programData = programSnap.data();
        programTitle = programData?.title || null;

        // 🔹 Get companyId from program and fetch company name
        if (programData?.companyId) {
          const companySnap = await db.collection('Users').doc(programData.companyId).get();
          if (companySnap.exists) {
            const companyData = companySnap.data();
            companyName = companyData?.username || 'Unknown Company';
          }
        }
      }
    }

    // 🔹 Support both hackerId and hackerIds[]
    const hackerIds = Array.isArray(report.hackerIds)
      ? report.hackerIds
      : report.hackerId
        ? [report.hackerId]
        : [];

    const usernames: string[] = [];

    for (const hackerId of hackerIds) {
      const hackerSnap = await db.collection('Users').doc(hackerId).get();
      if (hackerSnap.exists) {
        const hackerData = hackerSnap.data();
        if (hackerData?.username) {
          usernames.push(hackerData.username);
        }
      }
    }

    return NextResponse.json(
      {
        id: reportSnap.id,
        ...report,
        programTitle,
        companyName, // ✅ Included company name
        usernames,    // ✅ Array of hacker usernames
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error fetching public report detail:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
