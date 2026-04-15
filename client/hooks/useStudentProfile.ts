// useStudentProfile: fetches the student profile from the backend.
'use client';
import { useCallback, useEffect, useState } from 'react';
import { apiClient } from '../lib/api-client';
import type { StudentProfile } from '../types/student';

export const useStudentProfile = () => {
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const { profile: p } = await apiClient.get<{ profile: StudentProfile }>('/profile');
      setProfile(p);
    } catch (err: any) {
      setError(err.message || 'Failed to load profile');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const updatePreferences = useCallback(async (preferredStyle: string) => {
    const { profile: p } = await apiClient.patch<{ profile: StudentProfile }>(
      '/profile/preferences',
      { preferredStyle }
    );
    setProfile(p);
    return p;
  }, []);

  return { profile, setProfile, isLoading, error, refresh, updatePreferences };
};
