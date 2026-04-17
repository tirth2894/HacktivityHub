import { Timestamp } from "firebase-admin/firestore";

export type Report = {
  reportId: string;
  programId: string;
  hackerIds: string[];
  title: string;
  description: string;
  stepsToReproduce: string;
  evidence: string[];
  status: string;
  rewardPoints: number;
  reputationChange: number;
  severity?: string;
  handledBy: string[];
  duplicateOf?: string;
  isPublic: boolean;
  bugType: string;
  affectedEndpoints: string[];
  similarReports?: string[] | null;
  closedAt?: Timestamp;
  createdAt: Timestamp;
  updatedAt: Timestamp;
};
