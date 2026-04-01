import { NextRequest, NextResponse } from 'next/server';
import { firestore as db } from '../../../../lib/firebaseAdmin';
import { getToken } from 'next-auth/jwt';
import { Timestamp } from 'firebase-admin/firestore';
import { v2 as cloudinary } from 'cloudinary';
import { Post } from '../../../../models/post';
import { User } from '../../../../models/user';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Post type permissions per role
const ROLE_ALLOWED_TYPES: Record<string, string[]> = {
  hacker: ['achievement', 'discussion'],
  company: ['announcement', 'general'],
  evaluator: ['achievement','discussion','general'],
  teamMember: ['discussion'],
  admin: ['announcement', 'achievement', 'discussion','general'],
};

async function uploadBufferToCloudinary(buffer: Buffer, filename: string): Promise<string> {
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        { folder: 'hacktivityhub_posts', public_id: filename },
        (error, result) => {
          if (error) reject(error);
          else resolve(result?.secure_url || '');
        }
      )
      .end(buffer);
  });
}

export async function POST(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  if (!token) {
    return NextResponse.json({ message: 'Not authenticated' }, { status: 401 });
  }
  const userId = token.id as string;

  try {
    const formData = await req.formData();

    const postJson = formData.get('post') as string | null;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let postData: any = {};
    if (postJson) {
      postData = JSON.parse(postJson);
    } else {
      postData = {
        title: formData.get('title'),
        description: formData.get('description'),
        type: formData.get('type'),
        tags: formData.get('tags'),
        referenceId: formData.get('referenceId'),
        referenceType: formData.get('referenceType'),
        
      };
    }

    const { title, description, type, referenceId, referenceType } = postData;
    let { tags } = postData;

    if (!title || !description || !type || !referenceType) {
      return NextResponse.json({ message: 'Missing required fields' }, { status: 400 });
    }
    if ((type === "announcement" || type === "achievement") && !referenceId) {
  return NextResponse.json({ message: 'Program reference required' }, { status: 400 });
}

    // Fetch user from Firestore
    const userDocSnap = await db.collection('Users').doc(userId).get();
    if (!userDocSnap.exists) {
      return NextResponse.json({ message: 'User not found' }, { status: 404 });
    }
    const userData = userDocSnap.data() as User;

    // Check account status
    if (
      userData.accountStatus === 'inactive' ||
      userData.accountStatus === 'banned' ||
      userData.accountStatus === 'deleted'
    ) {
      return NextResponse.json({ message: 'User account is not accessible' }, { status: 403 });
    }

    // Check role-based post type permission
    const userRole = userData.role;
    const allowedTypes = ROLE_ALLOWED_TYPES[userRole];
    if (!allowedTypes) {
      return NextResponse.json({ message: 'Your role is not permitted to post in the community' }, { status: 403 });
    }
    if (!allowedTypes.includes(type)) {
      return NextResponse.json(
        {
          message: `Your role (${userRole}) is not allowed to post type "${type}". Allowed types: ${allowedTypes.join(', ')}`,
        },
        { status: 403 }
      );
    }

    if (tags && typeof tags === 'string') {
      tags = tags.split(',').map((t: string) => t.trim()).filter((t: string) => t.length > 0);
    } else if (!tags) {
      tags = [];
    }

    // Handle images
    const imageUrls: string[] = [];
    const imageFormData = formData.getAll('images');
    if (imageFormData && imageFormData.length > 0) {
      for (const fileItem of imageFormData) {
        if (fileItem instanceof File) {
          const buffer = Buffer.from(await fileItem.arrayBuffer());
          const url = await uploadBufferToCloudinary(buffer, fileItem.name);
          imageUrls.push(url);
        }
      }
    }
    const newPost: Partial<Post> = {
      userId,
      userName: token.name || 'Anonymous',
      title,
      description,
      type,
      tags,
      images: imageUrls,
      likedBy: [],
      referenceId,
      referenceType,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    };

    const docRef = await db.collection('posts').add(newPost);
    await docRef.update({ postId: docRef.id });

    return NextResponse.json(
      {
        message: 'Post created successfully',
        postId: docRef.id,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating post:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
