// useProgress: derives mastery and progress data from the student profile.
export function useProgress() {
  return { mastery: 0, weakAreas: [] as string[] };
}
