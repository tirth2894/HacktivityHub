import { NextApiRequest, NextApiResponse } from 'next';
import { firestore as db } from '../../../../lib/firebaseAdmin';
import { getToken } from 'next-auth/jwt';
import { User } from '../../../../models/user';
import { Timestamp } from 'firebase-admin/firestore';
import { Company } from '../../../../models/company'; // Import the Company model

export default async function updateCompanyProfile(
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

  // Get the company ID from the query and data from the body
  const { companyId } = req.query;
  const { companyName } = req.body;

  if (typeof companyId !== 'string' || !companyId) {
    return res.status(400).json({ message: 'Missing companyId' });
  }

  try {
    // Get the company document to check ownership and existence
    const companyDocRef = db.collection('companies').doc(companyId);
    const companyDocSnap = await companyDocRef.get();

    if (!companyDocSnap.exists) {
      return res.status(404).json({ message: 'Company profile not found' });
    }

    const companyProfile = companyDocSnap.data() as Company;

    // 2. Authorize: Ensure the user from the token owns this company profile
    if (companyProfile.userId !== token.id) {
      return res.status(403).json({ message: 'Unauthorized access' });
    }

    // 3. Check Account Status: Fetch the user data to validate their account status
    const userDocRef = db.collection('Users').doc(token.id as string);
    const userDocSnap = await userDocRef.get();

    if (!userDocSnap.exists) {
        return res.status(404).json({ message: 'User data not found' });
    }

    const userData = userDocSnap.data() as User;
    if (['inactive', 'banned', 'deleted'].includes(userData.accountStatus)) {
      return res.status(403).json({ message: 'User account is not active' });
    }

    // Prepare the update data, only including fields that were passed in the request
    const updateData: any = {
      updatedAt: Timestamp.now(),
    };

    if (companyName != null) {
      updateData.companyName = companyName;
    }

    // Update the document using the .update() method from firebase-admin
    await companyDocRef.update(updateData);

    return res.status(200).json({ message: 'Company profile updated successfully', updateData });

  } catch (error) {
    console.error('Error updating company profile:', error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
}
