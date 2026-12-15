"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Old link: the Idea Visualizer now lives at /visualize. */
export default function ScopeRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/visualize");
  }, [router]);
  return null;
}
