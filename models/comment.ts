import { Timestamp } from "firebase/firestore";

export type Comment = {
  commentId: string;
  reportId: string;
  senderId: string;
  message: string;
  evidence: string[];
  createdAt: Timestamp;
  updatedAt: Timestamp;

};
