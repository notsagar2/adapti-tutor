// useStudentProfile hook stub: fetches the student profile.
'use client';
import { useState } from 'react';
import type { StudentProfile } from '../types/student';

export const useStudentProfile = () => {
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  return { profile, setProfile, isLoading, setIsLoading };
};
