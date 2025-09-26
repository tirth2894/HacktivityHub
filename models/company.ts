import { Timestamp } from "firebase-admin/firestore";

export type Company = {
  userId: string;
  // companyName: string;
  teamMembers: string[];
  createdAt: Timestamp;
  updatedAt: Timestamp;
};