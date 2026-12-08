import { NextRequest, NextResponse } from "next/server";
import { sendChatMessage, ChatMessage } from "@/lib/chat-ai";
import { ModelId } from "@/lib/chat-data";
import { saveMessageToHistory } from "@/lib/chat-history";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const messages: ChatMessage[] = body.messages;
    const modelId: ModelId = body.modelId ?? "omni";
    const userUuid: string = body.userUuid;
    const conversationId: string = body.conversationId;
    const conversationTitle: string = body.conversationTitle ?? "New Chat";

    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: "Field 'messages' wajib diisi dan tidak boleh kosong." },
        { status: 400 }
      );
    }

    if (!userUuid || !conversationId) {
      return NextResponse.json(
        { error: "Field 'userUuid' dan 'conversationId' wajib diisi." },
        { status: 400 }
      );
    }

    // Ambil pesan terakhir dari user
    const lastUserMessage = messages[messages.length - 1];

    // Simpan pesan user ke MongoDB
    await saveMessageToHistory(
      userUuid,
      conversationId,
      {
        role: "user",
        content: lastUserMessage.content,
        timestamp: new Date(),
      },
      modelId,
      conversationTitle
    );

    // Kirim ke AI provider
    const result = await sendChatMessage(messages, modelId);

    // Simpan response AI ke MongoDB
    await saveMessageToHistory(
      userUuid,
      conversationId,
      {
        role: "assistant",
        content: result.content,
        timestamp: new Date(),
      },
      modelId,
      conversationTitle
    );

    return NextResponse.json({ content: result.content, providerName: result.providerName });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Terjadi kesalahan tidak diketahui.";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
