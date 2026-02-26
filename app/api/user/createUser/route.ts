// This code uses the Firebase Admin SDK to create a user and their associated data.

import { Timestamp } from 'firebase-admin/firestore';
import { NextResponse } from 'next/server';
import { auth, firestore as db } from '../../../../lib/firebaseAdmin';
import { User } from '../../../../models/user';
import { Hacker } from '../../../../models/hacker';
import { Company } from '../../../../models/company';
import { hash } from 'bcryptjs';


// This is the correct way to handle a POST request in the App Router.
export async function POST(request: Request) {
  try {
    // We get the request body by parsing the JSON.
    const { email, password, username, role, ...additionalData } = await request.json();
    console.log(email, password, username, role, additionalData);
    // Basic input validation
    if (!email || !username || !role || !password) {
      return NextResponse.json({ message: 'Missing required fields' }, { status: 400 });
    }
    
    const usernameSnapshot = await db
      .collection("Users")
      .where("username", "==", username)
      .limit(1)
      .get();
    console.log(usernameSnapshot)
    if (!usernameSnapshot.empty) {
      return NextResponse.json(
        { message: "Username already taken" },
        { status: 409 }
      );
    }
    const hashedPassword = await hash(password, 10);

    if (role !== 'hacker' && role !== 'company') {
      return NextResponse.json({ message: 'Invalid role provided' }, { status: 400 });
    }

    const userRecord = await auth.createUser({
      email,
      password: hashedPassword,
      displayName: username,
    });



    const userId = userRecord.uid;

    const userData: User = {
      userId,
      role,
      email,
      password: hashedPassword,
      username,
      accountStatus: 'active',
      profilePic: additionalData.profilePic || '',
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    };
    await db.collection('Users').doc(userId).set(userData);

    if (role === 'hacker') {
      const hackerData: Hacker = {
        userId,
        reputationPoints: 0,
        rewardPoints: 0,
        badges: [],
        rank: 0,
        updatedAt: Timestamp.now(),
      };
      await db.collection('Hackers').doc(userId).set(hackerData);
    }
    else if (role === 'company') {
      const companyData: Company = {
        userId,
        teamMembers: [],
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      };
      await db.collection('company').doc(userId).set(companyData);
    }

    return NextResponse.json({ message: 'User created successfully', userId }, { status: 201 });

  } catch (error: unknown) {
    console.error('Create user error:', error);

    if (error && typeof error === 'object' && 'code' in error) {
      if (error.code === 'auth/email-already-exists') {
        return NextResponse.json({ message: 'The provided email is already in use.' }, { status: 409 });
      }
    }

    return NextResponse.json({ message: 'Failed to create user' }, { status: 500 });
  }
}
