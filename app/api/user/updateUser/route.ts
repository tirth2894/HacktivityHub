
import { NextApiRequest, NextApiResponse } from 'next';
import { firestore as db, auth } from '../../../../lib/firebaseAdmin'; // Adjust the import path as needed
import { User } from '../../../../models/user'; // Import the User model
import { hash } from 'bcryptjs';
import { getToken } from 'next-auth/jwt'; // Use getToken from next-auth/jwt
import { Timestamp } from 'firebase-admin/firestore';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Check for PUT method
  if (req.method !== 'PUT') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  
  if (!token || !token.id || !token.role) {
    return res.status(401).json({ message: 'Not authenticated or token missing required data' });
  }
  
  const currentUserId = token.id;
  const currentUserRole = token.role;

  const { userId } = req.query;
  const { email, username, password, accountStatus, role } = req.body;

  if (!userId || typeof userId !== 'string') {
    return res.status(400).json({ message: 'User ID is required' });
  }

  try {
    const userDocRef = db.collection('Users').doc(userId);
    const userDoc = await userDocRef.get();

    if (!userDoc.exists) {
      return res.status(404).json({ message: 'User not found' });
    }

    const updateData: Partial<User> = {};


    if (currentUserId !== userId && currentUserRole !== 'admin') {
      return res.status(403).json({ message: 'Forbidden: You can only update your own profile.' });
    }

    // Prepare data for update
    if (email) {
      updateData.email = email;
    }
    if (username) {
      updateData.username = username;
    }
    if (accountStatus) {
      if (currentUserRole !== 'admin') {
        return res.status(403).json({ message: 'Forbidden: Only admins can change account status.' });
      }
      updateData.accountStatus = accountStatus;
    }
    if (role) {
      if (currentUserRole !== 'admin') {
        return res.status(403).json({ message: 'Forbidden: Only admins can change user roles.' });
      }
      updateData.role = role;
    }

    if (password) {
      // Update password in Firebase Auth
      await auth.updateUser(userId, {
        password: password
      });
      // Update the hashed password in Firestore as well
      const hashedPassword = await hash(password, 10);
      updateData.password = hashedPassword;
    }
    
    // Update the timestamp
    updateData.updatedAt = Timestamp.now();

    await userDocRef.update(updateData);

    return res.status(200).json({ message: 'User updated successfully' });

  } catch (error) {
    console.error('Error updating user data:', error);
    return res.status(500).json({ message: 'Failed to update user' });
  }
}
