// pages/api/create-user.ts
// This code uses the Firebase Admin SDK to create a user and their associated data.

import { NextApiRequest, NextApiResponse } from 'next';
import { Timestamp } from 'firebase-admin/firestore';

import { auth, firestore as db } from '../../../../lib/firebaseAdmin'; 
import { User} from '../../../../models/user';
import { Hacker } from '../../../../models/hacker';
import { Company } from '../../../../models/company';

interface CreateUserRequestBody {
  email: string;
  username: string;
  role: 'hacker' | 'company';
  profilePic?: string;
//   companyName?: string;
  password: string;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  const { email, password, username, role, ...additionalData }: CreateUserRequestBody = req.body;

  // Basic input validation
  if (!email || !username || !role || !password) {
    return res.status(400).json({ message: 'Missing required fields' });
  }
  
  if (role !== 'hacker' && role !== 'company') {
      return res.status(400).json({ message: 'Invalid role provided' });
  }

  try {
    let userRecord;

  
      userRecord = await auth.createUser({
        email,
        password,
        displayName: username,
      });

    const userId = userRecord.uid;

    const userData: User = {
      userId,
      role,
      email,
      password,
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
        companyName: '', //-------------------------
        teamMembers: [],
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      };
      await db.collection('Companies').doc(userId).set(companyData);
    }

    return res.status(201).json({ message: 'User created successfully', userId });

  } catch (error: unknown) {
    console.error('Create user error:', error);
    
    if (error && typeof error === 'object' && 'code' in error) {
      if (error.code === 'auth/email-already-in-use') {
        return res.status(409).json({ message: 'The provided email is already in use.' });
      }
    }
    
    return res.status(500).json({ message: 'Failed to create user' });
  }
}
