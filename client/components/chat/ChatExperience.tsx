'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useStudentStore, type ChatMsg, type PedagogyStyle } from '@/store/useStudentStore';
import { getCourse } from '@/lib/courseData';
import {
  buildGreeting,
  generateTutorResponse,
  selectStyle,
  styleLabel,
  detectBreakthrough,
  detectMistake,
  summarizeSession,
} from '@/lib/mockTutor';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import SessionSummaryModal from '@/components/chat/SessionSummaryModal';

export default function ChatExperience() {
  const router = useRouter();
  const params = useSearchParams();
  const topicParam = params.get('topic');

  const {
    name,
    courseKey,
    sessions,
    currentSessionId,
    startSession,
    appendMessage,
    endSession,
    recordBreakthrough,
    recordMistake,
    preferredStyle,
    styleEffectiveness,
    currentStyle,
    setStyle,
    mood,
    setMood,
    frustrationCount,
    bumpFrustration,
    resetFrustration,
    weakAreas,
    tickStreak,
  } = useStudentStore();

  const course = getCourse(courseKey);
  const topic = useMemo(() => {
    if (!course) return undefined;
    return course.topics.find((t) => t.id === topicParam) || course.topics[0];
  }, [course, topicParam]);

  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isThinking, setIsThinking] = useState(false);
  const [draft, setDraft] = useState('');
  const [showSummary, setShowSummary] = useState(false);
  const [focusTopic, setFocusTopic] = useState<string | undefined>();
  const scrollRef = useRef<HTMLDivElement>(null);

  // init session
  useEffect(() => {
    if (!topic || sessionId) return;
    const id = startSession(topic.id);
    setSessionId(id);
    tickStreak();
    const weakSub = weakAreas.find((w) => w.topicId === topic.id)?.patterns[0];
    const greeting = buildGreeting(name || 'friend', topic, weakSub);
    setTimeout(() => {
      const msg: ChatMsg = {
        id: 'm_' + Math.random().toString(36).slice(2),
        role: 'assistant',
        content: greeting,
        style: currentStyle,
        ts: Date.now(),
        focusTopic: topic.subtopics[0],
      };
      appendMessage(id, msg);
      setFocusTopic(topic.subtopics[0]);
    }, 400);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topic?.id]);

  const session = sessions.find((s) => s.id === sessionId);
  const messages = session?.messages ?? [];

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages.length, isThinking]);

  if (!course || !topic) {
    return (
      <div className="text-on-surface-variant">
        No course selected. Please complete onboarding first.
      </div>
    );
  }

  const send = async (text: string) => {
    if (!sessionId || !text.trim() || isThinking) return;
    const userMsg: ChatMsg = {
      id: 'm_' + Math.random().toString(36).slice(2),
      role: 'user',
      content: text,
      ts: Date.now(),
    };
    appendMessage(sessionId, userMsg);
    setDraft('');
    setIsThinking(true);

    // Emotional / mistake detection
    const mistake = detectMistake(text);
    const breakthrough = detectBreakthrough(text);
    if (breakthrough) {
      recordBreakthrough(sessionId, topic.id);
      setMood('confident');
      resetFrustration();
    } else if (mistake.hasMistake) {
      recordMistake(sessionId, topic.id, mistake.pattern || 'uncertainty');
      bumpFrustration();
      setMood(frustrationCount >= 2 ? 'frustrated' : 'confused');
    } else {
      setMood('neutral');
    }

    // Select adaptive style
    const chosen: PedagogyStyle = selectStyle({
      preferredStyle,
      frustrationCount,
      mood,
      recentUserText: text,
      styleEffectiveness,
    });
    setStyle(chosen);

    // Simulate latency
    await new Promise((r) => setTimeout(r, 800 + Math.random() * 600));

    const res = generateTutorResponse({
      userMessage: text,
      topic,
      style: chosen,
      frustrationCount,
      turn: messages.filter((m) => m.role === 'user').length + 1,
      history: messages,
    });

    const aiMsg: ChatMsg = {
      id: 'm_' + Math.random().toString(36).slice(2),
      role: 'assistant',
      content: res.content,
      style: chosen,
      ts: Date.now(),
      focusTopic: res.focusTopic,
    };
    appendMessage(sessionId, aiMsg);
    setFocusTopic(res.focusTopic);
    setIsThinking(false);
  };

  const onEndSession = () => {
    if (!sessionId) return;
    const summary = summarizeSession(messages, topic);
    endSession(sessionId, summary);
    setShowSummary(true);
  };

  const userTurns = messages.filter((m) => m.role === 'user').length;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[1fr_340px] gap-6 h-[calc(100vh-8rem)]">
      {/* Main chat */}
      <Card className="flex flex-col p-0 overflow-hidden h-full">
        <div className="flex items-center justify-between px-6 py-4 border-b border-outline-variant/40">
          <div>
            <div className="text-xs text-on-surface-variant uppercase tracking-wider">
              {course.title}
            </div>
            <div className="font-headline text-lg font-bold text-on-surface">{topic.title}</div>
          </div>
          <div className="flex items-center gap-2">
            <TeachingStyleBadge style={currentStyle} />
            <button
              onClick={onEndSession}
              className="px-4 py-2 rounded-full bg-surface-container-high text-on-surface text-sm hover:bg-surface-container-highest transition"
            >
              End session
            </button>
          </div>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto px-6 py-6 space-y-4">
          <AnimatePresence initial={false}>
            {messages.map((m) => (
              <MessageBubble key={m.id} msg={m} studentName={name || 'You'} />
            ))}
          </AnimatePresence>
          {isThinking && <TypingIndicator />}
        </div>

        <div className="px-6 py-4 border-t border-outline-variant/40 bg-surface-container-low">
          <QuickActions onPick={(txt) => send(txt)} disabled={isThinking} />
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(draft);
            }}
            className="mt-3 flex items-center gap-2"
          >
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Ask a question, share your thinking, or say 'I'm stuck'…"
              className="flex-1 px-5 py-3.5 rounded-full bg-surface-container-lowest border border-outline-variant focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary text-on-surface"
              disabled={isThinking}
            />
            <button
              type="submit"
              disabled={!draft.trim() || isThinking}
              className="px-6 py-3.5 rounded-full bg-luminous-gradient text-white font-medium shadow-md hover:shadow-lg disabled:opacity-40 transition"
            >
              Send
            </button>
          </form>
        </div>
      </Card>

      {/* Context panel */}
      <div className="hidden xl:flex flex-col gap-4 overflow-y-auto">
        <Card>
          <div className="text-xs uppercase tracking-wider text-on-surface-variant">
            Context Panel
          </div>
          <div className="font-headline text-lg font-bold text-on-surface mt-1">What Adapti sees</div>

          <div className="mt-5 space-y-4">
            <div>
              <div className="text-xs text-on-surface-variant">Focusing on</div>
              <div className="font-medium text-on-surface mt-0.5">
                {focusTopic || topic.subtopics[0]}
              </div>
            </div>
            <div>
              <div className="text-xs text-on-surface-variant">Current style</div>
              <div className="mt-1">
                <Badge tone="primary">{styleLabel(currentStyle)}</Badge>
              </div>
            </div>
            <div>
              <div className="text-xs text-on-surface-variant">Student mood</div>
              <div className="font-medium text-on-surface mt-0.5 capitalize">{mood}</div>
            </div>
            <div>
              <div className="text-xs text-on-surface-variant">Frustration</div>
              <div className="flex gap-1 mt-1">
                {[0, 1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className={`w-5 h-1.5 rounded-full ${
                      i < frustrationCount ? 'bg-red-400' : 'bg-surface-container-high'
                    }`}
                  />
                ))}
              </div>
            </div>
            <div>
              <div className="text-xs text-on-surface-variant">Turns this session</div>
              <div className="font-medium text-on-surface mt-0.5">{userTurns}</div>
            </div>
          </div>
        </Card>

        <Card>
          <div className="text-xs uppercase tracking-wider text-on-surface-variant">Subtopics</div>
          <div className="font-headline font-bold text-on-surface mt-1">In this topic</div>
          <ul className="mt-3 space-y-2">
            {topic.subtopics.map((s) => (
              <li
                key={s}
                className={`text-sm px-3 py-2 rounded-xl ${
                  s === focusTopic
                    ? 'bg-primary-fixed text-primary-container font-medium'
                    : 'text-on-surface-variant'
                }`}
              >
                {s}
              </li>
            ))}
          </ul>
        </Card>

        {userTurns >= 4 && (
          <Card className="bg-accent-gradient/30">
            <div className="font-headline font-bold text-on-surface">Ready for a quick check?</div>
            <div className="text-sm text-on-surface-variant mt-1">
              Lock in what you've learned with a 3-question quiz.
            </div>
            <button
              onClick={() => router.push(`/quiz?topic=${topic.id}`)}
              className="mt-3 px-4 py-2 rounded-full bg-white text-primary font-medium text-sm shadow hover:shadow-md transition"
            >
              Take the quiz →
            </button>
          </Card>
        )}
      </div>

      <SessionSummaryModal
        open={showSummary}
        onClose={() => {
          setShowSummary(false);
          router.push('/dashboard');
        }}
        topic={topic}
        messages={messages}
      />
    </div>
  );
}

