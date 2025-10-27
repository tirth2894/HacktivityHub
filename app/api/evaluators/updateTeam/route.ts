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

    const companyId = token.id;
    if (!companyId) {
      return NextResponse.json({ error: "Invalid token" }, { status: 400 });
    }

    // 2️⃣ Parse request body
    const { evaluatorId, newStatus } = await req.json();

    if (!evaluatorId || !["active", "inactive", "deleted"].includes(newStatus)) {
      return NextResponse.json(
        { error: "Invalid input. Provide evaluatorId and valid newStatus." },
        { status: 400 }
      );
    }

    // 3️⃣ Verify company existence
    const companyRef = db.collection("company").doc(companyId);
    const companySnap = await companyRef.get();

    if (!companySnap.exists) {
      return NextResponse.json({ error: "Company not found" }, { status: 404 });
    }

    const companyData = companySnap.data();
    const teamMemberIds = companyData?.teamMembers || [];

    // 4️⃣ Check if evaluator belongs to this company
    if (!teamMemberIds.includes(evaluatorId)) {
      return NextResponse.json(
        { error: "Evaluator not part of this company's team." },
        { status: 403 }
      );
    }

    // 5️⃣ Fetch evaluator user document
    const userRef = db.collection("Users").doc(evaluatorId);
    const userSnap = await userRef.get();

    if (!userSnap.exists) {
      return NextResponse.json({ error: "Evaluator not found" }, { status: 404 });
    }

    const userData = userSnap.data();

    // 6️⃣ If deleted → only mark as deleted
    if (newStatus === "deleted") {
      await userRef.update({
        accountStatus: "deleted",
        deletedAt: new Date().toISOString(),
      });

      // optionally remove from teamMembers array
      await companyRef.update({
        teamMembers: teamMemberIds.filter((id: string) => id !== evaluatorId),
      });

      return NextResponse.json({
        message: `Evaluator ${userData?.name || evaluatorId} marked as deleted.`,
      });
    }

    // 7️⃣ Otherwise update status (active/inactive)
    await userRef.update({
      accountStatus: newStatus,
      updatedAt: new Date().toISOString(),
    });

    return NextResponse.json({
      message: `Evaluator ${userData?.name || evaluatorId} status updated to ${newStatus}.`,
    });
  } catch (err) {
    console.error("Error updating evaluator:", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
