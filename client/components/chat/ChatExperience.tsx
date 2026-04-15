'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams, useRouter, useParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useStudentStore, type ChatMsg, type PedagogyStyle } from '@/store/useStudentStore';
import { getCourse } from '@/lib/courseData';
import {
  buildGreeting,
  selectStyle,
  styleLabel,
  detectBreakthrough,
  detectMistake,
  summarizeSession,
} from '@/lib/mockTutor';
import { apiClient, tokenStore } from '@/lib/api-client';
import { Badge } from '@/components/ui/Badge';
import SessionSummaryModal from '@/components/chat/SessionSummaryModal';
import {
  IconSend,
  IconSparkle,
  IconStairs,
  IconMirror,
  IconEye,
  IconBrain,
  IconArrowRight,
  IconTarget,
  IconStop,
} from '@/components/ui/Icons';

export default function ChatExperience() {
  const router = useRouter();
  const params = useSearchParams();
  const routeParams = useParams<{ sessionId?: string }>();
  const topicParam = params.get('topic');
  // When the URL is /chat/[sessionId], this picks up the route param and
  // triggers the resume-existing-conversation flow instead of starting fresh.
  const resumeSessionId = routeParams?.sessionId || null;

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
  const [backendSessionId, setBackendSessionId] = useState<string | null>(null);
  const [isThinking, setIsThinking] = useState(false);
  const [draft, setDraft] = useState('');
  const [showSummary, setShowSummary] = useState(false);
  const [focusTopic, setFocusTopic] = useState<string | undefined>();
  const [initError, setInitError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Ensure we have a JWT (auto-register a guest if not).
  const ensureAuth = async (): Promise<void> => {
    if (tokenStore.get()) return;
    const rand = Math.random().toString(36).slice(2, 10);
    const email = `guest_${rand}@adapti.local`;
    const password = `guest_${rand}_pw`;
    const displayName = name || 'Guest Learner';
    const { token } = await apiClient.post<{ token: string }>('/auth/register', {
      email,
      password,
      name: displayName,
    });
    tokenStore.set(token);
  };

  // init session (backend-backed) — handles two flows:
  //   A) /chat/[sessionId]    → RESUME an existing conversation (GET /chat/:id)
  //   B) /chat?topic=...      → START a new one, using backend's openingMessage
  //                             if the student has prior history.
  useEffect(() => {
    if (!topic || sessionId) return;
    let cancelled = false;

    (async () => {
      try {
        await ensureAuth();

        // ---------- FLOW A: resume existing session ----------
        if (resumeSessionId) {
          const { conversation } = await apiClient.get<{
            conversation: {
              _id: string;
              subject: string;
              topic?: string;
              messages: Array<{
                role: 'user' | 'assistant' | 'system';
                content: string;
                pedagogyStyle?: string;
                timestamp: string;
              }>;
            };
          }>(`/chat/${resumeSessionId}`);

          if (cancelled) return;
          setBackendSessionId(conversation._id);

          const localId = startSession(topic.id);
          setSessionId(localId);
          tickStreak();

          // Hydrate local messages from the backend so the chat opens with
          // the full prior transcript, not a new greeting.
          for (const m of conversation.messages) {
            appendMessage(localId, {
              id: 'm_' + Math.random().toString(36).slice(2),
              role: m.role === 'system' ? 'assistant' : m.role,
              content: m.content,
              style: (m.pedagogyStyle as PedagogyStyle) || currentStyle,
              ts: new Date(m.timestamp).getTime(),
            });
          }
          setFocusTopic(topic.subtopics[0]);
          return;
        }

        // ---------- FLOW B: start a new session ----------
        const { sessionId: remoteId, openingMessage } = await apiClient.post<{
          sessionId: string;
          openingMessage?: string | null;
        }>('/chat/start', { subject: course?.title || 'General', topic: topic.title });

        if (cancelled) return;
        setBackendSessionId(remoteId);

        const localId = startSession(topic.id);
        setSessionId(localId);
        tickStreak();

        // If the backend generated a personalized welcome-back, use it.
        // Otherwise fall back to the local mock greeting.
        let greetingContent: string;
        if (openingMessage && openingMessage.trim().length > 0) {
          greetingContent = openingMessage;
        } else {
          const weakSub = weakAreas.find((w) => w.topicId === topic.id)?.patterns[0];
          greetingContent = buildGreeting(name || 'friend', topic, weakSub);
        }

        const msg: ChatMsg = {
          id: 'm_' + Math.random().toString(36).slice(2),
          role: 'assistant',
          content: greetingContent,
          style: currentStyle,
          ts: Date.now(),
          focusTopic: topic.subtopics[0],
        };
        appendMessage(localId, msg);
        setFocusTopic(topic.subtopics[0]);
      } catch (err: any) {
        if (!cancelled) setInitError(err?.message || 'Failed to start session');
      }
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topic?.id, resumeSessionId]);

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

  if (initError) {
    return (
      <div className="p-6 rounded-2xl bg-red-50 text-red-800 text-sm">
        Could not start chat session: {initError}
      </div>
    );
  }

  const send = async (text: string) => {
    if (!sessionId || !backendSessionId || !text.trim() || isThinking) return;
    const userMsg: ChatMsg = {
      id: 'm_' + Math.random().toString(36).slice(2),
      role: 'user',
      content: text,
      ts: Date.now(),
    };
    appendMessage(sessionId, userMsg);
    setDraft('');
    setIsThinking(true);

    // Local UI signals (mood / frustration) — independent of backend reply.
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

    // Optimistic style hint for the spinner; real style comes back from server.
    const optimisticStyle: PedagogyStyle = selectStyle({
      preferredStyle,
      frustrationCount,
      mood,
      recentUserText: text,
      styleEffectiveness,
    });
    setStyle(optimisticStyle);

    try {
      const { message } = await apiClient.post<{
        message: { content: string; pedagogyStyle?: PedagogyStyle };
        pedagogyStyle?: PedagogyStyle;
      }>(`/chat/${backendSessionId}/message`, { content: text });

      const serverStyle = (message.pedagogyStyle || optimisticStyle) as PedagogyStyle;
      setStyle(serverStyle);

      const aiMsg: ChatMsg = {
        id: 'm_' + Math.random().toString(36).slice(2),
        role: 'assistant',
        content: message.content,
        style: serverStyle,
        ts: Date.now(),
        focusTopic: topic.subtopics[0],
      };
      appendMessage(sessionId, aiMsg);
    } catch (err: any) {
      const errMsg: ChatMsg = {
        id: 'm_' + Math.random().toString(36).slice(2),
        role: 'assistant',
        content: `⚠️ Sorry, I hit a snag reaching my brain (${err?.message || 'network error'}). Try once more?`,
        style: optimisticStyle,
        ts: Date.now(),
      };
      appendMessage(sessionId, errMsg);
    } finally {
      setIsThinking(false);
    }
  };

  const onEndSession = async () => {
    if (!sessionId) return;
    if (backendSessionId) {
      try {
        await apiClient.post(`/chat/${backendSessionId}/end`, {});
      } catch {
        // non-fatal — still show the local summary
      }
    }
    const summary = summarizeSession(messages, topic);
    endSession(sessionId, summary);
    setShowSummary(true);
  };

  const userTurns = messages.filter((m) => m.role === 'user').length;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[1fr_340px] gap-6 h-[calc(100vh-8rem)] max-w-7xl mx-auto">
      {/* ——— Main chat ——— */}
      <div className="flex flex-col h-full rounded-[2rem] bg-surface-bright border border-outline-variant/60 shadow-premium overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-7 py-5 border-b border-outline-variant/60 bg-gradient-to-b from-surface-bright to-surface-container-low/30">
          <div className="flex items-center gap-3 min-w-0">
            <div className="shrink-0 w-11 h-11 rounded-2xl bg-luminous-gradient text-white flex items-center justify-center shadow-premium font-bold">
              A
            </div>
            <div className="min-w-0">
              <div className="text-[10px] uppercase tracking-[0.18em] text-on-surface-variant font-semibold">
                {course.title}
              </div>
              <div className="font-headline text-lg font-semibold text-on-surface truncate">
                {topic.title}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <TeachingStyleBadge style={currentStyle} />
            <button
              onClick={onEndSession}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface-container-low border border-outline-variant/70 text-on-surface text-xs font-medium hover:bg-surface-container-high transition"
            >
              <IconStop size={13} /> End session
            </button>
          </div>
        </div>

        {/* Messages */}
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto px-7 py-6 space-y-5 bg-gradient-to-b from-surface-bright via-surface-bright to-surface-container-low/30"
        >
          <AnimatePresence initial={false}>
            {messages.map((m) => (
              <MessageBubble key={m.id} msg={m} studentName={name || 'You'} />
            ))}
          </AnimatePresence>
          {isThinking && <TypingIndicator />}
        </div>

        {/* Composer */}
        <div className="px-7 py-5 border-t border-outline-variant/60 bg-surface-container-low/60">
          <QuickActions onPick={(txt) => send(txt)} disabled={isThinking} />
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(draft);
            }}
            className="mt-4 flex items-center gap-2 p-1.5 pl-5 rounded-full bg-surface-bright border border-outline-variant/70 shadow-sm focus-within:border-primary-fixed-dim focus-within:ring-4 focus-within:ring-primary-fixed/40 transition"
          >
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Ask a question, share your thinking, or say ‘I'm stuck’…"
              className="flex-1 bg-transparent border-0 outline-none text-on-surface placeholder:text-on-surface-variant/70 text-sm py-2.5"
              disabled={isThinking}
            />
            <button
              type="submit"
              disabled={!draft.trim() || isThinking}
              aria-label="Send message"
              className="shrink-0 w-11 h-11 rounded-full bg-luminous-gradient text-white flex items-center justify-center shadow-premium disabled:opacity-40 disabled:shadow-none hover:scale-[1.04] active:scale-95 transition"
            >
              <IconSend size={17} />
            </button>
          </form>
        </div>
      </div>

      {/* ——— Context panel ——— */}
      <div className="hidden xl:flex flex-col gap-5 overflow-y-auto pr-1">
        <ContextCard>
          <PanelHeader
            icon={<IconEye />}
            eyebrow="Context panel"
            title="What Adapti sees"
          />

          <div className="mt-6 space-y-5">
            <PanelRow label="Focusing on">
              <div className="font-medium text-on-surface">
                {focusTopic || topic.subtopics[0]}
              </div>
            </PanelRow>

            <PanelRow label="Current style">
              <Badge tone="primary">{styleLabel(currentStyle)}</Badge>
            </PanelRow>

            <PanelRow label="Student mood">
              <div className="font-medium text-on-surface capitalize">{mood}</div>
            </PanelRow>

            <PanelRow label="Frustration">
              <div className="flex gap-1">
                {[0, 1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className={`h-1.5 w-6 rounded-full transition-colors ${
                      i < frustrationCount
                        ? 'bg-gradient-to-r from-amber-400 to-rose-400'
                        : 'bg-surface-container-high'
                    }`}
                  />
                ))}
              </div>
            </PanelRow>

            <PanelRow label="Turns this session">
              <div className="font-headline text-xl font-semibold text-on-surface tabular-nums">
                {userTurns}
              </div>
            </PanelRow>
          </div>
        </ContextCard>

        <ContextCard>
          <PanelHeader
            icon={<IconSparkle />}
            eyebrow="Subtopics"
            title="In this topic"
          />
          <ul className="mt-5 space-y-1.5">
            {topic.subtopics.map((s) => {
              const active = s === focusTopic;
              return (
                <li key={s}>
                  <button
                    type="button"
                    onClick={() => {
                      if (isThinking || s === focusTopic) return;
                      setFocusTopic(s);
                      send(`Let's switch focus to **${s}** now. Can you guide me through it?`);
                    }}
                    disabled={isThinking}
                    className={`group w-full flex items-center gap-2.5 text-left text-sm px-3 py-2.5 rounded-xl transition-all disabled:opacity-60 ${
                      active
                        ? 'bg-primary-fixed/80 text-on-surface font-medium shadow-sm'
                        : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full transition-colors ${
                        active
                          ? 'bg-primary-container'
                          : 'bg-outline group-hover:bg-primary-container'
                      }`}
                    />
                    <span className="flex-1 truncate">{s}</span>
                    {!active && (
                      <IconArrowRight
                        size={13}
                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                      />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </ContextCard>

        {userTurns >= 4 && (
          <div className="relative overflow-hidden rounded-[2rem] p-6 bg-gradient-to-br from-primary-fixed to-primary-fixed-dim border border-primary-fixed-dim/60 shadow-premium">
            <div className="absolute -right-16 -bottom-16 w-[220px] h-[220px] rounded-full bg-white/40 blur-3xl pointer-events-none" />
            <div className="relative">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/70 text-primary-container text-[10px] font-semibold uppercase tracking-wider">
                <IconTarget size={12} /> Check-in
              </div>
              <div className="mt-3 font-headline text-lg font-semibold text-on-surface">
                Ready for a quick check?
              </div>
              <div className="text-sm text-on-surface-variant mt-1">
                Lock in what you&apos;ve learned with a 3-question quiz.
              </div>
              <button
                onClick={() => router.push(`/quiz?topic=${topic.id}`)}
                className="mt-4 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-on-surface text-surface-bright text-xs font-semibold hover:scale-[1.02] active:scale-95 transition-all"
              >
                Take the quiz <IconArrowRight size={13} />
              </button>
            </div>
          </div>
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
        <div className="w-10 h-10 rounded-2xl bg-luminous-gradient flex items-center justify-center text-white text-sm font-bold flex-shrink-0 shadow-premium ring-1 ring-white/40">
          A
        </div>
      )}
      <div
        className={`max-w-[78%] rounded-[1.5rem] px-5 py-3.5 whitespace-pre-wrap leading-relaxed text-sm ${
          isUser
            ? 'bg-luminous-gradient text-white rounded-br-md shadow-premium'
            : 'bg-surface-bright text-on-surface rounded-bl-md border border-outline-variant/60 shadow-sm'
        }`}
      >
        <div dangerouslySetInnerHTML={{ __html: formatMarkdown(msg.content) }} />
        {!isUser && msg.style && (
          <div className="mt-2.5 pt-2.5 border-t border-outline-variant/50 text-[10px] uppercase tracking-[0.15em] text-on-surface-variant font-semibold">
            {styleLabel(msg.style)}
          </div>
        )}
      </div>
      {isUser && (
        <div className="w-10 h-10 rounded-2xl bg-surface-container-low border border-outline-variant/60 flex items-center justify-center text-on-surface text-sm font-semibold flex-shrink-0">
          {studentName[0]?.toUpperCase() || 'S'}
        </div>
      )}
    </motion.div>
  );
}

function ContextCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-[2rem] bg-surface-bright border border-outline-variant/60 shadow-premium p-6">
      {children}
    </div>
  );
}

function PanelHeader({
  icon,
  eyebrow,
  title,
}: {
  icon: React.ReactNode;
  eyebrow: string;
  title: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="shrink-0 w-10 h-10 rounded-2xl bg-primary-fixed/70 text-primary-container flex items-center justify-center">
        {icon}
      </div>
      <div>
        <div className="text-[10px] uppercase tracking-[0.18em] text-on-surface-variant font-semibold">
          {eyebrow}
        </div>
        <h3 className="font-headline text-lg font-semibold text-on-surface leading-tight mt-0.5">
          {title}
        </h3>
      </div>
    </div>
  );
}

function PanelRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-widest text-on-surface-variant font-medium">
        {label}
      </div>
      <div className="mt-1.5">{children}</div>
    </div>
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
      <div className="w-10 h-10 rounded-2xl bg-luminous-gradient flex items-center justify-center text-white text-sm font-bold shadow-premium ring-1 ring-white/40">
        A
      </div>
      <div className="bg-surface-bright border border-outline-variant/60 rounded-[1.5rem] rounded-bl-md px-5 py-4 flex items-center gap-1.5 shadow-sm">
        <span className="w-1.5 h-1.5 bg-primary-container/60 rounded-full animate-bounce" />
        <span className="w-1.5 h-1.5 bg-primary-container/60 rounded-full animate-bounce [animation-delay:0.15s]" />
        <span className="w-1.5 h-1.5 bg-primary-container/60 rounded-full animate-bounce [animation-delay:0.3s]" />
        <span className="ml-2 text-[11px] font-medium text-on-surface-variant">
          Adapti is thinking…
        </span>
      </div>
    </motion.div>
  );
}

function TeachingStyleBadge({ style }: { style: PedagogyStyle }) {
  const config: Record<
    PedagogyStyle,
    { text: string; icon: React.ReactNode; ring: string; chip: string }
  > = {
    step_by_step: {
      text: 'Step-by-step',
      icon: <IconStairs size={13} />,
      ring: 'border-sky-200',
      chip: 'bg-sky-50 text-sky-700',
    },
    analogy_based: {
      text: 'Analogy',
      icon: <IconMirror size={13} />,
      ring: 'border-amber-200',
      chip: 'bg-amber-50 text-amber-700',
    },
    visual_hint: {
      text: 'Visual',
      icon: <IconEye size={13} />,
      ring: 'border-emerald-200',
      chip: 'bg-emerald-50 text-emerald-700',
    },
    socratic: {
      text: 'Socratic',
      icon: <IconBrain size={13} />,
      ring: 'border-violet-200',
      chip: 'bg-violet-50 text-violet-700',
    },
  };
  const l = config[style];
  return (
    <div
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold border ${l.ring} ${l.chip}`}
    >
      {l.icon}
      {l.text}
    </div>
  );
}

function QuickActions({ onPick, disabled }: { onPick: (t: string) => void; disabled?: boolean }) {
  const actions = [
    { label: 'Smaller hint', text: "I'm stuck — can you give a smaller hint?" },
    { label: 'Show a visual', text: 'Show me a visual' },
    { label: 'Give an example', text: 'Give me an example' },
    { label: 'I got it', text: 'I think I understand now' },
  ];
  return (
    <div className="flex gap-2 flex-wrap">
      {actions.map((a) => (
        <button
          key={a.label}
          onClick={() => onPick(a.text)}
          disabled={disabled}
          className="px-3.5 py-1.5 rounded-full bg-surface-bright border border-outline-variant/70 text-xs font-medium text-on-surface-variant hover:text-on-surface hover:border-primary-fixed-dim hover:bg-primary-fixed/30 disabled:opacity-40 transition-all"
        >
          {a.label}
        </button>
      ))}
    </div>
  );
}
