export interface ChatSession {
  chatId: string;
  workspaceId: string;
  title?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessage {
  messageId: string;
  chatId: string;
  content: string;
  author: {
    role: 'user' | 'assistant' | 'system';
  };
  createdAt?: string;
}
