import "server-only";

import { getMongoDBForUser } from "@/lib/mongodb-rotator";
import { ObjectId } from "mongodb";

export interface ChatHistoryMessage {
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

export interface ChatConversation {
  _id?: ObjectId;
  conversationId: string;
  userUuid: string;
  title: string;
  modelId: string;
  messages: ChatHistoryMessage[];
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Simpan pesan baru ke conversation yang sudah ada atau buat baru
 */
export async function saveMessageToHistory(
  userUuid: string,
  conversationId: string,
  message: ChatHistoryMessage,
  modelId: string,
  title?: string
): Promise<void> {
  const db = await getMongoDBForUser(userUuid);
  const collection = db.collection<ChatConversation>("chat_conversations");

  const existingConv = await collection.findOne({ conversationId, userUuid });

  if (existingConv) {
    // Append message ke conversation yang sudah ada
    await collection.updateOne(
      { conversationId, userUuid },
      {
        $push: { messages: message },
        $set: { updatedAt: new Date() },
      }
    );
  } else {
    // Buat conversation baru
    await collection.insertOne({
      conversationId,
      userUuid,
      title: title || "New Chat",
      modelId,
      messages: [message],
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }
}

/**
 * Ambil semua conversation user
 */
export async function getUserConversations(userUuid: string): Promise<ChatConversation[]> {
  const db = await getMongoDBForUser(userUuid);
  const collection = db.collection<ChatConversation>("chat_conversations");

  return await collection
    .find({ userUuid })
    .sort({ updatedAt: -1 })
    .limit(50)
    .toArray();
}

/**
 * Ambil satu conversation berdasarkan ID
 */
export async function getConversation(
  userUuid: string,
  conversationId: string
): Promise<ChatConversation | null> {
  const db = await getMongoDBForUser(userUuid);
  const collection = db.collection<ChatConversation>("chat_conversations");

  return await collection.findOne({ conversationId, userUuid });
}

/**
 * Hapus conversation
 */
export async function deleteConversation(
  userUuid: string,
  conversationId: string
): Promise<boolean> {
  const db = await getMongoDBForUser(userUuid);
  const collection = db.collection<ChatConversation>("chat_conversations");

  const result = await collection.deleteOne({ conversationId, userUuid });
  return result.deletedCount > 0;
}
