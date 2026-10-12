import { ChatMessage, ChatSession } from '../entities/chat.entity';

export interface IChatRepository {
  createSession(workspaceId: string): Promise<ChatSession>;
  getMessages(workspaceId: string, chatId: string): Promise<ChatMessage[]>;
  askQuestion(
    workspaceId: string,
    chatId: string,
    question: string,
    onDelta?: (chunk: string) => void,
  ): Promise<ChatMessage>;
}
