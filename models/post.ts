import { Timestamp } from "firebase-admin/firestore";

export type Post = {
  postId: string;
  userId: string;
  userName: string;
  referenceId: string;
  referenceType: string; 
  title: string;
  description: string;
  type: "announcement" | "achievement" | "discussion";
  tags: string[];
  images: string[];
  likedBy: string[];
  createdAt: Timestamp;
  updatedAt: Timestamp;
};
