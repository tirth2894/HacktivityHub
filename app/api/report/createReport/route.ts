/* eslint-disable @typescript-eslint/no-explicit-any */


import { NextRequest, NextResponse } from 'next/server';
import { firestore as db } from '../../../../lib/firebaseAdmin';
import { getToken } from 'next-auth/jwt';
import { User } from '../../../../models/user';
import { Report } from '../../../../models/report';
import { Timestamp } from 'firebase-admin/firestore';
import { v2 as cloudinary } from 'cloudinary';
import { sendEmail } from "@/lib/email";

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Helper to upload buffer to Cloudinary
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
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  if (!token) {
    return NextResponse.json({ message: 'Not authenticated' }, { status: 401 });
  }
  const userId = token.id as string;

  try {
    const formData = await req.formData();

    // Get JSON string and parse it
    const reportJson = formData.get('report') as string | null;

    if (!reportJson) {
      return NextResponse.json({ message: 'Missing report data' }, { status: 400 });
    }

    const reportData = JSON.parse(reportJson);

    // Extract individual fields from parsed JSON
    const {
      programId,
      title,
      severity,
      bugType,
      description,
      stepsToReproduce,
      affectedEndpoints,
      isPublic,
      collaborators
    } = reportData;
    console.log(collaborators)
    if (
      !programId ||
      !title ||
      !description ||
      !stepsToReproduce ||
      isPublic === undefined ||
      !bugType ||
      !affectedEndpoints
    ) {
      return NextResponse.json({ message: 'Missing required fields' }, { status: 400 });
    }



    // Normalize affectedEndpoints (string or array)
    let affectedEndpointsArray: string[] = [];
    if (typeof affectedEndpoints === 'string') {
      affectedEndpointsArray = affectedEndpoints
        .split(',')
        .map((e: string) => e.trim())
        .filter((e: string) => e.length > 0);
    } else if (Array.isArray(affectedEndpoints)) {
      affectedEndpointsArray = affectedEndpoints;
    }

    // Get user info
    const userDocRef = db.collection('Users').doc(userId);
    const userDocSnap = await userDocRef.get();

    if (!userDocSnap.exists) {
      return NextResponse.json({ message: 'User not found' }, { status: 404 });
    }

    const userData = userDocSnap.data() as User;

    if (
      userData.accountStatus === 'inactive' ||
      userData.accountStatus === 'banned' ||
      userData.accountStatus === 'deleted'
    ) {
      return NextResponse.json({ message: 'User account is not accessible' }, { status: 403 });
    }

    if (userData.role !== 'hacker') {
      return NextResponse.json({ message: 'Access denied. Only hackers can create reports.' }, { status: 403 });
    }
    // Validate and convert collaborators (usernames -> userIds)
    let collaboratorIds: string[] = [];

    if (Array.isArray(collaborators) && collaborators.length > 0) {
      for (const username of collaborators) {

        // Query Firestore by username
        const snapshot = await db
          .collection("Users")
          .where("username", "==", username)
          .limit(1)
          .get();

        if (snapshot.empty) {
          return NextResponse.json(
            { message: `Collaborator username '${username}' does not exist` },
            { status: 400 }
          );
        }

        const collaboratorDoc = snapshot.docs[0];
        const collaboratorData = collaboratorDoc.data() as User;

        // Optional: prevent adding banned/deleted users
        if (
          collaboratorData.accountStatus === "inactive" ||
          collaboratorData.accountStatus === "banned" ||
          collaboratorData.accountStatus === "deleted"
        ) {
          return NextResponse.json(
            { message: `User '${username}' cannot be added as collaborator. Account is inactive, banned, or deleted.` },
            { status: 400 }
          );
        }
        // Ensure collaborator is a hacker
        if (collaboratorData.role !== "hacker") {
          return NextResponse.json(
            { message: `User '${username}'  cannot be added as collaborator.` },
            { status: 400 }
          );
        }

        // Prevent adding yourself
        if (collaboratorDoc.id === userId) {
          return NextResponse.json(
            { message: "You cannot add yourself as collaborator" },
            { status: 400 }
          );
        }

        collaboratorIds.push(collaboratorDoc.id);
      }

      // Remove duplicates
      collaboratorIds = [...new Set(collaboratorIds)];

    }
    // Ensure creator is always first
    const hackerIds = [userId, ...collaboratorIds];

    // Handle evidence files (could be multiple)
    const evidenceUrls: string[] = [];
    const evidenceFormData = formData.getAll('evidence');
    console.log(evidenceFormData);
    for (const fileItem of evidenceFormData) {
      if (fileItem instanceof File) {
        const buffer = Buffer.from(await fileItem.arrayBuffer());
        const url = await uploadBufferToCloudinary(buffer, fileItem.name);
        evidenceUrls.push(url);
      }
    }

    // 🔥 STEP 1: Fetch reports of SAME program
const reportsSnapshot = await db
  .collection('reports')
  .where('programId', '==', programId)
  .get();

// 🔥 STEP 2: Filter by affectedEndpoints
const filteredReports = reportsSnapshot.docs
  .map(doc => ({
    reportid: doc.id,
    title: doc.data().title,
    description: doc.data().description,
    stepsToReproduce: doc.data().stepsToReproduce,
    bugType: doc.data().bugType,
    affectedEndpoints: doc.data().affectedEndpoints || []
  }))
  .filter(report =>
    report.affectedEndpoints.some((ep: string) =>
      affectedEndpointsArray.includes(ep)
    )
  );

  let similarReports: string[] | null = null;

if (filteredReports.length > 0) {
  const aiRes = await fetch("http://127.0.0.1:8000/check-duplicate", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      current: {
        title,
        description,
        stepsToReproduce,
        bugType
      },
      reports: filteredReports
    })
  });

  const aiData = await aiRes.json();

  if (aiData.matches && aiData.matches.length > 0) {
    similarReports = aiData.matches
      .filter((r: any) => r.score > 0.75)
      .slice(0, 3)
      .map((r: any) => r.report_id);

    if (similarReports?.length === 0) {
      similarReports = null;
    }
  }
}
console.log("similar reports:", similarReports);
    // Create report document
    const newReport: Partial<Report> = {
      programId,
      hackerIds,
      title,
      description,
      stepsToReproduce,
      evidence: evidenceUrls,
      status: 'Open',
      rewardPoints: 0,
      reputationChange: 0,
      severity: severity || 'unassigned',
      handledBy: [],
      isPublic,
      bugType,
      affectedEndpoints: affectedEndpointsArray,
      similarReports,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    };

    const docRef = await db.collection('reports').add(newReport);

    await sendEmail({
      to: userData.email,
      subject: `New Report Submitted – ${title}`,
      html: `<h2>Report Submitted Successfully</h2><p>Thank you! Your report <strong>${title}</strong> was received.</p>`,
    });

    return NextResponse.json(
      {
        message: 'Report created successfully',
        reportId: docRef.id,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating report:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
