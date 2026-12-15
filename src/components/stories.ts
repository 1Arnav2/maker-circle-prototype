"use client";

import type { Story } from "@/lib/types";

/** Story clips fetched once on first load, kept as blob URLs so they play offline (PRD G5). */
const clips = new Map<string, string>();
let started = false;

export function preloadStories(stories: Story[]) {
  if (started || typeof window === "undefined") return;
  started = true;
  for (const s of stories) {
    if (!s.audio) continue;
    const src = s.audio;
    fetch(src)
      .then((r) => (r.ok ? r.blob() : null))
      .then((b) => { if (b) clips.set(src, URL.createObjectURL(b)); })
      .catch(() => undefined);
  }
}

let current: HTMLAudioElement | null = null;

function speak(text: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
  } catch {
    // no voice on this machine: the caption still shows
  }
}

/** Play a story: the pre-generated clip if it loaded, else the browser's voice. The caption shows either way. */
export function playStory(story: Story) {
  stopStory();
  const url = story.audio ? clips.get(story.audio) : undefined;
  if (!url) return speak(story.line);
  const a = new Audio(url);
  current = a;
  a.play().catch(() => speak(story.line));
}

export function stopStory() {
  current?.pause();
  current = null;
  if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
}
