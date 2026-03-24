import { Timestamp } from "firebase-admin/firestore";

export type PostComment = {
  commentId: string;
  postId: string;
  userId: string;
  text: string;
  likedBy: string[];
  createdAt: Timestamp;
  updatedAt: Timestamp;
};
