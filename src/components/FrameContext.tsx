"use client";

import { createContext, useContext } from "react";

/** The phone frame element, so sheets render inside it instead of over the page. */
export const FrameContext = createContext<HTMLElement | null>(null);

export function useFrame(): HTMLElement | null {
  return useContext(FrameContext);
}
