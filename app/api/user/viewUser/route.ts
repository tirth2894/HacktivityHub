import { NextRequest, NextResponse } from 'next/server';
import { firestore as db } from '@/lib/firebaseAdmin';
import { getToken } from 'next-auth/jwt';
import { User } from '@/models/user';

export async function GET(req: NextRequest) {
  try {
    // Authenticate the user using token
    const token = await getToken({
      req,
      secret: process.env.NEXTAUTH_SECRET
    });

    if (!token) {
      return NextResponse.json(
        { message: 'Not authenticated' },
        { status: 401 }
      );
    }

    // Get user ID from token
    const userId = token.id || token.sub;

    if (!userId) {
      return NextResponse.json(
        { message: 'Invalid token: user ID missing' },
        { status: 400 }
      );
    }

    // Fetch user from Firestore
    const userDoc = await db.collection('Users').doc(userId).get();

    if (!userDoc.exists) {
      return NextResponse.json(
        { message: 'User not found' },
        { status: 404 }
      );
    }

    const userData = userDoc.data() as User;

    // 🚫 BLOCK banned, deleted, or inactive users
    if (userData.accountStatus === 'banned') {
      return NextResponse.json(
        { message: 'Account banned. Contact support.' },
        { status: 403 }
      );
    }

    if (userData.accountStatus === 'deleted') {
      return NextResponse.json(
        { message: 'Account deleted.' },
        { status: 403 }
      );
    }

    if (userData.accountStatus === 'inactive') {
      return NextResponse.json(
        { message: 'Account inactive. Verify your email or contact support.' },
        { status: 403 }
      );
    }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...safeUserData } = userData;

    return NextResponse.json(safeUserData, { status: 200 });

  } catch (error) {
    console.error('Error fetching user:', error);
    return NextResponse.json(
      { message: 'Failed to retrieve user data' },
      { status: 500 }
    );
  }
}
