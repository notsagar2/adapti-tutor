// MessageInput: text input with send button stub.
'use client';
import { useState } from 'react';

export function MessageInput({ onSend }: { onSend?: (value: string) => void }) {
  const [value, setValue] = useState('');
  return (
    <div className="flex gap-2 p-2">
      <input
        className="flex-1 border rounded px-2 py-1"
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
      <button onClick={() => onSend?.(value)}>Send</button>
    </div>
  );
}
