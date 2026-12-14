"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { useSyncExternalStore } from "react";
import {
  CHECKPOINT_NOTES,
  DEMO_IDEA,
  DEMO_PARTS_PHOTO,
  DEMO_SKILL,
  SEED_FIXES,
  initialCircle,
  initialProject,
} from "@/data/seed";
import { askHelper as askHelperRule, createPostFromProject, fixFor, MAYA_POST_ID, markUnblocked as markUnblockedRule, removePost, selfUnblock as selfUnblockRule, upsertPost } from "@/lib/board";
import { onAskNudgy, onMarkStuck, onStartStep } from "@/lib/nudgy";
import { advanceStage } from "@/lib/stage";
import { ensureSteps, setStatus, stepsReplaced } from "@/lib/steps";
import type { DemoState, HelpLevel, OptionId, ScopeResult, Skill } from "@/lib/types";

export const STORAGE_KEY = "mc-demo-v1";

interface Actions {
  useDemoProject: () => void;
  setIdea: (idea: string) => void;
  setSkill: (skill: Skill) => void;
  setPartsPhoto: (photo: string | undefined) => void;
  submitStart: () => void;
  loadScope: (scope: ScopeResult) => void;
  chooseOption: (id: OptionId) => void;
  startBuilding: () => void;
  startStep: (stepId: string) => void;
  completeStep: (stepId: string) => void;
  markStuck: (stepId: string) => void;
  resumeStep: (stepId: string) => void;
  saveCheckpoint: (stepId: string) => void;
  setHelpLevel: (level: HelpLevel) => void;
  askNudgy: (stepId: string) => void;
  offerHandoff: (stepId: string) => void;
  acceptRiskCheck: () => void;
  dismissNudgy: () => void;
  openLastWorking: () => void;
  closeSheet: () => void;
  bringToCircle: () => void;
  askHelper: (postId: string, helperId: string) => void;
  markUnblocked: (postId: string) => void;
  selfUnblock: (postId: string) => void;
  finish: () => void;
  volunteer: () => void;
  reset: () => void;
}

export type Store = DemoState & Actions;

const now = () => new Date().toISOString();

function seedState(): DemoState {
  return { project: initialProject(), circle: initialCircle(), ui: {} };
}

