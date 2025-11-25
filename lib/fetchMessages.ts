/* eslint-disable @typescript-eslint/no-explicit-any */


import { ref, onValue, Unsubscribe } from "firebase/database";
import { realtimeDB } from "@/lib/firebaseConfig";

export interface ChatMessage {
  commentId: string;
  senderId: string;
  senderName: string;
  type: string;
  message: string;
  evidence: string;
  createdAt: number;
}

/**
 * Real-time listener for messages inside a report room
 * @param reportId Report ID (chat room)
 * @param userId Current user's UID (for marking own messages)
 * @param callback Called whenever messages change
 * @returns Unsubscribe function
 */
export function fetchMessages(
  reportId: string,
  callback: (messages: ChatMessage[]) => void
): Unsubscribe {
  const messagesRef = ref(realtimeDB, `comments/${reportId}`);

  const unsubscribe = onValue(messagesRef, (snapshot) => {
    const data = snapshot.val();

    if (!data) {
      callback([]);
      return;
    }

    // Convert object of objects → array
    const loadedMessages: ChatMessage[] = Object.entries(data).map(
      ([key, value]: [string, any]) => ({
        commentId: key,
        senderId: value.senderId,
        senderName: value.senderName,
        type: value.type,
        message: value.message,
        evidence: value.evidence || "",
        createdAt: value.createdAt,
      })
    );

    // Sort messages by time
    const sorted = loadedMessages.sort((a, b) => a.createdAt - b.createdAt);
    callback(sorted);
  });

  return unsubscribe;
}
