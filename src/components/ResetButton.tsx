"use client";

import { useRouter } from "next/navigation";
import { useDemoStore } from "@/store/useDemoStore";

export function ResetButton() {
  const reset = useDemoStore((s) => s.reset);
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => {
        reset();
        router.replace("/");
      }}
      className="min-h-11 px-1 font-mono text-[13px] text-ink underline underline-offset-2"
    >
      Reset demo
    </button>
  );
}
