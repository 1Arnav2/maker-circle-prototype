"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { guardRedirect } from "@/lib/stage";
import { useDemoStore, useHydrated } from "@/store/useDemoStore";

/** True once the stored record is loaded and this screen has what it needs. */
export function useScreen(pathname: string): boolean {
  const hydrated = useHydrated();
  const project = useDemoStore((s) => s.project);
  const router = useRouter();
  const redirect = hydrated ? guardRedirect(pathname, project) : null;

  useEffect(() => {
    if (redirect) router.replace(redirect);
  }, [redirect, router]);

  return hydrated && !redirect;
}
