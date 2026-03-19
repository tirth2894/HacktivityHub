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
    const { title, description, scope, rules, critical, high, medium, low, visibility, status, focusAreas, website, invitedHackers = [] } = body;

    // Basic validation for required fields
    if (
      !title ||
      !description ||
      !scope ||
      !rules ||
      !critical ||
      !high ||
      !medium ||
      !low ||
      !visibility ||
      !status ||
      !focusAreas ||
      !website
    ) {
      return NextResponse.json({ message: 'Missing required fields' }, { status: 400 });
    }

    // Helper function to parse the string and determine min/max
    function parseRewardRange(rangeString: string): { min: number, max: number } {
      // Split the string at the hyphen, e.g., "5000-10000" -> ["5000", "10000"]
      const parts = rangeString.split('-');

      if (parts.length !== 2) {
        // Handle invalid format, e.g., throw an error or return a default/zero range
        console.error(`Invalid reward range format: ${rangeString}`);
        return { min: 0, max: 0 };
      }

      // Convert string parts to numbers
      const num1 = parseInt(parts[0].trim(), 10);
      const num2 = parseInt(parts[1].trim(), 10);

      // Determine min and max
      const minReward = Math.min(num1, num2);
      const maxReward = Math.max(num1, num2);

      return { min: minReward, max: maxReward };
    }
    // Assuming your input strings are named criticalRange, highRange, etc.
    const rewardSummary = {
      critical: parseRewardRange(critical),
      high: parseRewardRange(high),
      medium: parseRewardRange(medium),
      low: parseRewardRange(low),
    };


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
      rewardSummary: rewardSummary,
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
    if (visibility.toLowerCase() === "private") {
      await db.collection("privateProgram").doc(newProgram.programId).set({
        programId: newProgram.programId,
        hackerIds: invitedHackers,
        createdAt: Timestamp.now(),
      });
    }
    return NextResponse.json({ program: newProgram }, { status: 201 });
  } catch (error) {
    console.error('Error creating program:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
