import { NextApiRequest, NextApiResponse } from 'next';
import { firestore as db } from '../../../../lib/firebaseAdmin';
import { getToken } from 'next-auth/jwt';
import { User } from '../../../../models/user';
import { FieldValue } from 'firebase-admin/firestore';

export default async function deleteProgram(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'DELETE') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  // 1. Authorize the request with NextAuth.js
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  if (!token) {
    return res.status(401).json({ message: 'Not authenticated' });
  }

  const { programId } = req.query;

  if (!programId || typeof programId !== 'string') {
    return res.status(400).json({ message: 'Program ID is required' });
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
    
    // Only companies should be able to delete programs
    if (userData.role !== 'company') {
        return res.status(403).json({ message: 'Access denied. Only companies can delete programs.' });
    }

    // 3. Verify ownership of the program
    const programDocRef = db.collection('programs').doc(programId);
    const programDocSnap = await programDocRef.get();

    if (!programDocSnap.exists) {
      return res.status(404).json({ message: 'Program not found' });
    }
    
    const programData = programDocSnap.data();

    // CRITICAL SECURITY STEP: Ensure the program belongs to the authenticated company
    if (programData?.companyId !== userId) {
      return res.status(403).json({ message: 'Access denied. You can only delete programs that belong to your company.' });
    }

    // 4. Update the program status to 'deleted' instead of deleting the document
    await programDocRef.update({
      status: 'deleted',
      updatedAt: FieldValue.serverTimestamp(),
    });

    return res.status(200).json({ message: 'Program status updated to deleted' });

  } catch (error) {
    console.error('Error updating program status:', error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
}
