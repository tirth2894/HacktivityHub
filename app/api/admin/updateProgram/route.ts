import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { firestore as db } from "@/lib/firebaseAdmin";

export async function POST(req: NextRequest) {
  try {
    // 1️⃣ Authenticate user
    const token = await getToken({
      req,
      secret: process.env.NEXTAUTH_SECRET,
    });

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const adminId = token.id || token.sub;
    if (!adminId) {
      return NextResponse.json({ error: "Invalid token" }, { status: 400 });
    }

    // 2️⃣ Verify admin role
    const adminRef = db.collection("Users").doc(adminId);
    const adminSnap = await adminRef.get();

    if (!adminSnap.exists) {
      return NextResponse.json({ error: "Admin not found" }, { status: 404 });
    }

    const adminData = adminSnap.data();

    if (adminData?.role !== "admin") {
      return NextResponse.json(
        { error: "Access denied. Admins only." },
        { status: 403 }
      );
    }

    // 3️⃣ Parse request body
    const { programId } = await req.json();

    if (!programId) {
      return NextResponse.json(
        { error: "Program ID is required" },
        { status: 400 }
      );
    }

    // 4️⃣ Fetch program
    const programRef = db.collection("program").doc(programId);
    const programSnap = await programRef.get();

    if (!programSnap.exists) {
      return NextResponse.json({ error: "Program not found" }, { status: 404 });
    }

    const programData = programSnap.data();
    const currentStatus = programData?.status;

    // 5️⃣ Toggle logic
    let newStatus: string;

    if (currentStatus?.toLowerCase() === "active") {
      newStatus = "paused";
    } else if (currentStatus?.toLowerCase() === "paused") {
      newStatus = "active";
    } else {
      return NextResponse.json(
        {
          error: `Program cannot be toggled from status "${currentStatus}"`,
        },
        { status: 400 }
      );
    }

    // 6️⃣ Update program
    await programRef.update({
      status: newStatus,
      updatedAt: new Date(),
      updatedBy: adminId,
      updatedByRole: "admin",
    });

    return NextResponse.json(
      {
        message: `Program status updated to "${newStatus}" by admin`,
        newStatus,
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("Admin toggle program error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
