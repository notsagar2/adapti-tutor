'use client';

import { useCallback, useEffect, useState } from 'react';
import { apiClient } from '@/lib/api-client';
import type {
  CourseSummary,
  CourseDetail,
  TopicDetail,
  VerifyResult,
  CompleteResult,
} from '@/types/course';

export const useCourseList = () => {
  const [courses, setCourses] = useState<CourseSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    apiClient
      .get<{ courses: CourseSummary[] }>('/api/courses')
      .then((res) => {
        if (active) setCourses(res.courses || []);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Failed to load courses');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return { courses, loading, error };
};

export const useCourseDetail = (courseId: string) => {
  const [data, setData] = useState<CourseDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(() => {
    setLoading(true);
    return apiClient
      .get<CourseDetail>(`/api/courses/${courseId}`)
      .then(setData)
      .catch((err) => setError(err.message || 'Failed to load course'))
      .finally(() => setLoading(false));
  }, [courseId]);

  useEffect(() => {
    if (!courseId) return;
    refresh();
  }, [courseId, refresh]);

  return { data, loading, error, refresh };
};

export const useTopic = (courseId: string, slug: string) => {
  const [data, setData] = useState<TopicDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    return apiClient
      .get<TopicDetail>(`/api/courses/${courseId}/topics/${slug}`)
      .then(setData)
      .catch((err) => setError(err.message || 'Failed to load lesson'))
      .finally(() => setLoading(false));
  }, [courseId, slug]);

  useEffect(() => {
    if (!courseId || !slug) return;
    load();
  }, [courseId, slug, load]);

  return { data, loading, error, reload: load };
};

export const verifyTopic = (
  courseId: string,
  slug: string,
  answer: string
): Promise<VerifyResult> =>
  apiClient.post<VerifyResult>(
    `/api/courses/${courseId}/topics/${slug}/verify`,
    { answer }
  );

export const completeTopic = (
  courseId: string,
  slug: string
): Promise<CompleteResult> =>
  apiClient.post<CompleteResult>(
    `/api/courses/${courseId}/topics/${slug}/complete`,
    {}
  );
