/* eslint-disable @typescript-eslint/no-explicit-any */


import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { firestore as db } from "@/lib/firebaseAdmin";
import { FieldValue } from "firebase-admin/firestore";

export async function PUT(req: NextRequest) {
  try {
    // 1️⃣ Authenticate company
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.log("Token:", token);
    const companyId = token.id || token.sub;
    if (!companyId) {
      return NextResponse.json({ error: "Invalid token" }, { status: 400 });
    }

    // 2️⃣ Parse request body
    const body = await req.json();
    const {
      programId,
      title,
      description,
      scope,
      rules,
      focusAreas,
      website,
      critical,
      high,
      medium,
      low,
      visibility,
      status,
      avgResponseTime,
      hackerIds
    } = body;

    if (!programId) {
      return NextResponse.json({ error: "Program ID is required" }, { status: 400 });
    }

    function parseRewardRange(rangeString: string): { min: number, max: number } {
      // Split the string at the hyphen, e.g., "5000-10000" -> ["5000", "10000"]
      const parts = rangeString.split('-');

      if (parts.length !== 2) {
        // Handle invalid format, e.g., throw an error or return a default/zero range
        console.error(`Invalid reward range format: ${rangeString}`);
        return { min: 0, max: 0 };
      }

      // Convert string parts to numbers
      const num1 = parseInt(parts[0].trim(), 10);
      const num2 = parseInt(parts[1].trim(), 10);

      // Determine min and max
      const minReward = Math.min(num1, num2);
      const maxReward = Math.max(num1, num2);

      return { min: minReward, max: maxReward };
    }
    // Assuming your input strings are named criticalRange, highRange, etc.
    const rewardSummary = {
      critical: parseRewardRange(critical),
      high: parseRewardRange(high),
      medium: parseRewardRange(medium),
      low: parseRewardRange(low),
    };

    // 3️⃣ Check company validity
    const companyRef = db.collection("Users").doc(companyId);
    const companySnap = await companyRef.get();

    if (!companySnap.exists) {
      return NextResponse.json({ error: "Company not found" }, { status: 404 });
    }

    const companyData = companySnap.data();
    if (companyData?.role !== "company") {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    if (["inactive", "banned", "deleted"].includes(companyData.accountStatus)) {
      return NextResponse.json({ error: "Company account not active" }, { status: 403 });
    }

    // 4️⃣ Verify program ownership
    const programRef = db.collection("program").doc(programId);
    const programSnap = await programRef.get();

    if (!programSnap.exists) {
      return NextResponse.json({ error: "Program not found" }, { status: 404 });
    }

    const programData = programSnap.data();
    if (programData?.companyId !== companyId) {
      return NextResponse.json(
        { error: "Not authorized to update this program" },
        { status: 403 }
      );
    }

    // 5️⃣ Prepare updated fields — only include provided ones
    const updatedFields: Record<string, any> = {
      updatedAt: FieldValue.serverTimestamp(),
    };
    updatedFields.rewardSummary = rewardSummary;
    if (title) updatedFields.title = title;
    if (description) updatedFields.description = description;
    if (scope) updatedFields.scope = scope; // now string
    if (focusAreas) updatedFields.focusAreas = focusAreas; // now string
    if (rules) updatedFields.rules = rules;
    if (website) updatedFields.website = website;
    if (visibility) updatedFields.visibility = visibility;
    if (status) updatedFields.status = status;
    if (avgResponseTime) updatedFields.avgResponseTime = avgResponseTime;


    // 6️⃣ Update Firestore
    await programRef.update(updatedFields);
    // 7️⃣ Handle private program hackers
    if (visibility?.toLowerCase() === "private") {
      const privateProgramRef = db.collection("privateProgram").doc(programId);

      // overwrite hackerIds
      await privateProgramRef.set(
        {
          programId,
          hackerIds: hackerIds || [], // from frontend
          updatedAt: FieldValue.serverTimestamp(),
        },
        { merge: true } // keep doc, overwrite fields
      );
    } else {
      // If changed to PUBLIC → remove private access
      await db.collection("privateProgram").doc(programId).delete().catch(() => { });
    }
    return NextResponse.json(
      { message: "Program updated successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error updating program:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
