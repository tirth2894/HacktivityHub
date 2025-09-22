import { NextApiRequest, NextApiResponse } from 'next';
import { firestore as db } from '../../../../lib/firebaseAdmin';
import { getToken } from 'next-auth/jwt';
import { Program } from '../../../../models/program';
import { User } from '../../../../models/user';

export default async function viewAllPrograms(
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
    
    // 2. Fetch the user's data to get their role and account status
    const userDocRef = db.collection('Users').doc(userId);
    const userDocSnap = await userDocRef.get();
    
    if (!userDocSnap.exists) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    const userData = userDocSnap.data() as User;
    
    // Check account status and role
    if (userData.accountStatus === 'inactive' || userData.accountStatus === 'banned' || userData.accountStatus === 'deleted') {
      return res.status(403).json({ message: 'User account is not accessible' });
    }
    
    // Only companies should be able to view their programs
    if (userData.role !== 'company') {
        return res.status(403).json({ message: 'Access denied. Only companies can view programs.' });
    }

    // 3. Query for all programs associated with the company's userId
    const programsCollectionRef = db.collection('programs');
    const programsQuery = programsCollectionRef.where('companyId', '==', userId);
    const programsSnapshot = await programsQuery.get();

    // 4. Map the documents to an array of Program objects
    const allPrograms: Program[] = [];
    programsSnapshot.forEach(doc => {
      const data = doc.data();
      allPrograms.push({
        ...data,
        programId: doc.id,
      } as Program);
    });

    // 5. Return the list of programs
    return res.status(200).json(allPrograms);

  } catch (error) {
    console.error('Error fetching programs:', error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
}