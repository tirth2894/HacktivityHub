/* eslint-disable @typescript-eslint/no-explicit-any */


import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { firestore as db, auth as adminAuth } from "@/lib/firebaseAdmin";
import admin from "firebase-admin";
import { hash } from 'bcryptjs';

export async function POST(req: NextRequest) {
  try {
    // 1️⃣ Verify the JWT from NextAuth
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token || !token.sub) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = token.sub; // the ID of the company making this request

    // 2️⃣ Validate that this user is a valid company
    const companyDoc = await db.collection("company").doc(userId).get();
    if (!companyDoc.exists) {
      return NextResponse.json(
        { error: "Access denied: not a valid company account" },
        { status: 403 }
      );
    }

    // 3️⃣ Parse request body
    const { username, email, password } = await req.json();
    if (!username || !email || !password) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // 4️⃣ Check if email already exists (avoid duplicate Firebase Auth users)
    try {
      const existingUser = await adminAuth.getUserByEmail(email);
      if (existingUser) {
        return NextResponse.json(
          { error: "User with this email already exists" },
          { status: 409 }
        );
      }
    } catch (err: any) {
      // If user doesn't exist, Firebase throws error — that’s okay
      if (err.code !== "auth/user-not-found") {
        throw err;
      }
    }

    const hashedPassword = await hash(password, 10);
    
    // 5️⃣ Create evaluator in Firebase Auth
    const userRecord = await adminAuth.createUser({
      email,
      password: hashedPassword,
      displayName: username, // display name in Auth
    });

    // 6️⃣ Store evaluator in Firestore (Users collection)
    const evaluatorData = {
      userId: userRecord.uid,
      username, // your field name
      password: hashedPassword,
      email,
      role: "evaluator",
      accountStatus: "active",
      profilePic: "",
      // companyId: userId, // link evaluator to company
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await db.collection("Users").doc(userRecord.uid).set(evaluatorData);

    // 7️⃣ Add evaluator reference to company’s teamMembers array
    await db
      .collection("company")
      .doc(userId)
      .update({
        teamMembers: admin.firestore.FieldValue.arrayUnion(userRecord.uid),
      });

    // 8️⃣ Return success response
    return NextResponse.json(
      { success: true, evaluator: evaluatorData },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Error adding evaluator:", error);
    return NextResponse.json(
      { error: error.message || "Failed to add evaluator" },
      { status: 500 }
    );
  }
}
