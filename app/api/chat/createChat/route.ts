import { NextRequest, NextResponse } from "next/server";
import { ref, push, set } from "firebase/database";
import { getToken } from "next-auth/jwt";
import { realtimeDB } from "@/lib/firebaseConfig";
import { firestore as db } from '@/lib/firebaseAdmin';

export async function POST(req: NextRequest) {
  try {
    // 1️⃣ Verify user token
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token) {
      return NextResponse.json({ message: "Not authenticated" }, { status: 401 });
    }

    const senderId = token.sub; // usually user ID is stored in `sub`
    if (!senderId) {
      return NextResponse.json({ error: "Invalid user token" }, { status: 400 });
    }

    // 2️⃣ Fetch senderName from Firestore
    const userDocRef = db.collection('Users').doc(senderId);
    const userDocSnap = await userDocRef.get();

    if (!userDocSnap.exists) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const userData = userDocSnap.data();
    const senderName = userData?.username || "Unknown User";

    // 3️⃣ Parse request body
    const body = await req.json();
    const { reportId, type, message, evidence } = body;

    if (!reportId || !type || !(message || evidence)) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // 4️⃣ Store under /comments/{reportId}/{commentId}
    const reportRef = ref(realtimeDB, `comments/${reportId}`);
    const newCommentRef = push(reportRef);
    const commentId = newCommentRef.key;

    const commentData = {
      senderId,
      senderName,
      type,
      message,
      evidence: evidence || "",
      createdAt: Date.now(),
    };

    await set(newCommentRef, commentData);

    // 5️⃣ Return success
    return NextResponse.json(
      {
        success: true,
        message: "Comment added successfully",
        commentId,
        data: commentData,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("🔥 Error creating chat:", error);
    return NextResponse.json(
      { error: "Failed to create comment" },
      { status: 500 }
    );
  }
}
