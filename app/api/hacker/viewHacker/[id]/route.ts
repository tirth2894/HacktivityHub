// app/api/hacker/viewHacker/route.ts
/* eslint-disable @typescript-eslint/no-unused-vars */
import { NextRequest, NextResponse } from 'next/server';
import { firestore as db } from '../../../../../lib/firebaseAdmin';
import { getToken } from 'next-auth/jwt';
import { User } from '../../../../../models/user';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });

  if (!token || !token.id) {
    return NextResponse.json({ message: 'Not authenticated' }, { status: 401 });
  }
  const params = await context.params;
  const { id } = params;

  console.log("Username param:", id);
  try {
    let hackerDoc;

    // ✅ CASE 1: No username param → default = logged in user
    if (!id) {
      hackerDoc = await db.collection('Hackers').doc(token.id as string).get();
    } else {
      // ✅ CASE 2: Fetch by username
      // 1️⃣ Find user by name
      const userQuery = await db
        .collection('Users')
        .where("userId", "==", id)
        .limit(1)
        .get();

      if (userQuery.empty) {
        console.log(1)
        return NextResponse.json({ message: 'User not found' }, { status: 404 });
      }

      const userDoc = userQuery.docs[0];
      const userId = userDoc.id;

      // 2️⃣ Find hacker using userId
      const hackerQuery = await db
        .collection('Hackers')
        .where("userId", "==", userId)
        .limit(1)
        .get();

      if (hackerQuery.empty) {
        return NextResponse.json({ message: 'Hacker profile not found' }, { status: 404 });
      }

      hackerDoc = hackerQuery.docs[0];
    }

    if (!hackerDoc.exists) {
      return NextResponse.json({ message: 'Hacker profile not found' }, { status: 404 });
    }

    const hackerProfile = hackerDoc.data();
    const userId = hackerProfile?.userId;

    if (!userId) {
      return NextResponse.json({ message: 'Hacker profile has no associated user ID' }, { status: 404 });
    }

    const userDoc = await db.collection('Users').doc(userId as string).get();

    if (!userDoc.exists) {
      return NextResponse.json({ message: 'User data not found' }, { status: 404 });
    }

    const userData = userDoc.data() as User;

    if (['inactive', 'banned', 'deleted'].includes(userData.accountStatus)) {
      return NextResponse.json({ message: 'User account is not accessible' }, { status: 403 });
    }

    const { password, ...safeUserData } = userData;

    const combinedProfile = {
      ...hackerProfile,
      ...safeUserData,
    };

    // 🔐 OWNER CHECK
    const isOwner = token.id === hackerProfile.userId;

    let hackerInfo
    if (isOwner) {
      // Full profile
      hackerInfo = combinedProfile
      // return NextResponse.json(hackerInfo, { status: 200 });
    } else {
      console.log("Public profile accessed for user:", hackerProfile.userId);
      // Public only (remove sensitive fields)
      hackerInfo = {
        username: combinedProfile.username,
        reputationPoints: hackerProfile.reputationPoints,
        rewardPoints: hackerProfile.rewardPoints,
        rank: hackerProfile.rank,
        badges: hackerProfile.badges,
      };

      // return NextResponse.json(hackerInfo, { status: 200 });
    }
    return NextResponse.json(
      {
        ...hackerInfo,
        isOwner, 
      },
      { status: 200 }
    );

  } catch (error) {
    console.error('Error fetching hacker profile:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}