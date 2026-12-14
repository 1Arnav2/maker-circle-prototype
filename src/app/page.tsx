"use client";

import { Screen, ScreenTitle } from "@/components/Screen";
import { useScreen } from "@/components/useScreen";

export default function StartPage() {
  const ready = useScreen("/");
  if (!ready) return null;
  return (
    <Screen>
      <ScreenTitle>WHAT ARE YOU MAKING?</ScreenTitle>
    </Screen>
  );
}
