/* eslint-disable @typescript-eslint/no-explicit-any */


import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { firestore as db } from "@/lib/firebaseAdmin";

export async function GET(req: NextRequest) {
  try {
    // 1️⃣ Authenticate user
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 2️⃣ Ensure evaluator role
    if (token.role !== "evaluator") {
      return NextResponse.json({ error: "Unauthorized role" }, { status: 403 });
    }

    const evaluatorId = token.id;

    // 3️⃣ Fetch all reports handled by this evaluator
    const reportsSnap = await db
      .collection("reports")
      .where("handledBy", "array-contains", evaluatorId)
      .get();

    if (reportsSnap.empty) {
      return NextResponse.json({
        message: "No reports found for this evaluator.",
        reports: [],
      });
    }

    // 4️⃣ Prepare results
    const reports = [];
    for (const doc of reportsSnap.docs) {
      const report = doc.data();

      let programData: any = {};
      let companyName = "Unknown Company";
      let hackerNames: string[] = [];

      // 🔹 Fetch program + company
      if (report.programId) {
        const programSnap = await db.collection("program").doc(report.programId).get();
        if (programSnap.exists) {
          programData = programSnap.data();

          // Fetch company details from program
          const companyId = programData.companyId;
          if (companyId) {
            const companySnap = await db.collection("Users").doc(companyId).get();
            if (companySnap.exists) {
              const companyData = companySnap.data();
              companyName =
                companyData?.username || companyData?.name || "Unnamed Company";
            }
          }
        }
      }

      // 🔹 Fetch hacker names (from hackerIds array)
      if (Array.isArray(report.hackerIds) && report.hackerIds.length > 0) {
        const hackerFetches = report.hackerIds.map(async (hackerId: string) => {
          const hackerSnap = await db.collection("Users").doc(hackerId).get();
          if (hackerSnap.exists) {
            const hackerData = hackerSnap.data();
            return hackerData?.username || hackerData?.name || "Unknown Hacker";
          }
          return "Unknown Hacker";
        });

        hackerNames = await Promise.all(hackerFetches);
      }

      // 🔹 Format Firestore timestamp → readable date
      const formattedDate = report.date?._seconds
        ? new Date(report.date._seconds * 1000).toLocaleDateString("en-IN", {
            timeZone: "Asia/Kolkata",
          })
        : "—";

      // 🔹 Combine all
      reports.push({
        id: doc.id,
        ...report, // all report fields
        programName: programData?.title || "Unnamed Program",
        programDetails: programData || {},
        companyName,
        hackerNames, // ✅ include hackers
        readableDate: formattedDate,
      });
    }

    // 5️⃣ Sort by most recent date
    reports.sort((a: any, b: any) => {
      const aTime = a.date?._seconds || 0;
      const bTime = b.date?._seconds || 0;
      return bTime - aTime;
    });

    // 6️⃣ Return response
    return NextResponse.json({
      message: "Evaluator reports fetched successfully",
      count: reports.length,
      reports,
    });
  } catch (error) {
    console.error("Error fetching evaluator reports:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
