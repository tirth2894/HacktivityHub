import { NextApiRequest, NextApiResponse } from 'next';
import { firestore as db } from '../../../../lib/firebaseAdmin'; // Assuming this path is correct for your project
import { getToken } from 'next-auth/jwt';
import { User } from '../../../../models/user'; // Assuming you have a User model defined

export default async function viewHackerProfile(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  // Authorize the request with NextAuth.js
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  if (!token) {
    return res.status(401).json({ message: 'Not authenticated' });
  }

  const { hackerId } = req.query;

  if (typeof hackerId !== 'string' || !hackerId) {
    return res.status(400).json({ message: 'Missing hackerId' });
  }

  try {
    // CORRECTED: Use firebase-admin syntax with collection().doc()
    const hackerDoc = await db.collection('hackers').doc(hackerId as string).get();

    if (!hackerDoc.exists) {
      return res.status(404).json({ message: 'Hacker profile not found' });
    }

    const hackerProfile = hackerDoc.data();
    const userId = hackerProfile?.userId;

    if (!userId) {
        return res.status(404).json({ message: 'Hacker profile has no associated user ID' });
    }
    
    // CORRECTED: Use firebase-admin syntax with collection().doc()
    const userDoc = await db.collection('Users').doc(userId as string).get();

    if (!userDoc.exists) {
      return res.status(404).json({ message: 'User data not found' });
    }

    const userData = userDoc.data() as User;

    // Check if the user account is active before returning any data
    if (['inactive', 'banned', 'deleted'].includes(userData.accountStatus)) {
      return res.status(403).json({ message: 'User account is not accessible' });
    }

    // Explicitly destructure the password field to exclude it from the response
    const { password, ...safeUserData } = userData;
    
    // Combine the hacker and sanitized user data for the full profile
    const combinedProfile = {
      ...hackerProfile,
      ...safeUserData,
    };

    return res.status(200).json(combinedProfile);
  } catch (error) {
    console.error('Error fetching hacker profile:', error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
}