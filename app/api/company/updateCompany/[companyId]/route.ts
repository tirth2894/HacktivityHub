// import { NextRequest, NextResponse } from 'next/server';
// import { firestore as db } from '@/lib/firebaseAdmin';
// import { getToken } from 'next-auth/jwt';
// import { User } from '@/models/user';
// import { Timestamp } from 'firebase-admin/firestore';
// import { Company } from '@/models/company';

// export async function PATCH(req: NextRequest, { params }: { params: { companyId: string } }) {
//   const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });

//   if (!token) {
//     return NextResponse.json({ message: 'Not authenticated' }, { status: 401 });
//   }

//   const { companyId } = params;

//   if (!companyId || typeof companyId !== 'string') {
//     return NextResponse.json({ message: 'Missing companyId' }, { status: 400 });
//   }

//   try {
//     const companyDocRef = db.collection('companies').doc(companyId);
//     const companyDocSnap = await companyDocRef.get();

//     if (!companyDocSnap.exists) {
//       return NextResponse.json({ message: 'Company profile not found' }, { status: 404 });
//     }

//     const companyProfile = companyDocSnap.data() as Company;

//     if (companyProfile.userId !== token.id) {
//       return NextResponse.json({ message: 'Unauthorized access' }, { status: 403 });
//     }

//     const userDocRef = db.collection('Users').doc(token.id as string);
//     const userDocSnap = await userDocRef.get();

//     if (!userDocSnap.exists) {
//       return NextResponse.json({ message: 'User data not found' }, { status: 404 });
//     }

//     const userData = userDocSnap.data() as User;
//     if (['inactive', 'banned', 'deleted'].includes(userData.accountStatus)) {
//       return NextResponse.json({ message: 'User account is not active' }, { status: 403 });
//     }

//     const updateData: Partial<Company> & { updatedAt: FirebaseFirestore.Timestamp } = {
//       updatedAt: Timestamp.now(),
//     };

//     // If you want to enable updating fields dynamically:
//     // const body = await req.json();
//     // if (body.companyName != null) updateData.companyName = body.companyName;

//     await companyDocRef.update(updateData);

//     return NextResponse.json(
//       { message: 'Company profile updated successfully', updateData },
//       { status: 200 }
//     );

//   } catch (error) {
//     console.error('Error updating company profile:', error);
//     return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
//   }
// }
export {};