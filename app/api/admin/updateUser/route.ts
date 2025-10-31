import { NextRequest, NextResponse } from "next/server";
import { firestore as db } from "@/lib/firebaseAdmin";
import { getToken } from "next-auth/jwt";

export async function POST(req: NextRequest) {
  try {
    // 1️⃣ Authenticate the admin
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (token.role !== "admin") {
      return NextResponse.json({ error: "Access denied: Admins only" }, { status: 403 });
    }

    // 2️⃣ Parse request body
    const { userId, status } = await req.json();
    if (!userId || !status) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    // 3️⃣ Find the user document in Firestore
    const userRef = db.collection("Users").doc(userId);
    const userSnap = await userRef.get();

    if (!userSnap.exists) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // 4️⃣ Update user accountStatus field
    await userRef.update({ accountStatus: status });

    console.log(`✅ User ${userId} updated to ${status}`);

    return NextResponse.json({
      message: "User status updated successfully",
      userId,
      newStatus: status,
    });
  } catch (error) {
    console.error("Error updating user status:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
