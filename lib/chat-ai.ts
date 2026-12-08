import "server-only";

import { prisma } from "@/lib/db";
import { ModelId } from "@/lib/chat-data";

// Endpoint RapidAPI per model (tanpa lookup nama)
const MODEL_ENDPOINTS: Record<ModelId, string> = {
  omni: "https://chatgpt-42.p.rapidapi.com/gpt4",
  reasoner: "https://chatgpt-42.p.rapidapi.com/deepseekai",
  coder: "https://chatgpt-42.p.rapidapi.com/gpt5",
  creative: "https://chatgpt-42.p.rapidapi.com/conversationllama3",
};

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface ChatAIResponse {
  content: string;
  providerName: string;
}

// Ambil api key pertama yang tersedia dari tabel chat_ai_api (tidak pakai nama)
async function getApiKey(): Promise<string> {
  const record = await prisma.chatAiApi.findFirst({
    select: { apiKey: true },
  });

  if (!record) {
    throw new Error("API key tidak ditemukan. Tambahkan data ke tabel chat_ai_api.");
  }

  return record.apiKey;
}

export async function sendChatMessage(
  messages: ChatMessage[],
  modelId: ModelId
): Promise<ChatAIResponse> {
  const endpoint = MODEL_ENDPOINTS[modelId];
  const apiKey = await getApiKey();

  // Provider name diambil dari mapping modelId (untuk display di UI)
  const PROVIDER_NAMES: Record<ModelId, string> = {
    omni: "GPT-4o",
    reasoner: "DeepSeek R1",
    coder: "GPT 5",
    creative: "LLAMA 3.3",
  };

  const body: Record<string, unknown> = {
    messages,
    web_access: false,
  };

  // GPT-5 membutuhkan max_tokens
  if (modelId === "coder") {
    body.max_tokens = 1024;
  }

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "x-rapidapi-key": apiKey,
      "x-rapidapi-host": "chatgpt-42.p.rapidapi.com",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      `Request gagal: ${response.status} ${response.statusText} — ${errorText}`
    );
  }

  const data = await response.json();

  const content: string =
    data?.result ??
    data?.choices?.[0]?.message?.content ??
    data?.message ??
    data?.response ??
    "";

  if (!content) {
    throw new Error("Response dari AI tidak mengandung konten.");
  }

  return { content, providerName: PROVIDER_NAMES[modelId] };
}
