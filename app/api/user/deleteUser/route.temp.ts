
import { NextApiRequest, NextApiResponse } from 'next';
import { Timestamp } from 'firebase-admin/firestore';
import { getToken } from 'next-auth/jwt'; // Import getToken for authorization
// Import the pre-initialized auth and firestore from your lib file
import { auth, firestore as db } from '../../../../lib/firebaseAdmin'; 

interface DeleteUserRequestBody {
  userId: string;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'DELETE') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  // 1. Authorize the request using the JWT token
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  if (!token || token.role !== 'admin') {
    // Only allow authenticated admins to perform this action
    return res.status(403).json({ message: 'Forbidden: You must be an admin to perform this action.' });
  }

  const { userId }: DeleteUserRequestBody = req.body;

  // Basic input validation
  if (!userId) {
    return res.status(400).json({ message: 'Missing required fields: userId' });
  }

  try {
    // Get a reference to the user document
    const userDocRef = db.collection('Users').doc(userId);
    const userDoc = await userDocRef.get();

    // Check if the user exists before updating
    if (!userDoc.exists) {
      return res.status(404).json({ message: 'User not found.' });
    }

    // Update the user's accountStatus field
    await userDocRef.update({ 
      accountStatus: 'deleted',
      updatedAt: Timestamp.now(),
    });

    // You may also want to delete the user from Firebase Auth to prevent login
    await auth.deleteUser(userId);

    return res.status(200).json({ message: `User with ID ${userId} status updated to 'deleted'.` });

  } catch (error: unknown) {
    console.error('Delete user error:', error);
    
    if (error && typeof error === 'object' && 'code' in error) {
      if (error.code === 'auth/user-not-found') {
        return res.status(404).json({ message: 'User not found in Firebase Authentication.' });
      }
    }
    
    return res.status(500).json({ message: 'Failed to delete user' });
  }
}
