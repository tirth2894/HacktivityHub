import { NextRequest, NextResponse } from "next/server";
import { firestore as db } from "@/lib/firebaseAdmin";
import { getToken } from "next-auth/jwt";

export async function POST(req: NextRequest) {
    try {
        // 🔐 1. AUTH
        const token = await getToken({
            req,
            secret: process.env.NEXTAUTH_SECRET,
        });

        if (!token) {
            return NextResponse.json(
                { message: "Not authenticated" },
                { status: 401 }
            );
        }

        const userId = token.id || token.sub;

        if (!userId) {
            return NextResponse.json(
                { message: "Invalid token" },
                { status: 400 }
            );
        }

        // 📥 2. BODY
        const body = await req.json();
        const { plan, duration } = body;

        if (!plan || !duration) {
            return NextResponse.json(
                { message: "Missing plan or duration" },
                { status: 400 }
            );
        }

        // 👤 3. FETCH USER
        const userRef = db.collection("Users").doc(userId);
        const userDoc = await userRef.get();

        if (!userDoc.exists) {
            return NextResponse.json(
                { message: "User not found" },
                { status: 404 }
            );
        }

        const userData = userDoc.data();

        // 🚫 BLOCK invalid accounts
        if (["banned", "deleted", "inactive"].includes(userData?.accountStatus)) {
            return NextResponse.json(
                { message: "Account not allowed" },
                { status: 403 }
            );
        }

        if (userData?.subscription?.active) {
  return NextResponse.json(
    { message: "Already subscribed" },
    { status: 400 }
  );
}

        // 🧠 4. CALCULATE EXPIRY
        // const now = new Date();
        const expiry = new Date();

        if (duration === "monthly") {
            expiry.setMonth(expiry.getMonth() + 1);
        } else if (duration === "6months") {
            expiry.setMonth(expiry.getMonth() + 6);
        } else if (duration === "yearly") {
            expiry.setFullYear(expiry.getFullYear() + 1);
        }

        // 💾 5. SAVE SUBSCRIPTION (inside user doc)
        await userRef.update({
            subscription: {
                plan,            // silver | gold | platinum
                duration,        // monthly | 6months | yearly
                active: true,
                startedAt: new Date(),
                expiresAt: expiry
            },
        });

        return NextResponse.json({
            success: true,
            message: "Subscription activated",
        });

    } catch (error) {
        console.error("Subscription error:", error);
        return NextResponse.json(
            { message: "Server error" },
            { status: 500 }
        );
    }
}