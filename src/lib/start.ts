/** Start screen rule: the idea box must have words before the Scope check. */
export const IDEA_REQUIRED = "Describe your idea to continue.";

/** The message to show under the idea box, or null when the idea can be checked. */
export function ideaError(idea: string): string | null {
  return idea.trim().length > 0 ? null : IDEA_REQUIRED;
}
