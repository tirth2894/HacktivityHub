/* eslint-disable @typescript-eslint/no-explicit-any */

import { NextRequest, NextResponse } from 'next/server';
import { firestore as db } from '@/lib/firebaseAdmin';
import { getToken } from 'next-auth/jwt';

export async function GET(req: NextRequest) {
  try {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token) {
      return NextResponse.json({ message: 'Not authenticated' }, { status: 401 });
    }

    const userId = (token.id || token.sub) as string;

    const userDoc = await db.collection('Users').doc(userId).get();
    if (userDoc.data()?.role !== 'hacker') {
      return NextResponse.json({ recommendations: [] });
    }

    // 1️⃣ Fetch ALL reports and count per programId
    const reportsSnap = await db.collection('reports').get();

    const reportCount: Record<string, number> = {};
    reportsSnap.forEach((doc) => {
      const programId = doc.data().programId;
      if (programId) {
        reportCount[programId] = (reportCount[programId] || 0) + 1;
      }
    });

    if (Object.keys(reportCount).length === 0) {
      return NextResponse.json({ recommendations: [] });
    }

    // 2️⃣ Find programId with most reports
    const topProgramId = Object.entries(reportCount).sort(
      (a, b) => b[1] - a[1]
    )[0][0];

    // 3️⃣ Fetch all program details
    const programsSnap = await db.collection('program').get();

    const programMap: Record<string, any> = {};
    programsSnap.forEach((doc) => {
      programMap[doc.id] = { programId: doc.id, ...doc.data() };
    });

    const baseProgram = programMap[topProgramId];
    if (!baseProgram) {
      return NextResponse.json({ recommendations: [] });
    }

    const otherPrograms = Object.values(programMap).filter(
      (p) => p.programId !== topProgramId
    );

    if (otherPrograms.length === 0) {
      return NextResponse.json({ recommendations: [] });
    }
console.log(baseProgram,otherPrograms)
const toFocusAreas = (val: any): string[] => {
  if (!val) return [];
  if (Array.isArray(val)) return val;
  return val.split(',').map((s: string) => s.trim()).filter(Boolean);
};
    // 4️⃣ Call Python API
    const res = await fetch('http://127.0.0.1:8000/recommend-programs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        base_program: {
          programId: baseProgram.programId,
          title: baseProgram.title || '',
          description: baseProgram.description || '',
          focusAreas: toFocusAreas(baseProgram.focusAreas),
        },
        other_programs: otherPrograms.map((p: any) => ({
          programId: p.programId,
          title: p.title || '',
          description: p.description || '',
         focusAreas: toFocusAreas(p.focusAreas),
        })),
      }),
    });

    if (!res.ok) {
      return NextResponse.json({ recommendations: [] });
    }

    const data = await res.json();

    return NextResponse.json({
      topProgramId: baseProgram.programId,
      recommendations: data.recommended || [],
    });

  } catch (err) {
    console.error(err);
    return NextResponse.json({ recommendations: [] });
  }
}