/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */

import { NextRequest, NextResponse } from 'next/server';
import { firestore as db } from '@/lib/firebaseAdmin';
import { getToken } from 'next-auth/jwt';
import { User } from '@/models/user';
import { Company } from '@/models/company';

export async function GET(req: NextRequest) {
  try {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token) {
      return NextResponse.json({ message: 'Not authenticated' }, { status: 401 });
    }

    const userId = token.id;
    if (!userId) {
      return NextResponse.json({ message: 'Invalid token: user ID missing' }, { status: 400 });
    }

    const userDocRef = db.collection('Users').doc(userId);
    const userDocSnap = await userDocRef.get();

    if (!userDocSnap.exists) {
      return NextResponse.json({ message: 'User not found' }, { status: 404 });
    }

    const userData = userDocSnap.data() as User;
    if (['inactive', 'banned', 'deleted'].includes(userData.accountStatus)) {
      return NextResponse.json({ message: 'User account is not accessible' }, { status: 403 });
    }

    const companyQuerySnap = await db
      .collection('company')
      .where('userId', '==', userId)
      .limit(1)
      .get();

    if (companyQuerySnap.empty) {
      return NextResponse.json({ message: 'Company profile not found for this user' }, { status: 404 });
    }

    const companyDocSnap = companyQuerySnap.docs[0];
    const companyData = companyDocSnap.data() as User & Company;
    const companyId = companyDocSnap.id;

    // Fetch all programs of this company
    const programQuerySnap = await db
      .collection('program')
      .where('companyId', '==', companyId)
      .get();

    const programs = programQuerySnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    const programIds = programs.map(p => p.id);

    // Fetch all reports belonging to this company's programs
    const reports: any[] = [];

if (programIds.length > 0) {
  const chunks: string[][] = [];

  for (let i = 0; i < programIds.length; i += 10) {
    chunks.push(programIds.slice(i, i + 10));
  }

  for (const chunk of chunks) {
    const reportsQuerySnap = await db
      .collection('reports')
      .where('programId', 'in', chunk)
      .get();

    reports.push(...reportsQuerySnap.docs.map(doc => doc.data()));
  }
}


    // Compute statistics
    const programsCount = programs.length;
    const reportsReceived = reports.length;

    const avgResponseTime =
      reportsReceived > 0
        ? reports.reduce((sum, r) => sum + (r.responseTime || 0), 0) / reportsReceived
        : 0;

    const rewardsPaid = reports.reduce((sum, r) => sum + Number(r.rewardPoints || 0), 0);

    const { password, ...safeUserData } = userData;

    // Existing structure (unchanged)
    const combinedProfile = {
      ...companyData,
      userProfile: safeUserData,
      stats: {
        programsCount,
        reportsReceived,
        avgResponseTime,
        rewardsPaid,
      },
    };

    // ✅ New dashboarddata (added after existing)
    const dashboarddata = {
      companyName: companyData.username,
      topVulnerabilities: [], // you can fill this later
      recentPrograms: programs
        .sort((a: any, b: any) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
        .slice(0, 5)
        .map((p: any, i) => ({
          // srNo: i + 1,
          id: p.programId,
          programName: p.title || p.name || 'Unnamed Program',
          createdAt: p.createdAt || null,
          status: p.status || 'Unknown',
        })),
    };

    // ✅ Return both old and new data together
    return NextResponse.json({ ...combinedProfile, dashboarddata }, { status: 200 });
  } catch (error) {
    console.error('Error fetching company data:', error);
    return NextResponse.json({ message: 'Failed to retrieve company data' }, { status: 500 });
  }
}

// added for App Router: Method restriction not needed as only GET is exported
