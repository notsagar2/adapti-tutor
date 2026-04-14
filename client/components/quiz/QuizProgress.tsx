// QuizProgress: per-question progress indicator for the active quiz.
export function QuizProgress({ value = 0 }: { value?: number }) {
  return (
    <div className="w-full h-2 bg-gray-200 rounded">
      <div className="h-2 bg-blue-500 rounded" style={{ width: `${value}%` }} />
    </div>
  );
}
