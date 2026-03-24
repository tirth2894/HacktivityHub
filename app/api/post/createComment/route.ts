import { NextRequest, NextResponse } from 'next/server';
import { firestore as db } from '../../../../lib/firebaseAdmin';
import { getToken } from 'next-auth/jwt';
import { Timestamp } from 'firebase-admin/firestore';
import { PostComment } from '../../../../models/postComment';

export async function POST(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  if (!token) {
    return NextResponse.json({ message: 'Not authenticated' }, { status: 401 });
  }
  const userId = token.id as string;

  try {
    const body = await req.json();
    const { postId, text } = body;

    if (!postId || !text) {
      return NextResponse.json({ message: 'Missing required fields' }, { status: 400 });
    }

    // Verify post exists
    const postRef = db.collection('posts').doc(postId);
    const postSnap = await postRef.get();
    
    if (!postSnap.exists) {
      // It might be possible that posts don't have their document ID equal to postId
      // but based on how we did createPost, the document ID is the postId.
      return NextResponse.json({ message: 'Post not found' }, { status: 404 });
    }

    const newComment: Partial<PostComment> = {
      postId,
      userId,
      text,
      likedBy: [],
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    };

    const docRef = await db.collection('postComments').add(newComment);
    await docRef.update({ commentId: docRef.id });

    return NextResponse.json(
      {
        message: 'Comment created successfully',
        commentId: docRef.id,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating comment:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
