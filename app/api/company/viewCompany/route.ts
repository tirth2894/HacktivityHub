import { NextApiRequest, NextApiResponse } from 'next';
import { firestore as db } from '../../../../lib/firebaseAdmin';
import { getToken } from 'next-auth/jwt';
import { User } from '../../../../models/user';
import { Company } from '../../../../models/company'; // Import the Company model
import { doc, getDoc } from 'firebase/firestore';

export default async function viewCompanyProfile(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  // Authorize the request
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  if (!token) {
    return res.status(401).json({ message: 'Not authenticated' });
  }

  const { companyId } = req.query;

  if (!companyId || typeof companyId !== 'string') {
    return res.status(400).json({ message: 'Company ID is required' });
  }

  try {
    // Fetch the company profile
    const companyDocRef = db.collection('companies').doc(companyId);
    const companyDocSnap = await companyDocRef.get();

    if (!companyDocSnap.exists) {
      return res.status(404).json({ message: 'Company profile not found' });
    }

    const companyData = companyDocSnap.data() as Company;

    // Fetch the associated user data to check account status
    const userDocRef = db.collection('Users').doc(companyData.userId);
    const userDocSnap = await userDocRef.get();

    if (!userDocSnap.exists) {
        return res.status(404).json({ message: 'Associated user data not found' });
    }

    const userData = userDocSnap.data() as User;

    // Check if the user's account is active.
    if (['inactive', 'banned', 'deleted'].includes(userData.accountStatus)) {
      return res.status(403).json({ message: 'User account is not accessible' });
    }

    // Combine company and safe user data for the final response
    const { password, ...safeUserData } = userData;
    const combinedProfile = {
      ...companyData,
      userProfile: safeUserData,
    };

    return res.status(200).json(combinedProfile);

  } catch (error) {
    console.error('Error fetching company data:', error);
    return res.status(500).json({ message: 'Failed to retrieve company data' });
  }
}