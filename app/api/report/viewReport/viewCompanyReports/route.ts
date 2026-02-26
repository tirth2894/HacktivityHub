import { NextRequest, NextResponse } from 'next/server';
import { firestore as db } from '@/lib/firebaseAdmin';
import { getToken } from 'next-auth/jwt';
import { User } from '@/models/user';

/* eslint-disable @typescript-eslint/no-explicit-any */

export async function GET(req: NextRequest) {
  try {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token) {
      return NextResponse.json({ message: 'Not authenticated' }, { status: 401 });
    }

    const companyId = token.id || token.sub;
    if (!companyId) {
      return NextResponse.json({ message: 'Company ID not found in token' }, { status: 401 });
    }

    // --- Validate company user ---
    const companySnap = await db.collection('Users').doc(companyId).get();
    if (!companySnap.exists) {
      return NextResponse.json({ message: 'Company not found' }, { status: 404 });
    }

    const companyData = companySnap.data() as User;
    if (
      companyData.accountStatus === 'inactive' ||
      companyData.accountStatus === 'banned' ||
      companyData.accountStatus === 'deleted'
    ) {
      return NextResponse.json({ message: 'Company account is not accessible' }, { status: 403 });
    }

    // --- Get all programs belonging to this company ---
    const programSnap = await db
      .collection('program')
      .where('companyId', '==', companyId)
      .get();

    if (programSnap.empty) {
      return NextResponse.json([], { status: 200 });
    }

    const programIds = programSnap.docs.map((doc) => doc.id);
    const programIdToData: Record<string, { name: string; companyId: string }> = {};

    programSnap.forEach((doc) => {
      const data = doc.data();
      const name = data?.title || data?.name || 'Unknown Program';
      const companyId = data?.companyId;
      programIdToData[doc.id] = { name, companyId };
    });

    // --- Get all reports for these programIds ---
    const reportsRef = db.collection('reports');
    const reportSnaps = await Promise.all(
      programIds.map((id) => reportsRef.where('programId', '==', id).get())
    );

    const reports: any[] = [];
    reportSnaps.forEach((snap) =>
      snap.forEach((doc) => reports.push({ id: doc.id, ...doc.data() }))
    );

    if (reports.length === 0) {
      return NextResponse.json([], { status: 200 });
    }

    // --- Collect hacker IDs from reports ---
    const hackerIdsSet = new Set<string>();
    reports.forEach((report) => {
      if (report.hackerId) hackerIdsSet.add(report.hackerId);
      if (Array.isArray(report.hackerIds)) {
        report.hackerIds.forEach((id: string) => hackerIdsSet.add(id));
      }
    });

    const hackerIds = Array.from(hackerIdsSet);

    // --- Fetch hacker details ---
    const hackerSnaps = await Promise.all(
      hackerIds.map((id) => db.collection('Users').doc(id).get())
    );

    const hackerIdToName: Record<string, string> = {};
    hackerSnaps.forEach((doc) => {
      if (doc.exists) {
        const data = doc.data() as User;
        hackerIdToName[doc.id] = data.username || 'Unknown Hacker';
      }
    });

    // --- Enrich each report with hacker, program, and company info ---
    const enrichedReports = reports.map((report) => {
      const hackerNames = Array.isArray(report.hackerIds)
        ? report.hackerIds.map((id: string) =>
          hackerIdToName[id] || 'Unknown Hacker'
        )
        : report.hackerId
          ? [hackerIdToName[report.hackerId] || 'Unknown Hacker']
          : [];


      const programData = report.programId ? programIdToData[report.programId] : null;
      const programName = programData?.name || 'Unknown Program';

      return {
        ...report,
        hackerNames,
        programName,
        companyName:  companyData.username || 'Unknown Company',
      };
    });

    return NextResponse.json(enrichedReports, { status: 200 });
  } catch (error) {
    console.error('Error fetching company reports:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
