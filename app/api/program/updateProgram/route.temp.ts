import { NextApiRequest, NextApiResponse } from 'next';
import { firestore as db } from '../../../../lib/firebaseAdmin';
import { getToken } from 'next-auth/jwt';
import { User } from '../../../../models/user';
import { Timestamp } from 'firebase-admin/firestore';
import { Program } from '../../../../models/program';

export default async function updateProgram(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'PATCH') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  // 1. Authorize the request with NextAuth.js
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  if (!token) {
    return res.status(401).json({ message: 'Not authenticated' });
  }

  const { programId } = req.query;
  const { title, description, scope, rules, minRewardPoint, maxRewardPoint, visibility, status, focusAreas, avgResponseTime, website } = req.body;

  if (typeof programId !== 'string' || !programId) {
    return res.status(400).json({ message: 'Missing programId' });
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
      return res.status(403).json({ message: 'Unauthorized: Only companies can update programs' });
    }

    if (['inactive', 'banned', 'deleted'].includes(userData.accountStatus)) {
      return res.status(403).json({ message: 'User account is not active' });
    }

    // 3. Get the program document to verify ownership via companyId
    const programDocRef = db.collection('programs').doc(programId);
    const programDocSnap = await programDocRef.get();

    if (!programDocSnap.exists) {
      return res.status(404).json({ message: 'Program not found' });
    }

    const programData = programDocSnap.data() as Program;

    // 4. Verify that the company associated with the program belongs to the authenticated user
    const companyDocRef = db.collection('companies').doc(programData.companyId);
    const companyDocSnap = await companyDocRef.get();

    if (!companyDocSnap.exists) {
        return res.status(404).json({ message: 'Associated company profile not found' });
    }

    const companyData = companyDocSnap.data();

    if (!companyData || companyData.userId !== token.id) {
        return res.status(403).json({ message: 'Unauthorized: You do not have access to this program' });
    }

    // 5. Build the update object with only the fields provided
  const updateData: Partial<Program> & { updatedAt: FirebaseFirestore.Timestamp } = {
  updatedAt: Timestamp.now(),
};


    if (title != null) updateData.title = title;
    if (description != null) updateData.description = description;
    if (scope != null) updateData.scope = scope;
    if (rules != null) updateData.rules = rules;
    if (minRewardPoint != null) updateData.minRewardPoint = minRewardPoint;
    if (maxRewardPoint != null) updateData.maxRewardPoint = maxRewardPoint;
    if (visibility != null) updateData.visibility = visibility;
    if (status != null) updateData.status = status;
    if (focusAreas != null) updateData.focusAreas = focusAreas;
    if (avgResponseTime != null) updateData.avgResponseTime = avgResponseTime;
    if (website != null) updateData.website = website;

    // Update the program document
    await programDocRef.update(updateData);

    return res.status(200).json({ message: 'Program updated successfully', updateData });

  } catch (error) {
    console.error('Error updating program:', error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
}