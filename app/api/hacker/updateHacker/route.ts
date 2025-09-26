import { NextRequest, NextResponse } from 'next/server';
import { firestore as db } from '@/lib/firebaseAdmin';
import { getToken } from 'next-auth/jwt';
import { User } from '@/models/user';
import { Timestamp } from 'firebase-admin/firestore';

// API Route: PATCH /api/hacker/updateUser?hackerId=123
export async function PATCH(req: NextRequest) {


  // 2. Get token from request using next-auth
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  if (!token) {
    return NextResponse.json({ message: 'Not authenticated' }, { status: 401 });
  }

  try {
    const body = await req.json();
    // const { reputationPoints, rewardPoints, badges, name, email } = body;
    const { username, email } = body;
    console.log(username,email);
    // 3. Get hacker document
    const hackerDocRef = db.collection('Hackers').doc(token.id);
    const hackerDocSnap = await hackerDocRef.get();

    if (!hackerDocSnap.exists) {
      return NextResponse.json({ message: 'Hacker profile not found' }, { status: 404 });
    }

    const hackerProfile = hackerDocSnap.data();

    // 4. Check ownership
    if (hackerProfile?.userId !== token.id) {
      return NextResponse.json({ message: 'Unauthorized access' }, { status: 403 });
    }

    // 5. Check user account status
    const userDocRef = db.collection('Users').doc(token.id as string);
    const userDocSnap = await userDocRef.get();

    if (!userDocSnap.exists) {
      return NextResponse.json({ message: 'User data not found' }, { status: 404 });
    }

    const userData = userDocSnap.data() as User;
    if (['inactive', 'banned', 'deleted'].includes(userData.accountStatus)) {
      return NextResponse.json({ message: 'User account is not active' }, { status: 403 });
    }

    // 6. Prepare update data
   const updateData: Partial<User> & { updatedAt: FirebaseFirestore.Timestamp } = {
  updatedAt: Timestamp.now(),
};

    // if (reputationPoints != null) updateData.reputationPoints = reputationPoints;
    // if (rewardPoints != null) updateData.rewardPoints = rewardPoints;
    // if (badges != null) updateData.badges = badges;
    if (username != null) updateData.username = username;
    if (email != null) updateData.email = email;
    // rank is NOT updatable

    // 7. Perform update
    await userDocRef.update(updateData);

   return NextResponse.json({
  message: 'User profile updated successfully',
  username: updateData.username,
  email: updateData.email,
});

  } catch (error) {
    console.error('Error updating hacker profile:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
