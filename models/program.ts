import { Timestamp } from "firebase-admin/firestore";

export type Program = {
  programId: string;
  companyId: string;
  title: string;
  description: string;
  scope: string[];
  rules: string;
  rewardSummary: {
    critical: { min: number; max: number };
    high: { min: number; max: number };
    medium: { min: number; max: number };
    low: { min: number; max: number };
  };
  visibility: string;
  status: 'active' | 'paused' | 'deleted';
  focusAreas: string[];
  avgResponseTime: string;
  website: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;

};
