/* eslint-disable @typescript-eslint/no-unused-vars */

import { NextRequest, NextResponse } from "next/server";
import { firestore as db } from "@/lib/firebaseAdmin";
import { getToken } from "next-auth/jwt";

export async function GET(req: NextRequest) {
    try {
        const token = await getToken({
            req,
            secret: process.env.NEXTAUTH_SECRET,
        });

        if (!token) {
            return NextResponse.json({ message: "Not authenticated" }, { status: 401 });
        }

        const userId = token.id || token.sub;

        if (!userId) {
            return NextResponse.json({ message: "Invalid token" }, { status: 400 });
        }

        const userDoc = await db.collection("Users").doc(userId).get();

        if (!userDoc.exists) {
            return NextResponse.json({ message: "User not found" }, { status: 404 });
        }

        const userData = userDoc.data();

        const sub = userData?.subscription;

        let isActive = false;

       if (sub?.active && sub?.expiresAt) {
    const now = new Date();

    // ✅ FIX HERE
    const expiryDate = sub.expiresAt.toDate();

    isActive = expiryDate > now;
}
        return NextResponse.json(
            {
                plan: sub?.plan || null,
                duration: sub?.duration || null,
                active: isActive,
                expiresAt: sub?.expiresAt || null,
                startedAt: sub?.startedAt || null,
            },
            { status: 200 }
        );
    } catch (error) {
        return NextResponse.json(
            { message: "Failed to fetch subscription" },
            { status: 500 }
        );
    }
}