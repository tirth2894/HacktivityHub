/* eslint-disable @typescript-eslint/no-explicit-any */


import { firestore as db } from "@/lib/firebaseAdmin";
import { getToken } from "next-auth/jwt";
import { NextRequest } from "next/server";
import { Timestamp } from "firebase-admin/firestore";
import { FieldValue } from "firebase-admin/firestore";


export async function PUT(req: NextRequest, context: { params: Promise<{ reportId: string }> }) {
  try {
    const token = await getToken({ req });
    if (!token?.id) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });
    }

    const { reportId } = await context.params;
    const body = await req.json();
    console.log("Received update for report ID:", reportId, "with body:", body);
    //-----------------------------------------------
    // UTIL 1: Convert timestamp objects
    //-----------------------------------------------
    const convertTimestamp = (ts: any) => {
      if (!ts || typeof ts !== "object" || ts._seconds === undefined) return undefined;

      const ms = ts._seconds * 1000 + Math.floor(ts._nanoseconds / 1_000_000);
      return Timestamp.fromMillis(ms);
    };

    //-----------------------------------------------
    // UTIL 2: Clean null / undefined / empty values
    //-----------------------------------------------
    const sanitize = (obj: Record<string, any>) => {
      const cleaned: Record<string, any> = {};

      for (const key in obj) {
        const value = obj[key];

        if (value === undefined) continue;
        if (value === null) continue;
        if (typeof value === "string" && value.trim() === "") continue;
        if (Array.isArray(value) && value.length === 0) continue;

        cleaned[key] = value;
      }

      return cleaned;
    };

    //-----------------------------------------------
    // PROCESS BODY
    //-----------------------------------------------
    const data = sanitize(body);

    // Convert timestamps (only if present)
    if (body.closedAt) data.closedAt = convertTimestamp(body.closedAt);
    if (body.createdAt) data.createdAt = convertTimestamp(body.createdAt);
    if (body.updatedAt) data.updatedAt = convertTimestamp(body.updatedAt);

    // Auto-update the updatedAt field
    data.updatedAt = Timestamp.now();

    // Remove ID if client sends it
    delete data.id;



    //-----------------------------------------------
    // Firestore update
    //-----------------------------------------------

    // const ref = db.collection("reports").doc(reportId);
    // await ref.set(data, { merge: true });

    //-----------------------------------------------
    // Fetch existing report from DB
    //-----------------------------------------------
    const reportRef = db.collection("reports").doc(reportId);
    const reportSnap = await reportRef.get();

    if (!reportSnap.exists) {
      return new Response(JSON.stringify({ error: "Report not found" }), { status: 404 });
    }

    const existingReport = reportSnap.data();

    console.log("Existing Report Data:", existingReport);

    //-----------------------------------------------
    // Reputation change based on status
    //-----------------------------------------------
    const oldStatus = existingReport?.status?.toLowerCase();
    const newStatus = data.status?.toLowerCase();
    console.log("Old Status:", oldStatus, "New Status:", newStatus)

    let reputationDelta = 0;

    // Case 1: Becoming Resolved
    if (oldStatus !== "resolved" && newStatus === "resolved") {

      const severity = existingReport?.severity?.toLowerCase();
      const Severity = existingReport?.Severity?.toLowerCase();

      if (severity === "critical" || Severity === "critical") reputationDelta = 40;
      else if (severity === "high" || Severity === "high") reputationDelta = 30;
      else if (severity === "medium" || Severity === "medium") reputationDelta = 20;
      else if (severity === "low" || Severity === "low") reputationDelta = 10;
    }
    // Case 2: Becoming Not Applicable
    if (oldStatus !== "not applicable" && newStatus === "not applicable") {
      reputationDelta = -5;
    }

    //-----------------------------------------------
    // Update hacker reward & reputation points
    //-----------------------------------------------

    if (reputationDelta !== 0 && Array.isArray(existingReport?.hackerIds)) {

      const hackerIds = existingReport.hackerIds;
      const totalHackers = hackerIds.length;

      const totalReward = Number(data.rewardPoints) || 0;
      const rewardPerHacker = totalHackers > 0
        ? Math.floor(totalReward / totalHackers)
        : 0;

      const batch = db.batch();

      hackerIds.forEach((hackerId: string) => {

        const hackerRef = db.collection("Hackers").doc(hackerId);

        const hackerUpdate: any = {
          updatedAt: Timestamp.now(),
        };

        if (rewardPerHacker > 0) {
          hackerUpdate.rewardPoints = FieldValue.increment(rewardPerHacker);
        }

        if (reputationDelta !== 0) {
          hackerUpdate.reputationPoints = FieldValue.increment(reputationDelta);
        }

        batch.set(hackerRef, hackerUpdate, { merge: true });

      });

      await batch.commit();
    }

    //-----------------------------------------------
    // Update global rank based on rewardPoints
    // ONLY when rewardPoints > 0
    //-----------------------------------------------
    if (oldStatus !== "resolved" && newStatus === "resolved" && Number(data.rewardPoints) > 0) {

      if (Number(data.rewardPoints) > 0) {
        const hackersSnap = await db
          .collection("Hackers")
          .orderBy("rewardPoints", "desc")
          .get();
        console.log(hackersSnap)
        let rank = 1;
        const batch = db.batch();

        hackersSnap.docs.forEach((doc) => {
          batch.set(
            doc.ref,
            { rank: rank },
            { merge: true }
          );
          rank++;
        });

        await batch.commit();
      }

    }

    if (reputationDelta !== 0) {
      data.reputationChange = reputationDelta;
    }
    await reportRef.set(data, { merge: true });


    return new Response(JSON.stringify({ success: true, id: reportId }), { status: 200 });

  } catch (error: any) {
    console.error("Update report error:", error);
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
}
