import { Timestamp } from "firebase-admin/firestore";

export type Program = {
  programId: string;
  companyId: string;
  title: string;
  description: string;
  scope: string[];
  rules: string;
  minRewardPoint: number;
  maxRewardPoint: number;
  visibility: string;
  status: 'active' | 'paused' | 'deleted';
  focusAreas: string[];
  avgResponseTime: number;
  website: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;

};
