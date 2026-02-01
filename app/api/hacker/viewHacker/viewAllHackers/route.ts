/* eslint-disable @typescript-eslint/no-explicit-any */

import { NextRequest, NextResponse } from 'next/server';
import { firestore as db } from '../../../../../lib/firebaseAdmin';
import { getToken } from 'next-auth/jwt';
import { User } from '../../../../../models/user';

export async function GET(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  const currentUserId = token?.id ?? null;

  try {
    // Fetch all hackers
    const hackersSnapshot = await db.collection('Hackers').get();

    const leaderboardPromises = hackersSnapshot.docs.map(async (doc) => {
      const hacker = doc.data();
      const userId = doc.id; // docId == userId

      const userDoc = await db.collection('Users').doc(userId).get();
      if (!userDoc.exists) return null;

      const user = userDoc.data() as User;

      if (['inactive', 'banned', 'deleted'].includes(user.accountStatus)) {
        return null;
      }

      const reportsSnapshot = await db
        .collection('reports')
        .where('hackerIds', 'array-contains', userId)
        .get();

      return {
        id: userId,
        username: user.username || 'Unknown',
        rewardPoints: hacker.rewardPoints || 0,
        rank: hacker.rank || 0,
        reportsCount: reportsSnapshot.size,
        isCurrentUser: currentUserId === userId,
      };
    });

    const leaderboard = (await Promise.all(leaderboardPromises)).filter(Boolean) as any[];

    // If logged in → move current user to top
    leaderboard.sort((a, b) => b.rewardPoints - a.rewardPoints);


    return NextResponse.json(
      {
        isAuthenticated: Boolean(currentUserId),
        leaderboard,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error('Leaderboard error:', error);
    return NextResponse.json(
      { message: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
