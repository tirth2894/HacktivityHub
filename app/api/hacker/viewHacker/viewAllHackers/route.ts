import { NextRequest, NextResponse } from 'next/server';
import { firestore as db } from '../../../../../lib/firebaseAdmin'; 
import { getToken } from 'next-auth/jwt';
import { User } from '../../../../../models/user'; 

export async function GET(req: NextRequest) {
  // Authorize the request with NextAuth.js
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  console.log('Token:', token);
  if (!token) {
    return NextResponse.json({ message: 'Not authenticated' }, { status: 401 });
  }

  const hackerId = token.id;

  if (typeof hackerId !== 'string' || !hackerId) {
    return NextResponse.json({ message: 'Missing hackerId' }, { status: 400 });
  }

  try {
    // Fetch current user's hacker profile
    const hackerDoc = await db.collection('Hackers').where("userId", "==", hackerId).limit(1).get();
    if (hackerDoc.empty) {
      return NextResponse.json({ message: 'Hacker profile not found' }, { status: 404 });
    }

    const hackerProfile = hackerDoc.docs[0].data();
    const userId = hackerProfile?.userId;

    if (!userId) {
        return NextResponse.json({ message: 'Hacker profile has no associated user ID' }, { status: 404 });
    }
    
    // Fetch the user data for current user
    const userDoc = await db.collection('Users').doc(userId as string).get();

    if (!userDoc.exists) {
      return NextResponse.json({ message: 'User data not found' }, { status: 404 });
    }

    const userData = userDoc.data() as User;

    if (['inactive', 'banned', 'deleted'].includes(userData.accountStatus)) {
      return NextResponse.json({ message: 'User account is not accessible' }, { status: 403 });
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...safeUserData } = userData;

    const currentUser = {
      id: hackerId,
      username: safeUserData.username  || "Unknown", // adjust if your user schema differs
    };

    // Fetch all hackers for leaderboard (only those with role 'hacker')
    const hackersSnapshot = await db.collection('Hackers').get();

    // For each hacker, get their user info and reports count
    const leaderboardPromises = hackersSnapshot.docs.map(async (doc:FirebaseFirestore.QueryDocumentSnapshot) => {
      const hacker = doc.data();

      // Get user info for this hacker
      const userDoc = await db.collection('Users').doc(hacker.userId).get();
      if (!userDoc.exists) return null;

      const user = userDoc.data() as User;

      if (['inactive', 'banned', 'deleted'].includes(user.accountStatus)) {
        return null;
      }

      // Get reports count (assuming reports collection has hackerId or userId)
      // Adjust this if reports store array of hackers
      const reportsSnapshot = await db.collection('reports')
        .where('hackerIds', 'array-contains', hacker.userId) // assuming 'hackerIds' is an array field
        .get();

      const reportsCount = reportsSnapshot.size;

      return {
        id: hacker.userId,
        username: user.username  || "Unknown",
        rewardPoints: hacker.rewardPoints || 0,
        reportsCount,
        isCurrentUser: hacker.userId === hackerId,
        rank:hacker.rank || 0
      };
    });

    const leaderboardData = (await Promise.all(leaderboardPromises)).filter(Boolean);

    return NextResponse.json({ currentUser, leaderboard: leaderboardData }, { status: 200 });

  } catch (error) {
    console.error('Error fetching hacker profile:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
