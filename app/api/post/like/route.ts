import { NextRequest, NextResponse } from "next/server";
import { firestore as db } from "@/lib/firebaseAdmin";
import { getToken } from "next-auth/jwt";
import { FieldValue } from "firebase-admin/firestore";

export async function POST(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });

  if (!token) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const userId = token.id;

  try {
    const { postId } = await req.json();

    const postRef = db.collection("posts").doc(postId);
    const postDoc = await postRef.get();

    if (!postDoc.exists) {
      return NextResponse.json({ message: "Post not found" }, { status: 404 });
    }

    const data = postDoc.data();
    const likedBy = data?.likedBy || [];

    let update;

    if (likedBy.includes(userId)) {
      // 🔴 Unlike
      update = {
        likedBy: FieldValue.arrayRemove(userId),
      };
    } else {
      // 🟢 Like
      update = {
        likedBy: FieldValue.arrayUnion(userId),
      };
    }

    await postRef.update(update);

    return NextResponse.json({ message: "Updated" }, { status: 200 });

  } catch (err) {
    console.error("Like error:", err);
    return NextResponse.json({ message: "Error" }, { status: 500 });
  }
}