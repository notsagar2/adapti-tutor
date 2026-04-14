// QuestionCard: single-question display stub.
export function QuestionCard({ questionText }: { questionText?: string }) {
  return <div className="p-4">{questionText ?? 'Question'}</div>;
}
