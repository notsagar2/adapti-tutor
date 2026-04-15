// useProgress: pulls analytics + weak areas from the backend.
'use client';
import { useCallback, useEffect, useState } from 'react';
import { apiClient } from '../lib/api-client';

export interface TopicMastery {
  topic: string;
  masteryLevel: number;
  evidenceCount: number;
  lastAssessed?: string;
}

export interface WeakArea {
  topic: string;
  severity: 'mild' | 'moderate' | 'severe';
  mistakePatterns: string[];
  occurrenceCount: number;
  firstIdentified?: string;
  lastSeen?: string;
}

export interface StyleStats {
  attempts: number;
  successes: number;
}

export interface Analytics {
  proficiencyLevel: 'beginner' | 'intermediate' | 'advanced';
  totalSessions: number;
  totalMessages: number;
  streakDays: number;
  currentMood: string;
  frustrationCount: number;
  preferredStyle: string;
  masteredCount: number;
  fullyMastered: number;
  weakCount: number;
  avgMastery: number;
  topicsMastered: TopicMastery[];
  weakAreas: WeakArea[];
  styleEffectiveness: Record<string, StyleStats>;
}

export function useProgress() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const a = await apiClient.get<Analytics>('/profile/analytics');
      setAnalytics(a);
    } catch (err: any) {
      setError(err.message || 'Failed to load progress');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return {
    analytics,
    weakAreas: analytics?.weakAreas ?? [],
    topicsMastered: analytics?.topicsMastered ?? [],
    mastery: analytics?.avgMastery ?? 0,
    isLoading,
    error,
    refresh,
  };
}
