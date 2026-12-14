/** Three pulsing red dots with a line of text (docs/03 §6). */
export function Thinking({ text }: { text: string }) {
  return (
    <div role="status" className="flex flex-1 flex-col items-center justify-center gap-4 py-24">
      <div className="flex gap-2" aria-hidden>
        {[0, 1, 2].map((i) => (
          <span key={i} className="mc-dot size-3 rounded-full bg-red" style={{ animationDelay: `${i * 0.16}s` }} />
        ))}
      </div>
      <p className="text-[15px]">{text}</p>
    </div>
  );
}
