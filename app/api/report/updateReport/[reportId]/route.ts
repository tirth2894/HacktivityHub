/* eslint-disable @typescript-eslint/no-explicit-any */


import { firestore as db } from "@/lib/firebaseAdmin";
import { getToken } from "next-auth/jwt";
import { NextRequest } from "next/server";
import { Timestamp } from "firebase-admin/firestore";
import { FieldValue } from "firebase-admin/firestore";
import { update } from "firebase/database";


export async function PUT(req: NextRequest, context: { params: Promise<{ reportId: string }> }) {
  try {
    const token = await getToken({ req });
    if (!token?.id) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });
    }

    const { reportId } = await context.params;
    const body = await req.json();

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
    // Reputation change based on status
    //-----------------------------------------------
    let reputationDelta = 0;

    if (data.status.toLowerCase() === "resolved" && data.severity.toLowerCase() === "critical") {
      reputationDelta = 40;
    }
    else if (data.status.toLowerCase() === "resolved" && data.severity.toLowerCase() === "high") {
      reputationDelta = 30;
    }
    else if (data.status.toLowerCase() === "resolved" && data.severity.toLowerCase() === "medium") {
      reputationDelta = 20;
    }
    else if (data.status.toLowerCase() === "resolved" && data.severity.toLowerCase() === "low") {
      reputationDelta = 10;
    }
    else if (data.status.toLowerCase() === "not applicable") {
      reputationDelta = -5;
    }

    // Apply to report
    if (reputationDelta !== 0) {
      data.reputationChange = reputationDelta;
    }

    //-----------------------------------------------
    // Firestore update
    //-----------------------------------------------
    const ref = db.collection("reports").doc(reportId);
    await ref.set(data, { merge: true });

    //-----------------------------------------------
    // Update hacker reward & reputation points
    //-----------------------------------------------
    if (
      Array.isArray(data.hackerIds) &&
      data.hackerIds.length > 0
    ) {
      const hackerId = data.hackerIds[0];
      const hackerRef = db.collection("Hackers").doc(hackerId);

      const hackerUpdate: any = {
        updatedAt: Timestamp.now(),
      };

      // Reward points (only if present)
      if (data.rewardPoints) {
        hackerUpdate.rewardPoints = FieldValue.increment(Number(data.rewardPoints));
      }

      // Reputation change (Resolved / Not Applicable)
      if (reputationDelta !== 0) {
        hackerUpdate.reputationPoints = FieldValue.increment(reputationDelta);
      }

      // Only write if something actually changes
      if (Object.keys(hackerUpdate).length > 1) {
        await hackerRef.set(hackerUpdate, { merge: true });
      }
    }
    //-----------------------------------------------
    // Update global rank based on rewardPoints
    // ONLY when rewardPoints > 0
    //-----------------------------------------------
    if (data.status.toLowerCase() === "resolved") {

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



    return new Response(JSON.stringify({ success: true, id: reportId }), { status: 200 });

  } catch (error: any) {
    console.error("Update report error:", error);
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
}
