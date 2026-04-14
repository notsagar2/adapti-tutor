// Avatar: user avatar stub.
export function Avatar({ initials = '?' }: { initials?: string }) {
  return (
    <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center">
      {initials}
    </div>
  );
}
