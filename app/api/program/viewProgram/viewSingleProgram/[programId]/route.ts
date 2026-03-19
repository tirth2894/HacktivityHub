// import { NextRequest, NextResponse } from 'next/server';
// import { firestore as db } from '@/lib/firebaseAdmin';
// import { getToken } from 'next-auth/jwt';
// import { Program } from '@/models/program';
// import { User } from '@/models/user';

// export async function GET(
//   req: NextRequest,
//   context: { params: Promise<{ programId: string }> }
// ) {
//   // 1. Authorize the request with NextAuth.js
//   const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
//   if (!token) {
//     return NextResponse.json({ message: 'Not authenticated' }, { status: 401 });
//   }

//   // const programId = context.params.programId;
//    const { programId } = await context.params;
//   if (typeof programId !== 'string' || !programId) {
//     return NextResponse.json({ message: 'Missing programId' }, { status: 400 });
//   }

//   try {
//     // 2. Fetch the program document
//     const programDocRef = db.collection('program').doc(programId);
//     const programDocSnap = await programDocRef.get();
//     console.log('Fetched program document:', programDocSnap.data());
//     if (!programDocSnap.exists) {
//       return NextResponse.json({ message: 'Program not found' }, { status: 404 });
//     }

//     const programData = programDocSnap.data() as Program;

//     // 3. Fetch company name using companyId
//     let companyName = 'Unknown Company';
//     if (programData.companyId) {
//       const companyDocRef = db.collection('Users').doc(programData.companyId);
//       const companyDocSnap = await companyDocRef.get();
//       if (companyDocSnap.exists) {
//         const companyData = companyDocSnap.data() as User;
//         companyName = companyData.username  || 'Unknown Company';
//       }
//     }

//     // 4. Return program data with normalized reward points and companyName
//     return NextResponse.json({
//       ...programData,
//       programId,
//       companyName,
//       minRewardPoint: programData.minRewardPoint ?? 0,
//       maxRewardPoint: programData.maxRewardPoint ?? 0,
//     });

//   } catch (error) {
//     console.error('Error fetching program:', error);
//     return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
//   }
// }

import { NextRequest, NextResponse } from 'next/server';
import { firestore as db } from '@/lib/firebaseAdmin';
import { getToken } from 'next-auth/jwt';
import { Program } from '@/models/program';
import { User } from '@/models/user';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ programId: string }> }
) {
  // 1. Authorize the request
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  if (!token) {
    return NextResponse.json({ message: 'Not authenticated' }, { status: 401 });
  }
  const role = token.role;
  // 2. Extract programId
  const { programId } = await context.params;
  if (typeof programId !== 'string' || !programId) {
    return NextResponse.json({ message: 'Missing programId' }, { status: 400 });
  }

  try {
    // 3. Fetch program details
    const programDocRef = db.collection('program').doc(programId);
    const programDocSnap = await programDocRef.get();

    if (!programDocSnap.exists) {
      return NextResponse.json({ message: 'Program not found' }, { status: 404 });
    }

    const programData = programDocSnap.data() as Program;

    // 4. Fetch company name
    let companyName = 'Unknown Company';
    if (programData.companyId) {
      const companyDocRef = db.collection('Users').doc(programData.companyId);
      const companyDocSnap = await companyDocRef.get();
      if (companyDocSnap.exists) {
        const companyData = companyDocSnap.data() as User;
        companyName = companyData.username || 'Unknown Company';
      }
    }

    // 5. Calculate rewards paid from reports having this programId
    const reportsSnap = await db
      .collection('reports')
      .where('programId', '==', programId)
      .get();

    let rewardsPaid = 0;
    reportsSnap.forEach((doc) => {
      const data = doc.data();
      if (data.rewardPoints) {
        rewardsPaid += Number(data.rewardPoints) || 0;
      }
    });

    let privateHackers: { userId: string; username: string }[] = [];
    if (role === 'company') {
      const privateSnap = await db
        .collection('privateProgram')
        .where('programId', '==', programId)
        .get();

      if (!privateSnap.empty) {
        const privateData = privateSnap.docs[0].data();

        const hackerIds: string[] = privateData.hackerIds || [];

        // Fetch hacker details
        const hackerPromises = hackerIds.map(async (id) => {
          const userDoc = await db.collection('Users').doc(id).get();

          if (userDoc.exists) {
            const userData = userDoc.data() as User;
            return {
              userId: id,
              username: userData.username || 'Unknown',
            };
          }

          return null;
        });

        const hackers = await Promise.all(hackerPromises);

        // Remove null values
        privateHackers = hackers.filter(Boolean) as {
          userId: string;
          username: string;
        }[];
      }
    }
    // 6. Return combined result
    return NextResponse.json({
      ...programData,
      programId,
      companyName,
      rewardsPaid,
      privateHackers

    });
  } catch (error) {
    console.error('Error fetching program:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
