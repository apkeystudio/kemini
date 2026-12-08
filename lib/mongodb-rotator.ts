import "server-only";

import { MongoClient, Db } from "mongodb";
import { prisma } from "@/lib/db";

// Cache koneksi MongoDB agar tidak re-connect setiap request
const mongoClients = new Map<string, MongoClient>();

/**
 * Ekstrak nama database dari MongoDB connection string.
 * Contoh: mongodb+srv://user:pass@host/mydb?options -> "mydb"
 * Jika tidak ada nama di URL, gunakan fallback.
 */
function extractDbName(url: string, fallback: string): string {
  try {
    const parsed = new URL(url);
    // pathname = "/dbname" atau "/" jika tidak ada
    const dbName = parsed.pathname.replace(/^\//, "").split("?")[0].trim();
    return dbName || fallback;
  } catch {
    return fallback;
  }
}

/**
 * Ambil koneksi MongoDB secara round-robin berdasarkan userUuid.
 * Distribusi: hash(userUuid) % jumlah server MongoDB
 */
export async function getMongoDBForUser(userUuid: string): Promise<Db> {
  const mongoDBs = await prisma.mongodbData.findMany({
    orderBy: { id: "asc" },
    select: { id: true, name: true, urlMongodb: true },
  });

  if (mongoDBs.length === 0) {
    throw new Error("Tidak ada koneksi MongoDB yang terdaftar di database.");
  }

  const hash = Array.from(userUuid).reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const index = hash % mongoDBs.length;
  const selectedDB = mongoDBs[index];

  let client = mongoClients.get(selectedDB.urlMongodb);
  if (!client) {
    client = new MongoClient(selectedDB.urlMongodb);
    await client.connect();
    mongoClients.set(selectedDB.urlMongodb, client);
  }

  // Nama database: dari URL jika ada, fallback ke field name
  const dbName = extractDbName(selectedDB.urlMongodb, selectedDB.name);
  return client.db(dbName);
}

export async function closeAllMongoConnections(): Promise<void> {
  const promises = Array.from(mongoClients.values()).map((client) => client.close());
  await Promise.all(promises);
  mongoClients.clear();
}
