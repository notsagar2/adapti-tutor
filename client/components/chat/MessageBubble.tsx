// MessageBubble: individual chat message stub.
import type { Message } from '../../types/chat';

export function MessageBubble({ message }: { message: Message }) {
  return <div className="p-2">{message.content}</div>;
}
