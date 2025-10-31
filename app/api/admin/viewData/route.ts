import { NextRequest, NextResponse } from "next/server";
import { firestore as db } from "@/lib/firebaseAdmin";
import { getToken } from "next-auth/jwt";

export async function GET(req: NextRequest) {
  try {
    // 1️⃣ Authenticate admin
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (token.role !== "admin") {
      return NextResponse.json({ error: "Access denied: Admins only" }, { status: 403 });
    }

    // 2️⃣ Fetch all users
    const usersSnap = await db.collection("Users").get();

    // 3️⃣ Fetch total reports from the reports collection
    const reportsSnap = await db.collection("reports").get();
    const totalReports = reportsSnap.size; // ✅ total reports in database

    // 4️⃣ Fetch total programs
    const programsSnap = await db.collection("program").get();
    const totalPrograms = programsSnap.size;

    const users = [];

    for (const doc of usersSnap.docs) {
      const user = doc.data();
      const userId = doc.id;
      const role = user.role || "unknown";

      let reportCount = 0;

      if (role === "hacker") {
        const hackerReports = await db
          .collection("reports")
          .where("hackerIds", "array-contains", userId)
          .get();
        reportCount = hackerReports.size;
      } else if (role === "evaluator") {
        const evalReports = await db
          .collection("reports")
          .where("handledBy", "array-contains", userId)
          .get();
        reportCount = evalReports.size;
      } else if (role === "company") {
        const programsSnap = await db
          .collection("program")
          .where("companyId", "==", userId)
          .get();

        let companyReports = 0;
        for (const programDoc of programsSnap.docs) {
          const relatedReports = await db
            .collection("reports")
            .where("programId", "==", programDoc.id)
            .get();
          companyReports += relatedReports.size;
        }
        reportCount = companyReports;
      }

      users.push({
        id: userId,
        name: user.username || user.name || "Unnamed User",
        role,
        accountStatus: user.accountStatus || "unknown",
        reportCount,
        createdAt: user.createdAt ? user.createdAt.toDate().toLocaleDateString() : "N/A"
      });
    }

    users.sort((a, b) => b.reportCount - a.reportCount);

    return NextResponse.json({
      message: "All users fetched successfully",
      totalReports, // ✅ total number of reports in DB
      count: users.length,
      users,
      email: token.email || "admin@example.com",
      name: token.name || "Admin User",
      totalPrograms
    });
  } catch (error) {
    console.error("Error fetching admin data:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
