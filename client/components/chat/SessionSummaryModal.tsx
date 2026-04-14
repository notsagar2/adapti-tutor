'use client';

import Link from 'next/link';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import type { ChatMsg } from '@/store/useStudentStore';
import type { Topic } from '@/lib/courseData';

export default function SessionSummaryModal({
  open,
  onClose,
  topic,
  messages,
}: {
  open: boolean;
  onClose: () => void;
  topic: Topic;
  messages: ChatMsg[];
}) {
  const userTurns = messages.filter((m) => m.role === 'user').length;
  const stylesUsed = Array.from(
    new Set(messages.filter((m) => m.role === 'assistant' && m.style).map((m) => m.style!))
  );

  return (
    <Modal open={open} onClose={onClose} title="Session Summary">
      <div className="space-y-5">
        <div className="bg-luminous-gradient text-white rounded-2xl p-5">
          <div className="text-sm opacity-90">Today you explored</div>
          <div className="font-headline text-2xl font-bold">{topic.title}</div>
        </div>

        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="bg-surface-container-low p-4 rounded-2xl">
            <div className="text-2xl font-bold text-on-surface">{userTurns}</div>
            <div className="text-xs text-on-surface-variant">Your turns</div>
          </div>
          <div className="bg-surface-container-low p-4 rounded-2xl">
            <div className="text-2xl font-bold text-on-surface">{messages.length}</div>
            <div className="text-xs text-on-surface-variant">Total msgs</div>
          </div>
          <div className="bg-surface-container-low p-4 rounded-2xl">
            <div className="text-2xl font-bold text-on-surface">{stylesUsed.length}</div>
            <div className="text-xs text-on-surface-variant">Styles used</div>
          </div>
        </div>

        <div>
          <div className="text-xs uppercase tracking-wider text-on-surface-variant mb-2">
            Styles Adapti tried
          </div>
          <div className="flex gap-2 flex-wrap">
            {stylesUsed.length === 0 && (
              <span className="text-sm text-on-surface-variant">None recorded yet.</span>
            )}
            {stylesUsed.map((s) => (
              <Badge key={s} tone="primary">
                {s.replace('_', ' ')}
              </Badge>
            ))}
          </div>
        </div>

        <div className="text-sm text-on-surface-variant leading-relaxed">
          Nice work. Your progress has been saved and Adapti updated your profile. Next up, try a
          quick quiz to lock this in — or pick the next topic on your roadmap.
        </div>

        <div className="flex gap-3 pt-2">
          <Link href={`/quiz?topic=${topic.id}`} className="flex-1">
            <Button className="w-full">Take the Quiz →</Button>
          </Link>
          <Button variant="outline" onClick={onClose}>
            Back to dashboard
          </Button>
        </div>
      </div>
    </Modal>
  );
}
