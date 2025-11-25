/* eslint-disable @typescript-eslint/no-explicit-any */


import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { firestore as db } from "@/lib/firebaseAdmin";

export async function GET(req: NextRequest) {
  try {
    // 1️⃣ Authenticate evaluator
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (token.role !== "evaluator") {
      return NextResponse.json({ error: "Unauthorized role" }, { status: 403 });
    }

    // 2️⃣ Fetch evaluator info
    const userRef = db.collection("Users").doc(token.id);
    const userSnap = await userRef.get();
    if (!userSnap.exists) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    const userData = userSnap.data();

    // 3️⃣ Verify company membership
    const companyQuery = await db
      .collection("company")
      .where("teamMembers", "array-contains", token.id)
      .limit(1)
      .get();

    if (companyQuery.empty) {
      return NextResponse.json(
        { error: "No valid company found" },
        { status: 404 }
      );
    }

    const companyDoc = companyQuery.docs[0];
    const companyData = companyDoc.data();

    // 4️⃣ Fetch reports handled by this evaluator (handledBy is an array)
    const reportsSnap = await db
      .collection("reports")
      .where("handledBy", "array-contains", token.id)
      .get();

    const reports = reportsSnap.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    // 5️⃣ Stats calculations
    const totalReports = reports.length;
    const reportsReceived = reports.filter(
      (r: any) => r.status !== "resolved"
    ).length;

    const rewardsPaid = reports.reduce(
      (sum, r: any) => sum + Number(r.rewardPoints || 0),
      0
    );

    // 6️⃣ Fetch program names + report counts + per-program reward totals
    const programIds = [...new Set(reports.map((r: any) => r.programId))];
    const programStats: any[] = [];

    for (const pid of programIds) {
      const programSnap = await db.collection("program").doc(pid).get();
      if (programSnap.exists) {
        const programData = programSnap.data();

        // Filter reports of this program
        const programReports = reports.filter((r: any) => r.programId === pid);

        // Total reward for this program
        const programReward = programReports.reduce(
          (sum, r: any) => sum + Number(r.rewardPoints || 0),
          0
        );

        // Count of reports for this program
        const count = programReports.length;

        programStats.push({
          id: pid,
          name: programData?.title || "Unnamed Program",
          reportCount: count,
          rewardPaid: programReward,
          status: programData?.status || "unknown",
          date: programData?.createdAt || null,
        });
      }
    }

    // 7️⃣ Final response
    return NextResponse.json({
      message: "Evaluator verified",
      evaluator: {
        id: token.id,
        email: userData?.email,
        username: userData?.username,
        role: userData?.role,
      },
      company: {
        id: companyDoc.id,
        name: companyData?.name,
        domain: companyData?.domain,
      },
      stats: {
        totalPrograms: programStats.length,
        totalReports,
        reportsReceived,
        rewardsPaid,
      },
      programs: programStats.sort((a, b) => b.reportCount - a.reportCount),
    });
  } catch (error) {
    console.error("Error in evaluator profile route:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
