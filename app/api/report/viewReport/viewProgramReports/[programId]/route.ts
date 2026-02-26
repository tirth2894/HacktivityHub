/* eslint-disable @typescript-eslint/no-explicit-any */


import { NextRequest, NextResponse } from "next/server";
import { firestore as db } from "@/lib/firebaseAdmin";
import { Program } from '@/models/program';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ programId: string }> }
) {
  try {
    const { programId } = await context.params;
    if (!programId) {
      return NextResponse.json(
        { message: "Program ID missing" },
        { status: 400 }
      );
    }

    // --- Fetch Program ---
    const programRef = db.collection("program").doc(programId);
    const programSnap = await programRef.get();

    if (!programSnap.exists) {
      return NextResponse.json(
        { message: "Program not found" },
        { status: 404 }
      );
    }

    const program = { id: programSnap.id, ...(programSnap.data() as Program) };

    // --- Fetch Reports For This Program ---
    const reportsSnap = await db
      .collection("reports")
      .where("programId", "==", programId)
      .get();

    if (reportsSnap.empty) {
      return NextResponse.json({
        program,
        reports: [],
      });
    }

    const reports: any[] = [];
    reportsSnap.forEach((doc) => {
      reports.push({ id: doc.id, ...doc.data() });
    });

    // --- Get Hacker IDs ---
    const hackerIds = Array.from(
      new Set(
        reports.flatMap((r) => {
          if (Array.isArray(r.hackerIds)) return r.hackerIds;
          if (r.hackerId) return [r.hackerId];
          return [];
        })
      )
    );

    console.log("id", hackerIds);
    // --- Fetch Hacker Details ---
    const hackerSnaps = await Promise.all(
      hackerIds.map((id) => db.collection("Users").doc(id).get())
    );

    const hackerMap: Record<string, string> = {};
    hackerSnaps.forEach((user) => {
      if (user.exists) {
        const d = user.data() as any;
        hackerMap[user.id] = d.username || "Unknown Hacker";
      }
    });

    // --- Fetch Company Details ---
    const companyId = program.companyId;
    const companySnap = await db.collection("Users").doc(companyId).get();

    const companyName = companySnap.exists
      ? (companySnap.data() as any).username
      : "Unknown Company";

    // --- Build Response ---
    const enrichedReports = reports.map((report) => {
      const hackerNames = Array.isArray(report.hackerIds)
        ? report.hackerIds.map((id: string) => hackerMap[id] || "Unknown Hacker")
        : report.hackerId
          ? [hackerMap[report.hackerId] || "Unknown Hacker"]
          : [];
      console.log("hname", hackerNames);
      return {
        ...report,
        hackerNames,
        programName: program.title,
        companyName,
      };
    });

    return NextResponse.json({
      // program,
      reports: enrichedReports,
    });
  } catch (error) {
    console.error("Error fetching program reports:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}
