// pages/api/user/view-user.ts
// This API route fetches a user's public profile data.

import { NextApiRequest, NextApiResponse } from 'next';
import { firestore as db } from '../../../../lib/firebaseAdmin'; // Adjust the import path as needed
import { User } from '../../../../models/user'; // Import the User model
import { getToken } from 'next-auth/jwt'; // Import getToken

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  // Authorize the request
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  if (!token) {
    return res.status(401).json({ message: 'Not authenticated' });
  }

  const { userId } = req.query;

  if (!userId || typeof userId !== 'string') {
    return res.status(400).json({ message: 'User ID is required' });
  }

  try {
    const userDocRef = db.collection('Users').doc(userId);
    const userDoc = await userDocRef.get();

    if (!userDoc.exists) {
      return res.status(404).json({ message: 'User not found' });
    }

    const userData = userDoc.data() as User;

    // Check if the user's account is active. This check is crucial
    // to prevent access to data of inactive, banned, or deleted accounts.
    if (['inactive', 'banned', 'deleted'].includes(userData.accountStatus)) {
      return res.status(403).json({ message: 'User account is not accessible' });
    }

    // Return the user data (excluding sensitive fields like password)
    // The password field is not present in the User model in the first place,
    // but this is a good practice to ensure no sensitive data is exposed.

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...safeUserData } = userData;

    return res.status(200).json(safeUserData);

  } catch (error) {
    console.error('Error fetching user data:', error);
    return res.status(500).json({ message: 'Failed to retrieve user data' });
  }
}
