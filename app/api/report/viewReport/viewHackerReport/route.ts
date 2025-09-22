import { NextApiRequest, NextApiResponse } from 'next';
import { firestore as db } from '../../../../../lib/firebaseAdmin';
import { getToken } from 'next-auth/jwt';
import { User } from '../../../../../models/user';

export default async function viewMyReports(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  // 1. Authorize the request with NextAuth.js
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  if (!token) {
    return res.status(401).json({ message: 'Not authenticated' });
  }

  try {
    const userId = token.uid as string;

    // 2. Fetch the user's data to check their role and status
    const userDocRef = db.collection('Users').doc(userId);
    const userDocSnap = await userDocRef.get();

    if (!userDocSnap.exists) {
      return res.status(404).json({ message: 'User not found' });
    }

    const userData = userDocSnap.data() as User;

    if (
      userData.accountStatus === 'inactive' ||
      userData.accountStatus === 'banned' ||
      userData.accountStatus === 'deleted'
    ) {
      return res.status(403).json({ message: 'User account is not accessible' });
    }

    // 3. Query reports collection for reports owned by the authenticated user
    const reportsRef = db.collection('reports');
    const q = reportsRef.where('hackerIds', 'array-contains', userId);
    const querySnapshot = await q.get();

    const reports: any[] = [];
    querySnapshot.forEach((doc) => {
      const reportData = doc.data();
      reports.push({ id: doc.id, ...reportData });
    });

    return res.status(200).json(reports);
  } catch (error) {
    console.error('Error fetching reports:', error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
}
