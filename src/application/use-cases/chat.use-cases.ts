import { IChatRepository } from '@/domain/repositories/chat.repository';

export class ChatUseCases {
  constructor(private readonly chatRepo: IChatRepository) {}

  async createSession(workspaceId: string) {
    return this.chatRepo.createSession(workspaceId);
  }

  async getMessages(workspaceId: string, chatId: string) {
    return this.chatRepo.getMessages(workspaceId, chatId);
  }

  async askQuestion(
    workspaceId: string,
    chatId: string,
    question: string,
    onDelta?: (chunk: string) => void,
  ) {
    return this.chatRepo.askQuestion(workspaceId, chatId, question, onDelta);
  }
}
