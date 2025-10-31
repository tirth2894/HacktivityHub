import { NextRequest, NextResponse } from "next/server";
import { firestore as db } from "@/lib/firebaseAdmin";
import { getToken } from "next-auth/jwt";

export async function GET(req: NextRequest) {
  try {
    // 1️⃣ Verify admin
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token || token.role !== "admin") {
      return NextResponse.json(
        { error: "Unauthorized access" },
        { status: 403 }
      );
    }

    // 2️⃣ Fetch all reports from Firestore
    const snapshot = await db.collection("reports").get();

    // 3️⃣ Map reports data
    const reports = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    // 4️⃣ Return response
    return NextResponse.json({ reports }, { status: 200 });
  } catch (error) {
    console.error("Error fetching reports:", error);
    return NextResponse.json(
      { error: "Failed to fetch reports" },
      { status: 500 }
    );
  }
}
