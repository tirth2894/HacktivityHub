import { NextApiRequest, NextApiResponse } from 'next';
import { firestore as db } from '../../../../lib/firebaseAdmin';
import { getToken } from 'next-auth/jwt';
import { User } from '../../../../models/user';
import { Timestamp } from 'firebase-admin/firestore'; // Import Timestamp from firebase-admin

export default async function updateHackerProfile(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'PATCH') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  // 1. Authorize the request with NextAuth.js
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  if (!token) {
    return res.status(401).json({ message: 'Not authenticated' });
  }

  // Get the hacker ID from the request query and data from the body
  const { hackerId } = req.query;
  const { reputationPoints, rewardPoints, badges, rank } = req.body;

  if (typeof hackerId !== 'string' || !hackerId) {
    return res.status(400).json({ message: 'Missing hackerId' });
  }

  try {
    // Get the hacker document to check ownership and existence
    const hackerDocRef = db.collection('hackers').doc(hackerId);
    const hackerDocSnap = await hackerDocRef.get();

    if (!hackerDocSnap.exists) {
      return res.status(404).json({ message: 'Hacker profile not found' });
    }

    const hackerProfile = hackerDocSnap.data();

    // 2. Authorize: Ensure the user from the token owns this hacker profile
    if (hackerProfile?.userId !== token.id) {
      return res.status(403).json({ message: 'Unauthorized access' });
    }

    // 3. Check Account Status: Fetch the user data to validate their account status
    const userDocRef = db.collection('Users').doc(token.id as string);
    const userDocSnap = await userDocRef.get();

    if (!userDocSnap.exists) {
        return res.status(404).json({ message: 'User data not found' });
    }

    const userData = userDocSnap.data() as User;
    if (['inactive', 'banned', 'deleted'].includes(userData.accountStatus)) {
      return res.status(403).json({ message: 'User account is not active' });
    }

    // Prepare the update data, only including fields that were passed in the request
    const updateData: any = {
      updatedAt: Timestamp.now(),
    };

    if (reputationPoints != null) updateData.reputationPoints = reputationPoints;
    if (rewardPoints != null) updateData.rewardPoints = rewardPoints;
    if (badges != null) updateData.badges = badges;
    // We do not allow the user to directly update their rank, as this is likely server-calculated
    // if (rank != null) updateData.rank = rank;

    // 4. Update the document using the .update() method from firebase-admin
    await hackerDocRef.update(updateData);

    return res.status(200).json({ message: 'Hacker profile updated successfully', updateData });

  } catch (error) {
    console.error('Error updating hacker profile:', error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
}