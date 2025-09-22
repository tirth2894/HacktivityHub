import { NextApiRequest, NextApiResponse } from 'next';
import { firestore as db } from '../../../../lib/firebaseAdmin';
import { getToken } from 'next-auth/jwt';
import { User } from '../../../../models/user';
import { Timestamp } from 'firebase-admin/firestore';
import { Program } from '../../../../models/program';

export default async function createProgram(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  // 1. Authorize the request with NextAuth.js
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  if (!token) {
    return res.status(401).json({ message: 'Not authenticated' });
  }

  const { companyId, title, description, scope, rules, minRewardPoint, maxRewardPoint, visibility, status, focusAreas, avgResponseTime, website } = req.body;

  // Basic validation for required fields
  if (!companyId || !title || !description || !scope || !rules || minRewardPoint == null || maxRewardPoint == null || !visibility || !status || !focusAreas || avgResponseTime == null || !website) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  try {
    // 2. Authorize User Role and check account status
    const userDocRef = db.collection('Users').doc(token.id as string);
    const userDocSnap = await userDocRef.get();

    if (!userDocSnap.exists) {
      return res.status(404).json({ message: 'User data not found' });
    }

    const userData = userDocSnap.data() as User;

    if (userData.role !== 'company') {
      return res.status(403).json({ message: 'Unauthorized: Only companies can create programs' });
    }

    if (['inactive', 'banned', 'deleted'].includes(userData.accountStatus)) {
      return res.status(403).json({ message: 'User account is not active' });
    }

    // Check if the provided companyId belongs to the authenticated user
    const companyDocRef = db.collection('companies').doc(companyId);
    const companyDocSnap = await companyDocRef.get();

    if (!companyDocSnap.exists) {
      return res.status(404).json({ message: 'Company not found' });
    }

    const companyData = companyDocSnap.data();

    if (!companyData || companyData.userId !== token.id) {
      return res.status(403).json({ message: 'Unauthorized: You do not have access to this company profile' });
    }


    const newProgram: Program = {
      programId: db.collection('programs').doc().id, // Generate a new ID for the program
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
      avgResponseTime: avgResponseTime,
      website: website,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    };

    // Add the new program to the 'programs' collection
    await db.collection('programs').doc(newProgram.programId).set(newProgram);

    return res.status(201).json({ message: 'Program created successfully', program: newProgram });
  } catch (error) {
    console.error('Error creating program:', error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
}