import { NextRequest, NextResponse } from 'next/server';
import { firestore as db, auth } from '@/lib/firebaseAdmin';
import { User } from '@/models/user';
import { hash, compare } from 'bcryptjs';
import { getToken } from 'next-auth/jwt';
import { Timestamp } from 'firebase-admin/firestore';

export async function PATCH(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });

  if (!token || !token.id || !token.role) {
    return NextResponse.json(
      { message: 'Not authenticated or token missing required data' },
      { status: 401 }
    );
  }

  const currentUserId = token.id;
  const currentUserRole = token.role;

  const body = await req.json();
  const { email, username, password, accountStatus, role, curPassword } = body;

  try {
    const userDocRef = db.collection('Users').doc(currentUserId);
    const userDoc = await userDocRef.get();

    if (!userDoc.exists) {
      return NextResponse.json({ message: 'User not found' }, { status: 404 });
    }

    const updateData: Partial<User> = {};

    if (email) {
      await auth.updateUser(currentUserId, { email });
      updateData.email = email;
    }
    if (username) {
      updateData.username = username;
    }
    if (accountStatus) {
      if (currentUserRole !== 'admin') {
        return NextResponse.json(
          { message: 'Forbidden: Only admins can change account status.' },
          { status: 403 }
        );
      }
      updateData.accountStatus = accountStatus;
    }
    if (role) {
      if (currentUserRole !== 'admin') {
        return NextResponse.json(
          { message: 'Forbidden: Only admins can change user roles.' },
          { status: 403 }
        );
      }
      updateData.role = role;
    }

    if (password) {

      if (!curPassword) {
        return NextResponse.json(
          { message: 'Current password is required to change your password.' },
          { status: 400 }
        );
      }
     
      const storedHashedPassword = userDoc.data()?.password;

      const isMatch = await compare(curPassword, storedHashedPassword);
      if (!isMatch) {
        return NextResponse.json(
          { message: 'Current password is incorrect.' },
          { status: 401 }
        );
      }

      await auth.updateUser(currentUserId, { password });
      const hashedPassword = await hash(password, 10);
      updateData.password = hashedPassword;
      console.log(1)
    }


    updateData.updatedAt = Timestamp.now();
    await userDocRef.update(updateData);

    return NextResponse.json({ message: 'User updated successfully' }, { status: 200 });

  } catch (error) {
    console.error('Error updating user data:', error);
    return NextResponse.json({ message: 'Failed to update user' }, { status: 500 });
  }
}

// Block other HTTP methods
export function GET() {
  return NextResponse.json({ message: 'Method Not Allowed' }, { status: 405 });
}
export function POST() {
  return NextResponse.json({ message: 'Method Not Allowed' }, { status: 405 });
}
export function DELETE() {
  return NextResponse.json({ message: 'Method Not Allowed' }, { status: 405 });
}
