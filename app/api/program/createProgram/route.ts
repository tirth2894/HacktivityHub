import { NextRequest, NextResponse } from 'next/server';
import { firestore as db } from '../../../../lib/firebaseAdmin';
import { getToken } from 'next-auth/jwt';
import { User } from '../../../../models/user';
import { Timestamp } from 'firebase-admin/firestore';
import { Program } from '../../../../models/program';

export async function POST(req: NextRequest) {
  try {
    // 1. Authorize the request with NextAuth.js
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    console.log("Token:", token);
    if (!token || !token.id) {
      return NextResponse.json({ message: 'Not authenticated' }, { status: 401 });
    }
    const companyId = token.id;
    const body = await req.json();
    const { title, description, scope, rules, minRewardPoint, maxRewardPoint, visibility, status, focusAreas, website } = body;

    // Basic validation for required fields
    if (
      !title ||
      !description ||
      !scope ||
      !rules ||
      minRewardPoint == null ||
      maxRewardPoint == null ||
      !visibility ||
      !status ||
      !focusAreas ||
      !website
    ) {
      return NextResponse.json({ message: 'Missing required fields' }, { status: 400 });
    }

    // Convert scope and focusAreas strings into arrays separated by numbered points (e.g. "1. Web 2. Mobile")



    // 2. Authorize User Role and check account status
    const userDocRef = db.collection('Users').doc(token.id as string);
    const userDocSnap = await userDocRef.get();

    if (!userDocSnap.exists) {
      return NextResponse.json({ message: 'User data not found' }, { status: 404 });
    }

    const userData = userDocSnap.data() as User;

    if (userData.role !== 'company') {
      return NextResponse.json({ message: 'Unauthorized: Only companies can create programs' }, { status: 403 });
    }

    if (['inactive', 'banned', 'deleted'].includes(userData.accountStatus)) {
      return NextResponse.json({ message: 'User account is not active' }, { status: 403 });
    }

    // Check if the provided companyId belongs to the authenticated user
    const companyDocRef = db.collection('company').doc(companyId);
    const companyDocSnap = await companyDocRef.get();

    if (!companyDocSnap.exists) {
      return NextResponse.json({ message: 'Company not found' }, { status: 404 });
    }

    const companyData = companyDocSnap.data();

    if (!companyData || companyData.userId !== token.id) {
      return NextResponse.json({ message: 'Unauthorized: You do not have access to this company profile' }, { status: 403 });
    }

    const newProgram: Program = {
      programId: db.collection('program').doc().id, // Generate a new ID for the program
      companyId: companyId,
      title: title,
      description: description,
      scope: scope,
      rules: rules,
      minRewardPoint: minRewardPoint,
      maxRewardPoint: maxRewardPoint,
      visibility: visibility,
      status: status,
      focusAreas: focusAreas,
      avgResponseTime: "100%",
      website: website,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    };

    // Add the new program to the 'program' collection
    await db.collection('program').doc(newProgram.programId).set(newProgram);

    return NextResponse.json({ program: newProgram }, { status: 201 });
  } catch (error) {
    console.error('Error creating program:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
