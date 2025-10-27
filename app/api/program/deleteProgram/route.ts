import { NextRequest, NextResponse } from "next/server";
import { firestore as db } from "@/lib/firebaseAdmin";
import { getToken } from "next-auth/jwt";
import { User } from "@/models/user";
import { FieldValue } from "firebase-admin/firestore";

export async function DELETE(req: NextRequest) {
  try {
    // 1. Authorize request
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token || !token.id) {
      return NextResponse.json({ message: "Not authenticated" }, { status: 401 });
    }

    const userId = token.id;
    const body = await req.json();
    const { programId } = body;

    if (!programId) {
      return NextResponse.json({ message: "Program ID is required" }, { status: 400 });
    }

    // 2. Fetch user document
    const userDocRef = db.collection("Users").doc(userId);
    const userDocSnap = await userDocRef.get();

    if (!userDocSnap.exists) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    const userData = userDocSnap.data() as User;

    // Check user role and account status
    if (userData.role !== "company") {
      return NextResponse.json(
        { message: "Access denied. Only companies can delete programs." },
        { status: 403 }
      );
    }

    if (["inactive", "banned", "deleted"].includes(userData.accountStatus)) {
      return NextResponse.json(
        { message: "User account is not accessible" },
        { status: 403 }
      );
    }

    // 3. Verify ownership of the program
    const programDocRef = db.collection("program").doc(programId);
    const programDocSnap = await programDocRef.get();

    if (!programDocSnap.exists) {
      return NextResponse.json({ message: "Program not found" }, { status: 404 });
    }

    const programData = programDocSnap.data();

    if (programData?.companyId !== userId) {
      return NextResponse.json(
        { message: "Access denied. You can only delete your own programs." },
        { status: 403 }
      );
    }

    // 4. Mark program as deleted (soft delete)
    // await programDocRef.update({
    //   status: "deleted",
    //   updatedAt: FieldValue.serverTimestamp(),
    // });
    await programDocRef.delete();

    return NextResponse.json(
      { message: "Program marked as deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting program:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}