export const useDemoStore = create<Store>()(
  persist(
    (set, get) => {
      const patchProject = (fn: (p: DemoState["project"]) => Partial<DemoState["project"]>) =>
        set((s) => ({ project: { ...s.project, ...fn(s.project) } }));

      return {
        ...seedState(),

        useDemoProject: () =>
          patchProject(() => ({ idea: DEMO_IDEA, partsPhoto: DEMO_PARTS_PHOTO, skill: DEMO_SKILL })),
        setIdea: (idea) => patchProject(() => ({ idea })),
        setSkill: (skill) => patchProject(() => ({ skill })),
        setPartsPhoto: (partsPhoto) => patchProject(() => ({ partsPhoto })),

        submitStart: () =>
          patchProject((p) => {
            const idea = p.idea.trim();
            if (!idea) return {};
            // A different idea needs a fresh scope; the same idea keeps all progress.
            if (p.scopedIdea !== undefined && p.scopedIdea !== idea) {
              return {
                idea, scope: undefined, scopedIdea: undefined, optionId: undefined, steps: [], checkpoints: [],
                circlePostId: undefined, helpedBy: undefined, finishedAt: undefined, stage: "scope",
              };
            }
            return { idea, stage: advanceStage(p.stage, "scope") };
          }),

        loadScope: (scope) => patchProject((p) => ({ scope, scopedIdea: p.idea.trim() })),
        chooseOption: (optionId) => patchProject(() => ({ optionId })),

        startBuilding: () =>
          set((s) => {
            const p = s.project;
            if (!p.scope || !p.optionId) return {};
            const steps = ensureSteps(p.scope, p.optionId, p.steps);
            const stage = advanceStage(p.stage, "build");
            if (!stepsReplaced(p.steps, steps)) return { project: { ...p, steps, stage } };
            // A different version: old checkpoints and Maya's old circle card belong to the old steps.
            return {
              project: { ...p, steps, stage, checkpoints: [], circlePostId: undefined, helpedBy: undefined, finishedAt: undefined },
              circle: removePost(s.circle, MAYA_POST_ID),
              ui: {},
            };
          }),

        startStep: (stepId) => {
          const step = get().project.steps.find((s) => s.id === stepId);
          if (!step) return;
          set((s) => ({
            project: { ...s.project, steps: setStatus(s.project.steps, stepId, "doing", now()) },
            ui: { ...s.ui, nudgy: onStartStep(step) ?? undefined },
          }));
        },
        completeStep: (stepId) =>
          set((s) => ({
            project: { ...s.project, steps: setStatus(s.project.steps, stepId, "done", now()) },
            ui: { ...s.ui, nudgy: undefined },
          })),
        resumeStep: (stepId) =>
          set((s) => ({
            project: { ...s.project, steps: setStatus(s.project.steps, stepId, "doing", now()) },
            ui: { ...s.ui, nudgy: undefined },
          })),
        markStuck: (stepId) => {
          const step = get().project.steps.find((s) => s.id === stepId);
          if (!step) return;
          set((s) => ({
            project: { ...s.project, steps: setStatus(s.project.steps, stepId, "stuck", now()) },
            ui: { ...s.ui, nudgy: onMarkStuck(step) },
          }));
        },

        saveCheckpoint: (stepId) =>
          patchProject((p) => {
            const step = p.steps.find((s) => s.id === stepId);
            if (!step || step.status !== "done" || p.checkpoints.some((c) => c.stepId === stepId)) return {};
            const checkpoint = {
              id: `cp-${stepId}`,
              stepId,
              note: CHECKPOINT_NOTES[stepId] ?? `${step.title}. It works.`,
              photo: `checkpoint-${stepId}`,
              works: true,
              at: now(),
            };
            return { checkpoints: [...p.checkpoints, checkpoint] };
          }),

        setHelpLevel: (helpLevel) => patchProject(() => ({ helpLevel })),

        askNudgy: (stepId) => {
          const step = get().project.steps.find((s) => s.id === stepId);
          if (step) set((s) => ({ ui: { ...s.ui, nudgy: onAskNudgy(step) } }));
        },
        offerHandoff: (stepId) => {
          const step = get().project.steps.find((s) => s.id === stepId);
          if (step) set((s) => ({ ui: { ...s.ui, nudgy: onMarkStuck(step) } }));
        },
        acceptRiskCheck: () =>
          set((s) => {
            const n = s.ui.nudgy;
            return n?.kind === "risky_check" ? { ui: { ...s.ui, nudgy: { kind: "show_help", stepId: n.stepId } } } : {};
          }),
        dismissNudgy: () => set((s) => ({ ui: { ...s.ui, nudgy: undefined } })),
        openLastWorking: () => set((s) => ({ ui: { ...s.ui, nudgy: undefined, sheet: "checkpoint" } })),
        closeSheet: () => set((s) => ({ ui: { ...s.ui, sheet: undefined } })),

        bringToCircle: () =>
          set((s) => {
            const n = s.ui.nudgy;
            const step = n && s.project.steps.find((x) => x.id === n.stepId);
            if (!step) return {};
            const post = createPostFromProject(s.project, step, now());
            return {
              circle: upsertPost(s.circle, post),
              project: { ...s.project, circlePostId: post.id, stage: advanceStage(s.project.stage, "circle") },
              ui: {},
            };
          }),

        askHelper: (postId, helperId) => set((s) => ({ circle: askHelperRule(s.circle, postId, helperId) })),
        markUnblocked: (postId) =>
          set((s) => {
            const post = s.circle.posts.find((p) => p.id === postId);
            const helper = s.circle.helpers.find((h) => h.id === post?.helperId);
            const circle = post ? markUnblockedRule(s.circle, postId, fixFor(post, helper, SEED_FIXES)) : s.circle;
            const helpedBy = post?.owner === "maya" ? post.helperId : s.project.helpedBy;
            return { circle, project: { ...s.project, helpedBy } };
          }),

        selfUnblock: (postId) => set((s) => ({ circle: selfUnblockRule(s.circle, postId), project: { ...s.project, helpedBy: undefined } })),
        finish: () =>
          patchProject((p) => ({ finishedAt: p.finishedAt ?? now(), stage: advanceStage(p.stage, "finish") })),
        volunteer: () => patchProject(() => ({ volunteered: true })),

        reset: () => {
          useDemoStore.persist.clearStorage();
          set(seedState());
        },
      };
    },
    {
      name: STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ project: s.project, circle: s.circle }),
    },
  ),
);

const subscribeHydration = (cb: () => void) => useDemoStore.persist.onFinishHydration(cb);

/** False during server render and the first client render, so markup matches. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribeHydration,
    () => useDemoStore.persist.hasHydrated(),
    () => false,
  );
}
