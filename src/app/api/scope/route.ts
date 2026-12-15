import { generateObject } from "ai";
import { anthropic } from "@ai-sdk/anthropic";
import { google } from "@ai-sdk/google";
import { z } from "zod";
import { CACHED_SCOPE } from "@/data/seed";
import { MAP_PACK } from "@/data/projects/map";
import { parseScope, ScopeResultSchema } from "@/lib/schema";
import { SCOPE_SYSTEM, scopePrompt, stripEmDashes, isLiveScope } from "@/lib/scopePrompt";

const BodySchema = z.object({
  idea: z.string().min(1).max(2000),
  skill: z.enum(["new", "some", "experienced"]),
  partsPhoto: z.string().optional(),
});

function cached(reason: string) {
  return Response.json(CACHED_SCOPE, { headers: { "x-scope-source": "cache", "x-scope-reason": reason } });
}

/** POST /api/scope (PRD SC-8). Never throws to the client; any failure returns the cached seed. */
export async function POST(req: Request) {
  const body = BodySchema.safeParse(await req.json().catch(() => null));
  if (!body.success) return cached("bad-request");
  if (!isLiveScope(process.env)) return cached("demo-mode-or-no-key");

  const provider = process.env.LLM_PROVIDER ?? "anthropic";
  const model =
    provider === "google"
      ? google(process.env.LLM_MODEL ?? "gemini-flash-latest")
      : anthropic(process.env.LLM_MODEL ?? "claude-haiku-5-5");

  try {
    const { object } = await generateObject({
      model,
      schema: ScopeResultSchema,
      system: SCOPE_SYSTEM,
      prompt: scopePrompt(body.data.idea, body.data.skill, Boolean(body.data.partsPhoto), MAP_PACK.shelf.map((y) => y.id)),
      abortSignal: AbortSignal.timeout(12_000),
    });
    const scope = parseScope(stripEmDashes(object));
    if (!scope) return cached("schema");
    return Response.json(scope, { headers: { "x-scope-source": "live" } });
  } catch {
    return cached("error");
  }
}
