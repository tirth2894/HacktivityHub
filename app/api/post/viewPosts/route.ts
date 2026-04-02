import { NextRequest, NextResponse } from 'next/server';
import { firestore as db } from '../../../../lib/firebaseAdmin';
import { getToken } from 'next-auth/jwt';

export async function GET(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  if (!token) {
    return NextResponse.json({ message: 'Not authenticated' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type'); // optional filter: announcement | achievement | discussion
    const limit = parseInt(searchParams.get('limit') || '20');
    const cursor = searchParams.get('cursor'); // last post document ID for pagination

    let query = db.collection('posts').orderBy('createdAt', 'desc').limit(limit);

    if (type) {
      query = query.where('type', '==', type) as typeof query;
    }

    if (cursor) {
      const cursorDoc = await db.collection('posts').doc(cursor).get();
      if (cursorDoc.exists) {
        query = query.startAfter(cursorDoc) as typeof query;
      }
    }

   const snapshot = await query.get();

// 🔹 collect all userIds from posts
const userIds = snapshot.docs.map(doc => doc.data().userId);

// 🔹 fetch all users in parallel
const userDocs = await Promise.all(
  userIds.map(id => db.collection('Users').doc(id).get())
);

// 🔹 create map: userId -> role
const userRoleMap: Record<string, string | null> = {};

userDocs.forEach((doc, index) => {
  const userId = userIds[index];
  userRoleMap[userId] = doc.exists ? doc.data()?.role || null : null;
});

// 🔹 attach role to each post
const posts = snapshot.docs.map((doc) => {
  const data = doc.data();
  return {
    id: doc.id,
    ...data,
    role: userRoleMap[data.userId] || null,
  };
});

    const nextCursor =
      snapshot.docs.length === limit
        ? snapshot.docs[snapshot.docs.length - 1].id
        : null;

    return NextResponse.json({ posts, nextCursor }, { status: 200 });
  } catch (error) {
    console.error('Error fetching posts:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
