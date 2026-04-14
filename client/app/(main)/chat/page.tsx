'use client';

import { Suspense } from 'react';
import ChatExperience from '@/components/chat/ChatExperience';

export default function ChatPage() {
  return (
    <Suspense fallback={<div className="text-on-surface-variant">Loading your session…</div>}>
      <ChatExperience />
    </Suspense>
  );
}
