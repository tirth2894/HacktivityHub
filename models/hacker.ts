import { Timestamp } from "firebase-admin/firestore";

  export type Hacker = {
  userId: string;
  reputationPoints: number;
  rewardPoints: number;
  badges: string[];
  rank: number;
  updatedAt: Timestamp;
   
};
