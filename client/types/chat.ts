// Chat/conversation types shared across the client.
import type { PedagogyStyle } from './student';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  pedagogyStyle?: PedagogyStyle;
}

export interface Conversation {
  id: string;
  subject: string;
  topic?: string;
  messages: Message[];
  isActive: boolean;
}