function MessageBubble({ msg, studentName }: { msg: ChatMsg; studentName: string }) {
  const isUser = msg.role === 'user';
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
    >
      {!isUser && (
        <div className="w-9 h-9 rounded-2xl bg-luminous-gradient flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
          A
        </div>
      )}
      <div
        className={`max-w-[78%] rounded-[1.5rem] px-5 py-3 whitespace-pre-wrap leading-relaxed text-sm ${
          isUser
            ? 'bg-luminous-gradient text-white rounded-br-md shadow-md'
            : 'bg-surface-container text-on-surface rounded-bl-md'
        }`}
      >
        <div dangerouslySetInnerHTML={{ __html: formatMarkdown(msg.content) }} />
        {!isUser && msg.style && (
          <div className="mt-2 text-[10px] uppercase tracking-wider text-on-surface-variant">
            {styleLabel(msg.style)}
          </div>
        )}
      </div>
      {isUser && (
        <div className="w-9 h-9 rounded-2xl bg-surface-container-high flex items-center justify-center text-on-surface text-sm font-bold flex-shrink-0">
          {studentName[0]?.toUpperCase() || 'S'}
        </div>
      )}
    </motion.div>
  );
}

function formatMarkdown(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/```([\s\S]*?)```/g, '<pre class="bg-black/10 rounded-xl p-3 text-xs font-mono my-2 whitespace-pre-wrap">$1</pre>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code class="bg-black/10 px-1 rounded">$1</code>')
    .replace(/\n/g, '<br/>');
}

