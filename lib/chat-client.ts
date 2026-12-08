import { ModelId } from "@/lib/chat-data";

export interface ClientChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface ChatResponse {
  content: string;
  providerName: string;
}

export interface SendChatOptions {
  messages: ClientChatMessage[];
  modelId: ModelId;
  userUuid: string;
  conversationId: string;
  conversationTitle?: string;
}

export async function sendChatToAPI(options: SendChatOptions): Promise<ChatResponse> {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(options),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error ?? "Request gagal.");
  }

  const data = await response.json();
  return { content: data.content, providerName: data.providerName };
}

export async function getChatHistory(
  userUuid: string,
  conversationId?: string
): Promise<any> {
  const params = new URLSearchParams({ userUuid });
  if (conversationId) {
    params.append("conversationId", conversationId);
  }

  const response = await fetch(`/api/chat/history?${params}`);

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error ?? "Request gagal.");
  }

  return await response.json();
}

export async function deleteChatConversation(
  userUuid: string,
  conversationId: string
): Promise<void> {
  const params = new URLSearchParams({ userUuid, conversationId });

  const response = await fetch(`/api/chat/history?${params}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error ?? "Request gagal.");
  }
}
