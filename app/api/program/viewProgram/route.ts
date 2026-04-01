/* eslint-disable @typescript-eslint/no-explicit-any */

import { NextRequest, NextResponse } from 'next/server';
import { firestore as db } from '@/lib/firebaseAdmin';
import { getToken } from 'next-auth/jwt';
import { Program } from '@/models/program';
import { User } from '@/models/user';

interface ProgramWithCompanyName extends Program {
  companyName: string;
  reportCount: number;
}

export async function GET(req: NextRequest) {
  try {
    // 1. Authorize the request with NextAuth.js
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token) {
      return NextResponse.json({ message: 'Not authenticated' }, { status: 401 });
    }

    const userId = (token.id || token.sub) as string;
    if (!userId) {
      return NextResponse.json({ message: 'User ID missing in token' }, { status: 401 });
    }

    // 2. Fetch the user's data
    const userDocRef = db.collection('Users').doc(userId);
    const userDocSnap = await userDocRef.get();

    if (!userDocSnap.exists) {
      return NextResponse.json({ message: 'User not found' }, { status: 404 });
    }

    const userData = userDocSnap.data() as User;
    const invalidStatus = ['inactive', 'banned', 'deleted'];
    if (invalidStatus.includes(userData.accountStatus)) {
      return NextResponse.json({ message: 'User account is not accessible' }, { status: 403 });
    }

    let programsSnapshot;

    if (userData.role === 'company') {
      // Company: only its own programs
      programsSnapshot = await db
        .collection('program')
        .where('companyId', '==', userId)
        .get();
    }
    else if (userData.role === 'hacker') {
      // 1. Fetch all PUBLIC programs
      const publicProgramsSnap = await db
        .collection('program')
        .where('visibility', 'in', ['public', 'Public', 'PUBLIC'])
        .get();

      // 2. Fetch private program access where this hacker is allowed
      const privateAccessSnap = await db
        .collection('privateProgram')
        .where('hackerIds', 'array-contains', userId)
        .get();

      // 3. Extract allowed program IDs
      const allowedProgramIds = privateAccessSnap.docs.map(
        (doc) => doc.data().programId
      );

      // 4. Fetch those programs from main program collection
      const privateProgramsDocs: FirebaseFirestore.QueryDocumentSnapshot[] = [];

      if (allowedProgramIds.length > 0) {
        // ⚠️ Firestore 'in' supports max 10 IDs
        const chunkSize = 10;
        const chunks = [];

        for (let i = 0; i < allowedProgramIds.length; i += chunkSize) {
          chunks.push(allowedProgramIds.slice(i, i + chunkSize));
        }

        for (const chunk of chunks) {
          const snap = await db
            .collection('program')
            .where('__name__', 'in', chunk) // docId = programId
            .get();

          privateProgramsDocs.push(...snap.docs);
        }
      }

      // 5. Merge public + private programs
      const allProgramsDocs = [
        ...publicProgramsSnap.docs,
        ...privateProgramsDocs,
      ];

      // 6. Assign to programsSnapshot (IMPORTANT)
      programsSnapshot = {
        docs: allProgramsDocs,
      } as FirebaseFirestore.QuerySnapshot;

      console.log(
        "Programs visible to hacker:",
        allProgramsDocs.map((doc) => doc.id)
      );
    }
    else if (userData.role === 'admin') {
      // Admin: all programs
      programsSnapshot = await db.collection('program').get();
      console.log(
        'Fetched all programs for admin:',
        programsSnapshot.docs.map((doc) => doc.id)
      );
    }
    else if (userData.role === 'evaluator') {
      // Evaluator: programs from companies where evaluator is in teamMembers

      // Step 1: Find all companies where current userId is in teamMembers array
      const companiesSnapshot = await db
        .collection('company')  // make sure collection name is 'companies'
        .where('teamMembers', 'array-contains', userId)
        .get();

      if (companiesSnapshot.empty) {
        // No companies have this evaluator → return empty programs
        programsSnapshot = { docs: [], empty: true };
      } else {
        // Step 2: Extract all company userIds (which are the companyId in programs)
        const allowedCompanyIds = companiesSnapshot.docs.map(doc => doc.data().userId);

        // Step 3: Fetch programs belonging to any of these companies
        programsSnapshot = await db
          .collection('program')
          .where('companyId', 'in', allowedCompanyIds)
          .get();

        console.log(
          'Fetched programs for evaluator from companies:',
          allowedCompanyIds,
          '→ Program IDs:',
          programsSnapshot.docs.map(doc => doc.id)
        );
      }

    }
    else {
      return NextResponse.json({ message: 'Access denied for this role' }, { status: 403 });
    }

    const allPrograms: ProgramWithCompanyName[] = [];

    // ✅ Fetch all report counts in parallel for efficiency
    const programIds = programsSnapshot.docs.map((doc) => doc.id);

    // Run a single query per program in parallel
    const reportCountPromises = programIds.map(async (programId) => {
      const reportsSnapshot = await db
        .collection('reports')
        .where('programId', '==', programId)
        .get();
      return { programId, count: reportsSnapshot.size };
    });

    const reportCounts = await Promise.all(reportCountPromises);
    const reportCountMap = Object.fromEntries(
      reportCounts.map((r) => [r.programId, r.count])
    );

    // Combine all data
    for (const doc of programsSnapshot.docs) {
      const programData = doc.data() as Program;
      const programId = doc.id;

      // Get company name
      const companyId = programData.companyId;
      let companyName = 'Unknown Company';

      try {
        const companyDoc = await db.collection('Users').doc(companyId).get();
        if (companyDoc.exists) {
          const companyData = companyDoc.data() as User;
          companyName = companyData.username || 'Unknown Company';
        }
      } catch (err) {
        console.warn(`Could not fetch company info for ID: ${companyId}`, err);
      }

      // Get report count
      const reportCount = reportCountMap[programId] || 0;

      let privateHackers: { userId: string; username: string }[] = [];

      if (
        userData.role === "company" && // 🔥 IMPORTANT CHECK
        programData.visibility?.toLowerCase() === "private"
      ) {
        const privateSnap = await db
          .collection("privateProgram")
          .where("programId", "==", programId)
          .get();

        if (!privateSnap.empty) {
          const hackerIds: string[] = privateSnap.docs[0].data().hackerIds || [];

          const hackerDocs = await Promise.all(
            hackerIds.map(async (id) => {
              const userDoc = await db.collection("Users").doc(id).get();
              if (userDoc.exists) {
                const user = userDoc.data() as User;
                return {
                  userId: id,
                  username: user.username,
                };
              }
              return null;
            })
          );

          privateHackers = hackerDocs.filter(Boolean) as {
            userId: string;
            username: string;
          }[];
        }
      }
      
      const responseProgram: any = {
        ...programData,
        programId,
        companyName,
        reportCount,
      };
      if (userData.role === "company") {
        responseProgram.privateHackers = privateHackers;
      }

      allPrograms.push(responseProgram);
    }

    return NextResponse.json(allPrograms, { status: 200 });
  } catch (error) {
    console.error('Error fetching programs:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