function TypingIndicator() {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3">
      <div className="w-9 h-9 rounded-2xl bg-luminous-gradient flex items-center justify-center text-white text-sm font-bold">
        A
      </div>
      <div className="bg-surface-container rounded-[1.5rem] rounded-bl-md px-5 py-4 flex gap-1">
        <span className="w-2 h-2 bg-on-surface-variant rounded-full animate-bounce" />
        <span className="w-2 h-2 bg-on-surface-variant rounded-full animate-bounce [animation-delay:0.15s]" />
        <span className="w-2 h-2 bg-on-surface-variant rounded-full animate-bounce [animation-delay:0.3s]" />
      </div>
    </motion.div>
  );
}

function TeachingStyleBadge({ style }: { style: PedagogyStyle }) {
  const labels: Record<PedagogyStyle, { text: string; tone: string }> = {
    step_by_step: { text: '🪜 Step-by-step', tone: 'bg-sky-100 text-sky-800' },
    analogy_based: { text: '🪞 Analogy', tone: 'bg-amber-100 text-amber-800' },
    visual_hint: { text: '🖼️ Visual', tone: 'bg-emerald-100 text-emerald-800' },
    socratic: { text: '🤔 Socratic', tone: 'bg-violet-100 text-violet-800' },
  };
  const l = labels[style];
  return (
    <div className={`px-3 py-1.5 rounded-full text-xs font-medium ${l.tone}`}>
      {l.text}
    </div>
  );
}

function QuickActions({ onPick, disabled }: { onPick: (t: string) => void; disabled?: boolean }) {
  const actions = [
    "I'm stuck — can you give a smaller hint?",
    'Show me a visual',
    'Give me an example',
    "I think I understand now",
  ];
  return (
    <div className="flex gap-2 flex-wrap">
      {actions.map((a) => (
        <button
          key={a}
          onClick={() => onPick(a)}
          disabled={disabled}
          className="px-3 py-1.5 rounded-full bg-surface-container-high text-xs text-on-surface hover:bg-surface-container-highest disabled:opacity-40 transition"
        >
          {a}
        </button>
      ))}
    </div>
  );
}
