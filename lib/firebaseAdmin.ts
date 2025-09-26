// lib/firebaseAdmin.ts
import * as admin from 'firebase-admin';

// Get credentials from environment variables
// Using the FIREBASE_PROJECT_ID you've correctly added to your .env file
const projectId = process.env.FIREBASE_PROJECT_ID; 
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
// Process the private key in one clean step, replacing newlines and trimming whitespace
const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n').trim();

// Check for required credentials
if (!projectId || !clientEmail || !privateKey) {
  throw new Error("Missing Firebase admin credentials. Please check your .env.local file.");
}

// Initialize Firebase Admin SDK if it hasn't been initialized already
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId,
      clientEmail,
      privateKey, // Use the cleaned privateKey directly
    }),
  });
}

const auth = admin.auth();
const firestore = admin.firestore();

export { auth, firestore };
