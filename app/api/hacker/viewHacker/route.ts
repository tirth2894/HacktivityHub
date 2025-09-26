// app/api/hacker/viewHacker/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { firestore as db } from '../../../../lib/firebaseAdmin'; 
import { getToken } from 'next-auth/jwt';
import { User } from '../../../../models/user'; 

// Use the new App Router syntax by exporting a named function for the HTTP method.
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
    // CORRECTED: Use firebase-admin syntax with collection().doc()
      const hackerDoc = await db.collection('Hackers').where("userId", "==", hackerId).limit(1).get();
    if (hackerDoc.empty) {
      return NextResponse.json({ message: 'Hacker profile not found' }, { status: 404 });
    }

    const hackerProfile = hackerDoc.docs[0].data();
    const userId = hackerProfile?.userId;

    if (!userId) {
        return NextResponse.json({ message: 'Hacker profile has no associated user ID' }, { status: 404 });
    }
    
    // CORRECTED: Use firebase-admin syntax with collection().doc()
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
    
    const combinedProfile = {
      ...hackerProfile,
      ...safeUserData,
    };

    return NextResponse.json(combinedProfile, { status: 200 });

  } catch (error) {
    console.error('Error fetching hacker profile:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
