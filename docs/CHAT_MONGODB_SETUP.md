# Chat MongoDB Setup & Rotasi

Sistem chat menggunakan **rotasi MongoDB** untuk mendistribusikan beban penyimpanan riwayat chat ke beberapa server MongoDB.

## Arsitektur

```
PostgreSQL (mongodb_data)
├── Server MongoDB #1 → User A, D, G, ...
├── Server MongoDB #2 → User B, E, H, ...
└── Server MongoDB #3 → User C, F, I, ...
```

User di-assign ke MongoDB server berdasarkan **hash dari `userUuid`** (round-robin).

---

## Setup Database

### 1. Tambahkan Koneksi MongoDB ke PostgreSQL

Jalankan migration yang sudah dibuat, lalu insert data MongoDB:

```sql
INSERT INTO mongodb_data (name, url_mongodb) VALUES
  ('kemini-ai-1', 'mongodb+srv://Vercel-Admin-server:DJEyfjjs9CcJael6@kemini-ai.4xohpma.mongodb.net/?retryWrites=true&w=majority'),
  ('kemini-ai-2', 'mongodb+srv://user:pass@cluster2.mongodb.net/?retryWrites=true&w=majority'),
  ('kemini-ai-3', 'mongodb+srv://user:pass@cluster3.mongodb.net/?retryWrites=true&w=majority');
```

- `name` → nama database MongoDB yang akan dipakai
- `url_mongodb` → connection string lengkap

### 2. Install MongoDB Driver

```bash
npm install mongodb
```

---

## API Endpoints

### POST /api/chat

Kirim pesan ke AI dan simpan riwayat chat.

**Request:**
```json
{
  "messages": [
    { "role": "user", "content": "halo" }
  ],
  "modelId": "omni",
  "userUuid": "123e4567-e89b-12d3-a456-426614174000",
  "conversationId": "conv-123",
  "conversationTitle": "Chat Pertama"
}
```

**Response:**
```json
{
  "content": "Halo! Ada yang bisa saya bantu?"
}
```

---

### GET /api/chat/history

Ambil riwayat conversation user.

**Request:**
```
GET /api/chat/history?userUuid=123e4567-e89b-12d3-a456-426614174000
```

**Response:**
```json
{
  "conversations": [
    {
      "_id": "...",
      "conversationId": "conv-123",
      "userUuid": "123e4567-e89b-12d3-a456-426614174000",
      "title": "Chat Pertama",
      "modelId": "omni",
      "messages": [
        {
          "role": "user",
          "content": "halo",
          "timestamp": "2025-01-10T10:00:00.000Z"
        },
        {
          "role": "assistant",
          "content": "Halo! Ada yang bisa saya bantu?",
          "timestamp": "2025-01-10T10:00:02.000Z"
        }
      ],
      "createdAt": "2025-01-10T10:00:00.000Z",
      "updatedAt": "2025-01-10T10:00:02.000Z"
    }
  ]
}
```

---

### GET /api/chat/history?conversationId=xxx

Ambil satu conversation.

**Request:**
```
GET /api/chat/history?userUuid=xxx&conversationId=conv-123
```

**Response:**
```json
{
  "conversation": { ... }
}
```

---

### DELETE /api/chat/history

Hapus conversation.

**Request:**
```
DELETE /api/chat/history?userUuid=xxx&conversationId=conv-123
```

**Response:**
```json
{
  "success": true
}
```

---

## Client Usage

```tsx
import { sendChatToAPI, getChatHistory } from "@/lib/chat-client";
import { v4 as uuidv4 } from "uuid";

// Kirim chat
const result = await sendChatToAPI({
  messages: [{ role: "user", content: "halo" }],
  modelId: "omni",
  userUuid: "user-uuid-dari-session",
  conversationId: uuidv4(), // atau ambil dari state
  conversationTitle: "Chat Baru",
});

console.log(result.content);

// Ambil riwayat
const { conversations } = await getChatHistory("user-uuid-dari-session");
console.log(conversations);
```

---

## MongoDB Collection Schema

Collection: `chat_conversations`

```json
{
  "_id": ObjectId("..."),
  "conversationId": "conv-123",
  "userUuid": "123e4567-e89b-12d3-a456-426614174000",
  "title": "Chat Pertama",
  "modelId": "omni",
  "messages": [
    {
      "role": "user",
      "content": "halo",
      "timestamp": ISODate("2025-01-10T10:00:00.000Z")
    },
    {
      "role": "assistant",
      "content": "Halo! Ada yang bisa saya bantu?",
      "timestamp": ISODate("2025-01-10T10:00:02.000Z")
    }
  ],
  "createdAt": ISODate("2025-01-10T10:00:00.000Z"),
  "updatedAt": ISODate("2025-01-10T10:00:02.000Z")
}
```

---

## Rotasi & Load Balancing

Algoritma: **Hash modulo** dari `userUuid`

```ts
const hash = Array.from(userUuid).reduce((acc, char) => acc + char.charCodeAt(0), 0);
const index = hash % totalMongoDBServers;
```

User yang sama **selalu** terhubung ke MongoDB server yang sama, sehingga data konsisten dan query cepat.

Untuk menambah server MongoDB, cukup insert row baru ke `mongodb_data` di PostgreSQL — rotasi otomatis menyesuaikan.

---

## Troubleshooting

### Error: "Tidak ada koneksi MongoDB yang terdaftar"
Pastikan sudah ada minimal 1 row di tabel `mongodb_data`.

### Connection timeout
Cek firewall MongoDB Atlas → whitelist IP server Next.js atau set `0.0.0.0/0` untuk development.

### User data tidak tersimpan
Pastikan `userUuid` valid dan sama setiap request dari user yang sama.
