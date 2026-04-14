// AnswerOptions: MCQ options stub.
'use client';
export function AnswerOptions({ options = [] }: { options?: string[] }) {
  return (
    <ul>
      {options.map((o) => (
        <li key={o}>{o}</li>
      ))}
    </ul>
  );
}
