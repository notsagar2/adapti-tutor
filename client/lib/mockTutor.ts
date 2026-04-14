import type { PedagogyStyle, Mood, ChatMsg } from '@/store/useStudentStore';
import type { Topic } from '@/lib/courseData';

export interface AdaptiveInputs {
  preferredStyle: PedagogyStyle | 'auto';
  frustrationCount: number;
  mood: Mood;
  recentUserText: string;
  styleEffectiveness: Record<PedagogyStyle, { attempts: number; successes: number }>;
}

export function selectStyle(input: AdaptiveInputs): PedagogyStyle {
  if (input.preferredStyle !== 'auto') return input.preferredStyle;

  const scores: Record<PedagogyStyle, number> = {
    step_by_step: 0.5,
    analogy_based: 0.5,
    visual_hint: 0.5,
    socratic: 0.5,
  };

  for (const key of Object.keys(scores) as PedagogyStyle[]) {
    const data = input.styleEffectiveness[key];
    if (data.attempts > 0) scores[key] = data.successes / data.attempts;
  }

  if (input.frustrationCount >= 3) scores.analogy_based *= 1.4;
  if (input.mood === 'confused') scores.step_by_step *= 1.25;
  if (input.mood === 'confident') scores.socratic *= 1.2;

  const t = input.recentUserText.toLowerCase();
  if (/picture|diagram|visual|draw|show/.test(t)) scores.visual_hint *= 1.5;
  if (/why|analog|like what|example/.test(t)) scores.analogy_based *= 1.25;
  if (/step|how do i|walk me/.test(t)) scores.step_by_step *= 1.25;

  return (Object.entries(scores).sort(([, a], [, b]) => b - a)[0][0]) as PedagogyStyle;
}

const STYLE_LABELS: Record<PedagogyStyle, string> = {
  step_by_step: 'Step-by-Step',
  analogy_based: 'Analogy',
  visual_hint: 'Visual Hint',
  socratic: 'Socratic',
};

export function styleLabel(s: PedagogyStyle) {
  return STYLE_LABELS[s];
}

export function detectMistake(text: string): { hasMistake: boolean; pattern?: string } {
  const t = text.toLowerCase().trim();
  if (!t) return { hasMistake: false };
  if (/i don'?t know|idk|no idea|i'?m stuck|confused/.test(t)) return { hasMistake: true, pattern: 'uncertainty' };
  if (/wrong|messed up|gave up/.test(t)) return { hasMistake: true, pattern: 'frustration' };
  if (/\b(minus|plus)\b.*\b(error|wrong)\b/.test(t)) return { hasMistake: true, pattern: 'sign_error' };
  return { hasMistake: false };
}

export function detectBreakthrough(text: string): boolean {
  const t = text.toLowerCase();
  return /(oh!|i get it|makes sense|aha|got it|now i see|understand now)/.test(t);
}

const GREETINGS = [
  (name: string, topic: string) =>
    `Welcome back, ${name}! 👋 Ready to dive into **${topic}**? I've pulled up where we left off.`,
  (name: string, topic: string) =>
    `Hey ${name} — let's unlock **${topic}** today. I'll meet you where your thinking is.`,
];

export function buildGreeting(name: string, topic: Topic, weakSubtopic?: string): string {
  const base = GREETINGS[Math.floor(Math.random() * GREETINGS.length)](name, topic.title);
  if (weakSubtopic) {
    return `${base}\n\nLast time we wobbled a bit on **${weakSubtopic}** — let's start there so it really locks in. What comes to mind when you hear "${weakSubtopic}"?`;
  }
  return `${base}\n\nBefore I explain anything, I'd love to know: what do *you* already think **${topic.title}** is about? No wrong answers — I just want to see where your intuition is.`;
}

export interface TutorResponse {
  content: string;
  style: PedagogyStyle;
  focusTopic: string;
  suggestQuiz: boolean;
}

export function generateTutorResponse(args: {
  userMessage: string;
  topic: Topic;
  style: PedagogyStyle;
  frustrationCount: number;
  turn: number;
  history: ChatMsg[];
}): TutorResponse {
  const { userMessage, topic, style, frustrationCount, turn } = args;

  const breakthrough = detectBreakthrough(userMessage);
  const mistake = detectMistake(userMessage);
  const focusSubtopic = topic.subtopics[Math.min(Math.floor(turn / 2), topic.subtopics.length - 1)];

  let content = '';

  if (breakthrough) {
    content = `🎉 **That's it!** You just connected the dots on **${focusSubtopic}**. Seriously — that little click you just felt? That's understanding forming.\n\nLet me push you one step further: if *${focusSubtopic}* works the way you just described, what do you think happens when we try it on a slightly harder case? Take a guess.`;
    return { content, style, focusTopic: focusSubtopic, suggestQuiz: turn > 5 };
  }

  if (mistake.hasMistake || frustrationCount >= 3) {
    if (style === 'analogy_based') {
      content = `No worries — let's step sideways for a moment. 🌱\n\nImagine **${topic.title}** like learning to ride a bike. At first, the balance feels impossible, right? But your body figures it out *one small correction at a time*.\n\n**${focusSubtopic}** is the same — you don't need to see the whole answer. You just need to feel the next correction. So tell me: what's the *one* thing right now that feels the wobbliest?`;
    } else {
      content = `Totally okay — being stuck is where learning actually happens. 💡\n\nLet's shrink the problem. Forget the whole thing for a sec. Just answer this tiny question about **${focusSubtopic}**: *In your own words, what is it trying to do?*\n\nEven a half-formed guess is gold here.`;
    }
    return { content, style, focusTopic: focusSubtopic, suggestQuiz: false };
  }

  switch (style) {
    case 'step_by_step':
      content = `Great — let's break **${focusSubtopic}** down into micro-steps. 🎯\n\n**Step 1:** First, what's the *input* or starting point here? Before we do anything fancy, what are we actually looking at?\n\nTell me what you see, and I'll nudge you toward Step 2.`;
      break;
    case 'analogy_based':
      content = `Here's a way to *feel* **${focusSubtopic}** before we formalize it. 🧠\n\nThink of it like a **recipe**: you have ingredients (the inputs), a process (the rules), and a result (the output). The trick is that the *process* follows a pattern you've already seen before.\n\nCan you think of something from daily life that works the same way? Even a silly example helps.`;
      break;
    case 'visual_hint':
      content = `Let's *picture* **${focusSubtopic}**. 🖼️\n\n\`\`\`\n  [ input ]\n     |\n     v\n  [ process ]  <-- this is where the magic lives\n     |\n     v\n  [ output ]\n\`\`\`\n\nLook at that middle box. Right now, what do you imagine is happening inside? Don't worry about being "right" — just describe the picture in your head.`;
      break;
    case 'socratic':
      content = `Before I say anything, I want to hear your thinking on **${focusSubtopic}**. 🤔\n\n- What do you *already* know about it?\n- What part feels clear?\n- What part feels murky?\n\nYour answer tells me exactly where to meet you.`;
      break;
  }

  return { content, style, focusTopic: focusSubtopic, suggestQuiz: turn >= 6 };
}

export function summarizeSession(messages: ChatMsg[], topic: Topic): string {
  const userMessages = messages.filter((m) => m.role === 'user').length;
  return `Explored **${topic.title}** across ${userMessages} student turns. Focused areas: ${topic.subtopics.slice(0, 2).join(', ')}. Keep the momentum — next session we'll push deeper.`;
}
