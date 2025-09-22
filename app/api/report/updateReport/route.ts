import { NextApiRequest, NextApiResponse } from 'next';
import { firestore as db } from '../../../../lib/firebaseAdmin';
import { getToken } from 'next-auth/jwt';
import { User } from '../../../../models/user';
import { FieldValue } from 'firebase-admin/firestore';

export default async function updateReport(
    req: NextApiRequest,
    res: NextApiResponse
) {
    if (req.method !== 'PUT') {
        return res.status(405).json({ message: 'Method Not Allowed' });
    }

    // 1. Authorize the request with NextAuth.js
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token) {
        return res.status(401).json({ message: 'Not authenticated' });
    }

    const { reportId } = req.query;

    if (!reportId || typeof reportId !== 'string') {
        return res.status(400).json({ message: 'Report ID is required' });
    }

    const {
        title,
        description,
        stepsToReproduce,
        evidence,
        isPublic,
        bugType,
        affectedEndpoints,
        hackerIds,
        status,
        rewardPoints,
        reputationChange,
        severity,
        handledBy,
        duplicateOf,
        closedAt
    } = req.body;

    try {
        const userId = token.uid as string;

        const userDocRef = db.collection('Users').doc(userId);
        const userDocSnap = await userDocRef.get();

        if (!userDocSnap.exists) {
            return res.status(404).json({ message: 'User not found' });
        }

        const userData = userDocSnap.data() as User;

        if (userData.accountStatus === 'inactive' || userData.accountStatus === 'banned' || userData.accountStatus === 'deleted') {
            return res.status(403).json({ message: 'User account is not accessible' });
        }

        const reportDocRef = db.collection('reports').doc(reportId);
        const reportDocSnap = await reportDocRef.get();

        if (!reportDocSnap.exists) {
            return res.status(404).json({ message: 'Report not found' });
        }

        const reportData = reportDocSnap.data();
        const isHacker = userData.role === 'hacker';
        const isCompany = userData.role === 'company';

        const updateData: Record<string, any> = {
            updatedAt: FieldValue.serverTimestamp(),
        };

        if (isHacker) {

            if (!reportData?.hackerIds.includes(userId)) {
                return res.status(403).json({ message: 'Access denied. You can only update your own reports.' });
            }
            if (hackerIds !== undefined && hackerIds !== null && Array.isArray(hackerIds)) {
                updateData.hackerIds = FieldValue.arrayUnion(...hackerIds);
            }
            // if (title !== undefined && title !== null) updateData.title = title;
            // if (description !== undefined && description !== null) updateData.description = description;
            // if (stepsToReproduce !== undefined && stepsToReproduce !== null) updateData.stepsToReproduce = stepsToReproduce;
            // if (evidence !== undefined && evidence !== null) updateData.evidence = evidence;
            // if (isPublic !== undefined && isPublic !== null) updateData.isPublic = isPublic;
            // if (bugType !== undefined && bugType !== null) updateData.bugType = bugType;
            // if (affectedEndpoints !== undefined && affectedEndpoints !== null) updateData.affectedEndpoints = affectedEndpoints;

        } else if (isCompany) {

            const programDocRef = db.collection('programs').doc(reportData?.programId);
            const programDocSnap = await programDocRef.get();
            const programData = programDocSnap.data();

            if (programData?.companyId !== userId) {
                return res.status(403).json({ message: 'Access denied. You can only update reports for your own programs.' });
            }
            if (title !== undefined && title !== null) updateData.title = title;
            if (status !== undefined && status !== null) updateData.status = status;
            if (rewardPoints !== undefined && rewardPoints !== null) updateData.rewardPoints = rewardPoints;
            if (reputationChange !== undefined && reputationChange !== null) updateData.reputationChange = reputationChange;
            if (severity !== undefined && severity !== null) updateData.severity = severity;
            if (handledBy !== undefined && handledBy !== null) updateData.handledBy = handledBy;
            if (duplicateOf !== undefined && duplicateOf !== null) updateData.duplicateOf = duplicateOf;
            if (closedAt !== undefined && closedAt !== null) updateData.closedAt = closedAt;
            if (isPublic !== undefined && isPublic !== null) updateData.isPublic = isPublic;
            if (bugType !== undefined && bugType !== null) updateData.bugType = bugType;

        } else {
            return res.status(403).json({ message: 'Access denied. Invalid user role.' });
        }

        // 5. Perform the update
        await reportDocRef.update(updateData);

        return res.status(200).json({ message: 'Report updated successfully' });

    } catch (error) {
        console.error('Error updating report:', error);
        return res.status(500).json({ message: 'Internal Server Error' });
    }
}