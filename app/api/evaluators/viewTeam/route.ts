// import { NextRequest, NextResponse } from "next/server"
// import { getToken } from "next-auth/jwt"
// import { firestore as db } from "@/lib/firebaseAdmin"

// export async function GET(req: NextRequest) {
//   try {
//     // 1. Validate JWT token
//     const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET })
//     console.log("Token:", token)
//     if (!token) {
//       return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
//     }

//     const userId = token.id || token.sub // Depending on your JWT structure
//     if (!userId) {
//       return NextResponse.json({ error: "Invalid token" }, { status: 400 })
//     }

//     // 2. Fetch user's company
//     const userDoc = await db.collection("Users").doc(userId).get()
//     if (!userDoc.exists) {
//       return NextResponse.json({ error: "User not found" }, { status: 404 })
//     }

//     const userData = userDoc.data()
//     const companyId = userData?.userId
//     if (!companyId) {
//       return NextResponse.json({ error: "User not linked to a company" }, { status: 403 })
//     }

//     // 3. Validate company existence
//     const companyDoc = await db.collection("company").doc(companyId).get()
//     if (!companyDoc.exists) {
//       return NextResponse.json({ error: "Company not found" }, { status: 404 })
//     }

//     const companyData = companyDoc.data()
//     const teamMemberIds = companyData?.teamMembers || []

//     if (teamMemberIds.length === 0) {
//       return NextResponse.json({ members: [] })
//     }

//     // 4. Fetch all team members
//     const teamDocs = await Promise.all(
//       teamMemberIds.map(async (uid: string) => {
//         const userSnap = await db.collection("Users").doc(uid).get()
//         return userSnap.exists ? { id: uid, ...userSnap.data() } : null
//       })
//     )

//     const members = teamDocs.filter(Boolean)

//     // 5. Return result
//     return NextResponse.json({ members })
//   } catch (err) {
//     console.error("Error fetching team members:", err)
//     return NextResponse.json({ error: "Internal server error" }, { status: 500 })
//   }
// }

import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { firestore as db } from "@/lib/firebaseAdmin";

export async function GET(req: NextRequest) {
  try {
    // 1️⃣ Validate token
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const companyId = token.id;
    if (!companyId) {
      return NextResponse.json({ error: "Invalid token" }, { status: 400 });
    }

    // 2️⃣ Get company document
    const companyDoc = await db.collection("company").doc(companyId).get();
    if (!companyDoc.exists) {
      return NextResponse.json({ error: "Company not found" }, { status: 404 });
    }

    const companyData = companyDoc.data();
    const teamMemberIds = companyData?.teamMembers || [];
    if (teamMemberIds.length === 0) {
      return NextResponse.json({ members: [] });
    }

    // 3️⃣ Fetch all programs owned by this company
    const programSnap = await db
      .collection("program")
      .where("companyId", "==", companyId)
      .get();

    const programIds = programSnap.docs.map((d) => d.id);
    if (programIds.length === 0) {
      return NextResponse.json({ members: [] });
    }

    // 4️⃣ Fetch reports linked to these programs
    const reportSnap = await db
      .collection("reports")
      .where("programId", "in", programIds.slice(0, 10)) // Firestore only allows up to 10 items per 'in' query
      .get();

    const reports = reportSnap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

    // If there are more than 10 programs, batch query Firestore
    if (programIds.length > 10) {
      const remaining = programIds.slice(10);
      for (let i = 0; i < remaining.length; i += 10) {
        const batch = remaining.slice(i, i + 10);
        const extraSnap = await db
          .collection("reports")
          .where("programId", "in", batch)
          .get();
        reports.push(...extraSnap.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
      }
    }

    // 5️⃣ Fetch team member info + compute stats
    const teamDocs = await Promise.all(
      teamMemberIds.map(async (uid: string) => {
        const userSnap = await db.collection("Users").doc(uid).get();
        if (!userSnap.exists) return null;

        const user = userSnap.data();

       const memberReports = reports.filter((r: any) => r.handledBy?.includes(uid));


        const reportsHandled = memberReports.length;
        const reportsAssigned = memberReports.filter(
          (r: any) => r.status?.toLowerCase() === "open" || r.status?.toLowerCase() === "in review" || r.status?.toLowerCase() === "resolved"
        ).length;
        const reportsResolved = memberReports.filter(
          (r: any) => r.status?.toLowerCase() === "resolved"
        ).length;
        const rewardedReports = memberReports.filter(
          (r: any) => r.status?.toLowerCase() === "resolved" && (r.rewardPoints ?? 0) > 0
        ).length;

        const totalRewardPoints = memberReports
          .filter((r: any) => (r.rewardPoints ?? 0) > 0)
          .reduce((sum, r: any) => sum + Number(r.rewardPoints || 0), 0);

        return {
          id: uid,
          username: user?.username || "Unknown",
          email: user?.email || "N/A",
          role: user?.role || "Member",
          accountStatus: user?.accountStatus,
          reportsHandled,
          reportsAssigned,
          reportsResolved,
          rewardedReports,
          totalRewardPoints,
        };
      })
    );

    const members = teamDocs.filter(Boolean);

    // 6️⃣ Return enriched response
    return NextResponse.json({ members });
  } catch (err) {
    console.error("Error fetching team members with stats:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
