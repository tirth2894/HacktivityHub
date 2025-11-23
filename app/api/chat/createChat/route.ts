import { NextRequest, NextResponse } from "next/server";
import { ref, push, set } from "firebase/database";
import { getToken } from "next-auth/jwt";
import { realtimeDB } from "@/lib/firebaseConfig";
import { firestore as db } from '@/lib/firebaseAdmin';
import { v2 as cloudinary } from 'cloudinary';
import { send } from "process";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});


async function uploadBufferToCloudinary(buffer: Buffer, filename: string): Promise<string> {
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        { folder: 'hacktivityhub_reports', public_id: filename },
        (error, result) => {
          if (error) reject(error);
          else resolve(result?.secure_url || '');
        }
      )
      .end(buffer);
  });
}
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
    const body = await req.formData();
    const reportId = body.get("reportId") as string;
    const type = body.get("type") as string;
    const message = body.get("message") as string;
    const evidence = body.get("evidence") as File | null;

    if (!reportId || !type || !(message || evidence)) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const fileItem = evidence // get a single file
    let evidenceUrl = '';

    if (evidence) {
      const buffer = Buffer.from(await evidence.arrayBuffer());
      evidenceUrl = await uploadBufferToCloudinary(buffer, evidence.name);
    }

    console.log('Uploaded file URL:', evidenceUrl);



    // 4️⃣ Store under /comments/{reportId}/{commentId}
    const reportRef = ref(realtimeDB, `comments/${reportId}`);
    const newCommentRef = push(reportRef);
    const commentId = newCommentRef.key;

    const commentData = {
      senderId,
      senderName,
      type,
      message,
      evidence: evidenceUrl || "",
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
