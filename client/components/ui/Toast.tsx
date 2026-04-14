// Toast: transient notification primitive.
export function Toast({ children }: { children: React.ReactNode }) {
  return <div className="fixed bottom-4 right-4 rounded-lg bg-slate-900 text-white px-4 py-2">{children}</div>;
}
