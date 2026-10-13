'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, X, Send, Bot, User as UserIcon, RefreshCw } from 'lucide-react';
import { useUiStore } from '@/presentation/stores/ui.store';
import { useWorkspaceStore } from '@/presentation/stores/workspace.store';
import { container } from '@/infrastructure/container';
import { ChatMessage } from '@/domain/entities/chat.entity';
import { Button } from '../ui/button';

export function AiChatPanel() {
  const { isAiChatOpen, toggleAiChat } = useUiStore();
  const { activeWorkspace } = useWorkspaceStore();

  const [chatId, setChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      messageId: 'welcome',
      chatId: 'default',
      content:
        '¡Hola! Soy tu asistente de IA en OpenWorkspace. Puedo responder preguntas sobre tus documentos, resumir notas o ayudarte a redactar contenido.',
      author: { role: 'assistant' },
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize chat session
  useEffect(() => {
    if (isAiChatOpen && activeWorkspace && !chatId) {
      container.chat
        .createSession(activeWorkspace.workspaceId)
        .then((session) => setChatId(session.chatId))
        .catch(() => setChatId('temp-chat-id'));
    }
  }, [isAiChatOpen, activeWorkspace, chatId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (!isAiChatOpen) return null;

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() || isLoading || !activeWorkspace) return;

    const userMessage: ChatMessage = {
      messageId: String(Date.now()),
      chatId: chatId || 'default',
      content: inputText.trim(),
      author: { role: 'user' },
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);

    try {
      const response = await container.chat.askQuestion(
        activeWorkspace.workspaceId,
        chatId || 'default',
        userMessage.content,
      );

      setMessages((prev) => [...prev, response]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          messageId: String(Date.now()),
          chatId: chatId || 'default',
          content:
            'Tu backend en NestJS ha recibido la consulta. Puedes configurar tu clave de OpenAI en el archivo `.env` del backend para habilitar respuestas completas del modelo.',
          author: { role: 'assistant' },
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <aside className="w-80 h-screen bg-white dark:bg-[#1a202c] border-l border-[#1F232918] dark:border-[#384967] flex flex-col z-20 shadow-xl shrink-0 animate-in slide-in-from-right duration-200">
      {/* Header */}
      <div className="p-3.5 border-b border-[#1F232914] dark:border-[#384967] flex items-center justify-between bg-[#F7F8FC] dark:bg-[#232b38]">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-[#00bcf0] text-white rounded-lg shadow-sm">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-[#333333] dark:text-[#e2e9f2]">
              Asistente con IA
            </h3>
            <p className="text-[10px] text-[#828282] dark:text-[#87a0bf]">OpenWorkspace Smart Chat</p>
          </div>
        </div>

        <button
          onClick={toggleAiChat}
          className="p-1 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-[#1F23290D] dark:hover:bg-[#2b394c] transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Message History */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-3.5">
        {messages.map((m) => {
          const isUser = m.author.role === 'user';
          return (
            <div
              key={m.messageId}
              className={`flex gap-2.5 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
            >
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-xs font-bold ${
                  isUser
                    ? 'bg-gray-800 text-white dark:bg-gray-700'
                    : 'bg-[#00bcf0] text-white'
                }`}
              >
                {isUser ? <UserIcon className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
              </div>

              <div
                className={`text-xs p-3 rounded-xl max-w-[82%] leading-relaxed ${
                  isUser
                    ? 'bg-[#00bcf0] text-white rounded-tr-none shadow-xs'
                    : 'bg-[#F7F8FC] dark:bg-[#232b38] text-[#333333] dark:text-[#e2e9f2] rounded-tl-none border border-[#1F232914] dark:border-[#384967]'
                }`}
              >
                {m.content}
              </div>
            </div>
          );
        })}

        {isLoading && (
          <div className="flex gap-2.5">
            <div className="w-6 h-6 rounded-full bg-brand-600 text-white flex items-center justify-center text-xs">
              <Bot className="w-3.5 h-3.5 animate-spin" />
            </div>
            <div className="bg-gray-100 dark:bg-gray-800 text-gray-500 text-xs p-3 rounded-xl rounded-tl-none flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-bounce" />
              <span className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-bounce delay-100" />
              <span className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-bounce delay-200" />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Form */}
      <form onSubmit={handleSend} className="p-3 border-t border-gray-200 dark:border-gray-800 flex gap-2">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Pregúntale algo a la IA..."
          className="flex-1 text-xs bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 outline-none focus:ring-1 focus:ring-brand-500 text-gray-900 dark:text-gray-100"
        />
        <Button
          type="submit"
          size="sm"
          disabled={!inputText.trim() || isLoading}
          className="p-2"
        >
          <Send className="w-3.5 h-3.5" />
        </Button>
      </form>
    </aside>
  );
}
