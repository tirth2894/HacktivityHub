import { NextRequest, NextResponse } from 'next/server';
import { firestore as db } from '@/lib/firebaseAdmin';
import { getToken } from 'next-auth/jwt';
import { User } from '@/models/user';

export async function GET(req: NextRequest) {
  try {
    // 1. Authorize the request
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });

    if (!token) {
      return NextResponse.json({ message: 'Not authenticated' }, { status: 401 });
    }

    const userId = token.id;
    if (!userId) {
      return NextResponse.json({ message: 'User ID missing in token' }, { status: 401 });
    }

    // 2. Validate user
    const userDocRef = db.collection('Users').doc(userId);
    const userDocSnap = await userDocRef.get();

    if (!userDocSnap.exists) {
      return NextResponse.json({ message: 'User not found' }, { status: 404 });
    }

    const userData = userDocSnap.data() as User;

    if (
      userData.accountStatus === 'inactive' ||
      userData.accountStatus === 'banned' ||
      userData.accountStatus === 'deleted'
    ) {
      return NextResponse.json({ message: 'User account is not accessible' }, { status: 403 });
    }

    // 3. Fetch public reports
    const reportsRef = db.collection('reports');
    const querySnapshot = await reportsRef.where('isPublic', '==', true).get();

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const reports: any[] = [];

    for (const doc of querySnapshot.docs) {
      const reportData = doc.data();
      const reportId = doc.id;

      // 4. Fetch program title and company name
      let programTitle = 'Unknown Program';
      let companyName = 'Unknown Company';

      if (reportData.programId) {
        const programDoc = await db.collection('program').doc(reportData.programId).get();
        if (programDoc.exists) {
          const programData = programDoc.data();
          programTitle = programData?.title || 'Unknown Program';

          if (programData?.companyId) {
            const companyDoc = await db.collection('Users').doc(programData.companyId).get();
            if (companyDoc.exists) {
              const companyData = companyDoc.data() as User;
              companyName =
                companyData?.username || companyData?.username || 'Unknown Company';
            }
          }
        }
      }

      // 5. Fetch reporter usernames (multiple hackerIds)
     
      const hackerIds: string[] = reportData.hackerIds || [];
      const usernames: string[] = [];
      const hackerNames: string[] = [];

      for (const hackerId of hackerIds) {
        try {
          const userDoc = await db.collection('Users').doc(hackerId).get();

          if (userDoc.exists) {
            const userData = userDoc.data() as User;

            const name = userData?.username || 'Unknown User';

            usernames.push(name);      // existing field
            hackerNames.push(name);    // new field (same logic)
          } else {
            usernames.push('Unknown User');
            hackerNames.push('Unknown User');
          }

        } catch (err) {
          console.log(err);
          usernames.push('Unknown User');
          hackerNames.push('Unknown User');
        }
      }

      // 6. Add enriched report
      reports.push({
        id: reportId,
        ...reportData,
        programTitle,
        companyName,
        usernames, // ✅ list of hacker usernames
        hackerNames,
      });
    }

    return NextResponse.json(reports, { status: 200 });

  } catch (error) {
    console.error('Error fetching public reports:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
