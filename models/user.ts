import { Timestamp } from "firebase-admin/firestore";

export type User = {
  userId: string; 
  role: "hacker" | "company" | "admin" | "teamMember" | "evaluator"; 
  email: string;
  username: string;
  password: string; 
  accountStatus: "active" | "inactive" | "banned" | "deleted";
  profilePic?: string; 
  createdAt: Timestamp;  
  updatedAt:  Timestamp; 
};
