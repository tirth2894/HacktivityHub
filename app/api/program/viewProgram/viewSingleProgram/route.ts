import { NextApiRequest, NextApiResponse } from 'next';
import { firestore as db } from '../../../../../lib/firebaseAdmin';
import { getToken } from 'next-auth/jwt';
import { Program } from '../../../../../models/program';

export default async function viewProgram(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  // 1. Authorize the request with NextAuth.js
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  if (!token) {
    return res.status(401).json({ message: 'Not authenticated' });
  }

  const { programId } = req.query;

  if (typeof programId !== 'string' || !programId) {
    return res.status(400).json({ message: 'Missing programId' });
  }

  try {
    // 2. Fetch the program document
    const programDocRef = db.collection('programs').doc(programId);
    const programDocSnap = await programDocRef.get();

    if (!programDocSnap.exists) {
      return res.status(404).json({ message: 'Program not found' });
    }

    const programData = programDocSnap.data() as Program;

    // 3. Return the program data
    return res.status(200).json(programData);

  } catch (error) {
    console.error('Error fetching program:', error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
}