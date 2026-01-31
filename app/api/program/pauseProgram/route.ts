import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { firestore as db } from "@/lib/firebaseAdmin";

export async function POST(req: NextRequest) {
  try {
    // 1️⃣ Authenticate company
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const companyId = token.id || token.sub;
    if (!companyId) {
      return NextResponse.json({ error: "Invalid token" }, { status: 400 });
    }

    // 2️⃣ Parse request body
    const { programId } = await req.json();
    if (!programId) {
      console.log('okk')
      return NextResponse.json({ error: "Program ID is required" }, { status: 400 });
    }

    // 3️⃣ Verify company
    const companyRef = db.collection("Users").doc(companyId);
    const companySnap = await companyRef.get();

    if (!companySnap.exists) {
      return NextResponse.json({ error: "Company not found" }, { status: 404 });
    }

    const companyData = companySnap.data();
    if (companyData?.role !== "company") {
      return NextResponse.json({ error: "Access denied. Only companies can update program status." }, { status: 403 });
    }

    if (companyData?.accountStatus.toLowerCase() !== "active") {
      return NextResponse.json({ error: "Company account is not active." }, { status: 403 });
    }

    // 4️⃣ Fetch program
    const programRef = db.collection("program").doc(programId);
    const programSnap = await programRef.get();

    if (!programSnap.exists) {
      return NextResponse.json({ error: "Program not found" }, { status: 404 });
    }

    const programData = programSnap.data();

    // 5️⃣ Verify ownership
    if (programData?.companyId !== companyId) {
      return NextResponse.json({ error: "Not authorized to modify this program" }, { status: 403 });
    }

    // 6️⃣ Toggle logic
    const currentStatus = programData.status;
    let newStatus = currentStatus;

    if (currentStatus.toLowerCase() === "active") {
      newStatus = "Paused";
    } else if (currentStatus.toLowerCase() === "paused") {
      newStatus = "Active";
    } else {
      return NextResponse.json(
        { error: `Program cannot be toggled from status "${currentStatus}"` },
        { status: 400 }
      );
    }

    // 7️⃣ Update program status
    await programRef.update({
      status: newStatus,
      updatedAt: new Date(),
    });

    return NextResponse.json(
      { message: `Program status changed to "${newStatus}"`, newStatus },
      { status: 200 }
    );
  } catch (err) {
    console.error("Error toggling program status:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
