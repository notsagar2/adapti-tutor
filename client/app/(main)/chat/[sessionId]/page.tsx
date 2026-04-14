'use client';

import { Suspense } from 'react';
import ChatExperience from '@/components/chat/ChatExperience';

export default function ChatSessionPage() {
  return (
    <Suspense fallback={<div className="text-on-surface-variant">Loading…</div>}>
      <ChatExperience />
    </Suspense>
  );
}
