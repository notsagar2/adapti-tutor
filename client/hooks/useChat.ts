// useChat: drives a live tutoring session backed by /api/chat.
'use client';
import { useCallback, useEffect, useState } from 'react';
import { apiClient } from '../lib/api-client';
import type { Message } from '../types/chat';
import type { PedagogyStyle } from '../types/student';

interface ServerMessage {
  id?: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string | Date;
  pedagogyStyle?: PedagogyStyle;
}

const normalize = (m: ServerMessage): Message => ({
  id: m.id || crypto.randomUUID(),
  role: m.role === 'system' ? 'assistant' : m.role,
  content: m.content,
  timestamp: new Date(m.timestamp),
  pedagogyStyle: m.pedagogyStyle,
});

export const useChat = (sessionId: string | null) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!sessionId) return;
    let cancelled = false;
    (async () => {
      try {
        const { conversation } = await apiClient.get<{
          conversation: { messages: ServerMessage[] };
        }>(`/chat/${sessionId}`);
        if (!cancelled) setMessages(conversation.messages.map(normalize));
      } catch (err: any) {
        if (!cancelled) setError(err.message || 'Failed to load session');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [sessionId]);

  const sendMessage = useCallback(
    async (content: string) => {
      if (!sessionId) {
        setError('No active session');
        return;
      }
      setIsLoading(true);
      setError(null);

      const userMessage: Message = {
        id: crypto.randomUUID(),
        role: 'user',
        content,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, userMessage]);

      try {
        const { message } = await apiClient.post<{ message: ServerMessage }>(
          `/chat/${sessionId}/message`,
          { content }
        );
        setMessages((prev) => [...prev, normalize(message)]);
      } catch (err: any) {
        setError(err.message || 'Failed to send message');
        setMessages((prev) => prev.filter((m) => m.id !== userMessage.id));
      } finally {
        setIsLoading(false);
      }
    },
    [sessionId]
  );

  const endSession = useCallback(async () => {
    if (!sessionId) return;
    try {
      await apiClient.post(`/chat/${sessionId}/end`, {});
    } catch (err: any) {
      setError(err.message || 'Failed to end session');
    }
  }, [sessionId]);

  return { messages, isLoading, error, sendMessage, endSession };
};

export const startChatSession = async (
  subject: string,
  topic?: string
): Promise<string> => {
  const { sessionId } = await apiClient.post<{ sessionId: string }>(`/chat/start`, {
    subject,
    topic,
  });
  return sessionId;
};
