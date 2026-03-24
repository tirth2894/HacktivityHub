import { Timestamp } from "firebase-admin/firestore";

export type Post = {
  postId: string;
  userId: string;
  title: string;
  description: string;
  type: "announcement" | "achievement" | "discussion";
  tags: string[];
  images: string[];
  likedBy: string[];
  createdAt: Timestamp;
  updatedAt: Timestamp;
};
