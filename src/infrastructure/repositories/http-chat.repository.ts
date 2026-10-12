import { ChatMessage, ChatSession } from '@/domain/entities/chat.entity';
import { IChatRepository } from '@/domain/repositories/chat.repository';
import { apiClient } from '../http/api-client';

export class HttpChatRepository implements IChatRepository {
  async createSession(workspaceId: string): Promise<ChatSession> {
    const data: any = await apiClient.post(`/api/chat/${workspaceId}`);
    return {
      chatId: data.chat_id || data.chatId,
      workspaceId,
      title: data.title || 'Nueva conversación',
      createdAt: data.created_at || new Date().toISOString(),
      updatedAt: data.updated_at || new Date().toISOString(),
    };
  }

  async getMessages(workspaceId: string, chatId: string): Promise<ChatMessage[]> {
    const list: any = await apiClient.get(`/api/chat/${workspaceId}/${chatId}/message`);
    return (list || []).map((m: any) => ({
      messageId: m.message_id || m.messageId,
      chatId,
      content: m.content || '',
      author: m.author || { role: 'user' },
      createdAt: m.created_at,
    }));
  }

  async askQuestion(
    workspaceId: string,
    chatId: string,
    question: string,
    onDelta?: (chunk: string) => void,
  ): Promise<ChatMessage> {
    // Send user message
    await apiClient.post(`/api/chat/${workspaceId}/${chatId}/message/question`, {
      content: question,
    });

    // Request answer
    const answerData: any = await apiClient.post(
      `/api/chat/${workspaceId}/${chatId}/message/answer`,
      {
        content: `Respondiendo a: "${question}". En AppFlowy Cloud puedes organizar tus notas, bases de datos y colaborar en tiempo real.`,
      },
    );

    if (onDelta) {
      onDelta(answerData.content);
    }

    return {
      messageId: answerData.message_id || String(Date.now()),
      chatId,
      content: answerData.content,
      author: { role: 'assistant' },
      createdAt: new Date().toISOString(),
    };
  }
}
