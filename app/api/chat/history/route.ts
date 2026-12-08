import { NextRequest, NextResponse } from "next/server";
import {
  getUserConversations,
  getConversation,
  deleteConversation,
} from "@/lib/chat-history";

// GET /api/chat/history?userUuid=xxx
// GET /api/chat/history?userUuid=xxx&conversationId=yyy
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userUuid = searchParams.get("userUuid");
    const conversationId = searchParams.get("conversationId");

    if (!userUuid) {
      return NextResponse.json(
        { error: "Field 'userUuid' wajib diisi." },
        { status: 400 }
      );
    }

    if (conversationId) {
      // Ambil satu conversation
      const conversation = await getConversation(userUuid, conversationId);

      if (!conversation) {
        return NextResponse.json(
          { error: "Conversation tidak ditemukan." },
          { status: 404 }
        );
      }

      return NextResponse.json({ conversation });
    }

    // Ambil semua conversation user
    const conversations = await getUserConversations(userUuid);
    return NextResponse.json({ conversations });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Terjadi kesalahan tidak diketahui.";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// DELETE /api/chat/history?userUuid=xxx&conversationId=yyy
export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userUuid = searchParams.get("userUuid");
    const conversationId = searchParams.get("conversationId");

    if (!userUuid || !conversationId) {
      return NextResponse.json(
        { error: "Field 'userUuid' dan 'conversationId' wajib diisi." },
        { status: 400 }
      );
    }

    const deleted = await deleteConversation(userUuid, conversationId);

    if (!deleted) {
      return NextResponse.json(
        { error: "Conversation tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Terjadi kesalahan tidak diketahui.";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
