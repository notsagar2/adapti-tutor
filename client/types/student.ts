// Student-related types shared across the client.
export interface WeakArea {
  topic: string;
  severity: 'mild' | 'moderate' | 'severe';
  mistakePatterns: string[];
  occurrenceCount: number;
}

export interface TopicMastery {
  topic: string;
  masteryLevel: number;
  lastAssessed: Date;
  evidenceCount: number;
}

export interface StyleStats {
  attempts: number;
  successes: number;
}

export type PedagogyStyle = 'step_by_step' | 'analogy_based' | 'visual_hint' | 'auto';
export type StudentMood = 'confident' | 'neutral' | 'frustrated' | 'confused';

export interface StudentProfile {
  userId: string;
  topicsMastered: TopicMastery[];
  weakAreas: WeakArea[];
  preferredStyle: PedagogyStyle;
  styleEffectiveness: Record<PedagogyStyle, StyleStats>;
  currentMood: StudentMood;
  frustrationCount: number;
}
