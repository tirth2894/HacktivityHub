/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { NextRequest, NextResponse } from "next/server";
import { firestore as db } from "../../../../lib/firebaseAdmin";

export async function GET(req: NextRequest) {
  try {
    // ✅ 1. Fetch ALL comments
    const snapshot = await db.collection("postComments").get();

    const commentsRaw = snapshot.docs.map(doc => ({
      id: doc.id,
      ...(doc.data() as any),
    }));

    // ✅ 2. Get unique userIds
    const userIds = [...new Set(commentsRaw.map(c => c.userId))];

    // ✅ 3. Fetch all users in parallel
    const usersSnap = await Promise.all(
      userIds.map(uid => db.collection("Users").doc(uid).get())
    );

    // ✅ 4. Create user map
    const userMap: Record<string, string> = {};
    usersSnap.forEach(doc => {
      if (doc.exists) {
        userMap[doc.id] = doc.data()?.username || "User";
      }
    });

    // ✅ 5. Attach usernames
    const comments = commentsRaw.map(c => ({
      ...c,
      userName: userMap[c.userId] || "User",
    }));

    return NextResponse.json({
      success: true,
      comments,
    });

  } catch (error) {
    console.error("Error fetching comments:", error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch comments" },
      { status: 500 }
    );
  }
}