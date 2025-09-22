import { NextApiRequest, NextApiResponse } from 'next';
import { firestore as db } from '../../../../lib/firebaseAdmin';
import { getToken } from 'next-auth/jwt';
import { User } from '../../../../models/user';
import { Report } from '../../../../models/report';
import { FieldValue, Timestamp } from 'firebase-admin/firestore';

export default async function createReport(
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

  const {
    programId,
    title,
    description,
    stepsToReproduce,
    evidence,
    isPublic,
    bugType,
    affectedEndpoints,
    severity,
  } = req.body;

  // 2. Validate incoming data
  if (
    !programId ||
    !title ||
    !description ||
    !stepsToReproduce ||
    !evidence ||
    isPublic === undefined ||
    !bugType ||
    !affectedEndpoints
  ) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  try {
    const userId = token.uid as string;

    // 3. Fetch the user's data to get their role and account status
    const userDocRef = db.collection('Users').doc(userId);
    const userDocSnap = await userDocRef.get();

    if (!userDocSnap.exists) {
      return res.status(404).json({ message: 'User not found' });
    }

    const userData = userDocSnap.data() as User;

    // Check account status and role
    if (
      userData.accountStatus === 'inactive' ||
      userData.accountStatus === 'banned' ||
      userData.accountStatus === 'deleted'
    ) {
      return res.status(403).json({ message: 'User account is not accessible' });
    }

    // Only hackers should be able to create reports
    if (userData.role !== 'hacker') {
      return res.status(403).json({ message: 'Access denied. Only hackers can create reports.' });
    }

    // 4. Create the report document
    const newReport: Partial<Report> = {
      programId,
      hackerIds: [userId], // Associate the report with the submitting hacker
      title,
      description,
      stepsToReproduce,
      evidence,
      status: 'pending', // Set default status for new reports
      rewardPoints: 0,
      reputationChange: 0,
      severity: severity || 'unassigned', // Set default severity
      handledBy: [],
      isPublic: false,
      bugType,
      affectedEndpoints,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    };

    const docRef = await db.collection('reports').add(newReport);

    return res.status(201).json({ 
      message: 'Report created successfully',
      reportId: docRef.id,
    });
  } catch (error) {
    console.error('Error creating report:', error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
}
