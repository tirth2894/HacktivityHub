import { NextRequest, NextResponse } from 'next/server';
import { firestore as db } from '@/lib/firebaseAdmin';
import { getToken } from 'next-auth/jwt';
import { User } from '@/models/user';
/* eslint-disable @typescript-eslint/no-explicit-any */

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {

  try {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    console.log(token);
    if (!token) {
      return NextResponse.json({ message: 'Not authenticated' }, { status: 401 });
    }
    const params = await context.params;
    const { id } = params;
    // const userId = token.id || token.sub;
    if (!id) {
      return NextResponse.json({ message: 'User ID not found in token' }, { status: 401 });
    }

    // Validate requesting user
    const userSnap = await db.collection('Users').doc(id).get();
    if (!userSnap.exists) {
      return NextResponse.json({ message: 'User not found' }, { status: 404 });
    }

    const userData = userSnap.data() as User;
    if (
      userData.accountStatus === 'inactive' ||
      userData.accountStatus === 'banned' ||
      userData.accountStatus === 'deleted'
    ) {
      return NextResponse.json({ message: 'User account is not accessible' }, { status: 403 });
    }

    // Query reports where hackerId == userId or hackerIds contains userId
    const reportsRef = db.collection('reports');
    const [snap1, snap2] = await Promise.all([
      reportsRef.where('hackerId', '==', id).get(),
      reportsRef.where('hackerIds', 'array-contains', id).get()
    ]);

    const reportsMap = new Map<string, any>();

    snap1.forEach((doc) => reportsMap.set(doc.id, { id: doc.id, ...doc.data() }));
    snap2.forEach((doc) => {
      if (!reportsMap.has(doc.id)) {
        reportsMap.set(doc.id, { id: doc.id, ...doc.data() });
      }
    });

    const reports = Array.from(reportsMap.values());

    // --- Get all unique hackerIds (from hackerId or hackerIds field) ---
    const hackerIdsSet = new Set<string>();
    const programIdsSet = new Set<string>();

    reports.forEach((report) => {
      if (report.hackerId) hackerIdsSet.add(report.hackerId);
      if (Array.isArray(report.hackerIds)) {
        report.hackerIds.forEach((id: string) => hackerIdsSet.add(id));
      }

      if (report.programId) {
        programIdsSet.add(report.programId);
      }
    });

    const hackerIds = Array.from(hackerIdsSet);
    const programIds = Array.from(programIdsSet);

    // --- Fetch user data for all hackerIds ---
    const hackerSnapshots = await Promise.all(
      hackerIds.map((id) => db.collection('Users').doc(id).get())
    );

    const hackerIdToName: Record<string, string> = {};
    hackerSnapshots.forEach((doc) => {
      if (doc.exists) {
        const data = doc.data() as User;
        hackerIdToName[doc.id] = data.username || 'Unknown Hacker';
      }
    });

    // --- Fetch all programs by programId ---
    const programSnapshots = await Promise.all(
      programIds.map((id) => db.collection('program').doc(id).get())
    );

    const programIdToData: Record<string, { name: string; companyId: string }> = {};
    const companyIdsSet = new Set<string>();

    programSnapshots.forEach((doc) => {
      if (doc.exists) {
        const data = doc.data();
        const name = data?.title || data?.name || 'Unknown Program';
        const companyId = data?.companyId;
        programIdToData[doc.id] = { name, companyId };
        if (companyId) companyIdsSet.add(companyId);
      }
    });

    // --- Fetch companies by companyId from Users collection ---
    const companyIds = Array.from(companyIdsSet);
    const companySnapshots = await Promise.all(
      companyIds.map((id) => db.collection('Users').doc(id).get())
    );

    const companyIdToName: Record<string, string> = {};
    companySnapshots.forEach((doc) => {
      if (doc.exists) {
        const data = doc.data();
        companyIdToName[doc.id] = data?.companyName || data?.username || 'Unknown Company';
      }
    });

    // --- Attach hackerName, programName, and companyName to each report ---
    const enrichedReports = reports.map((report) => {
      const currentHackerId = id;
      const currentHackerName =
        hackerIdToName[currentHackerId] || 'Unknown Hacker';
      const hackerNames = Array.isArray(report.hackerIds)
        ? report.hackerIds.map((id: string) =>
          hackerIdToName[id] || 'Unknown Hacker'
        )
        : report.hackerId
          ? [hackerIdToName[report.hackerId] || 'Unknown Hacker']
          : [];


      const programData = report.programId ? programIdToData[report.programId] : null;
      const programName = programData?.name || 'Unknown Program';
      const companyName = programData?.companyId ? companyIdToName[programData.companyId] || 'Unknown Company' : 'Unknown Company';

      return {
        ...report,
        hackerNames,
        programName,
        companyName,
        currentHackerId,
        currentHackerName,
      };
    });

    return NextResponse.json(enrichedReports, { status: 200 });

  } catch (error) {
    console.error('Error fetching hacker reports:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}