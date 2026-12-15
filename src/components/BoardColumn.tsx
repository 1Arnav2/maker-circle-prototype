import type { ReactNode } from "react";

export function BoardColumn({ label, count, children, testId }: { label: string; count: number; children: ReactNode; testId: string }) {
  return (
    <section data-testid={testId} className="flex flex-col gap-2" aria-label={label}>
      <h2 className="font-label flex items-center gap-2 text-[14px]">
        {label}
        <span className="font-mono text-[12px] text-ink-muted">{count}</span>
      </h2>
      <div className="flex flex-col gap-3">{children}</div>
      {count === 0 && <p className="text-[12px] text-ink-muted">Nothing here right now.</p>}
    </section>
  );
}
