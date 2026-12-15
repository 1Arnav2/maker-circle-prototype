"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { useSyncExternalStore } from "react";
import { initialCircle, initialProject } from "@/data/seed";
import { getPack } from "@/data/projects";
import { applyShared, askForPart as askForPartRule, markPartDone as markPartDoneRule, takePartMyself as takePartMyselfRule } from "@/lib/board";
import { onAskNudgy, onMarkStuck, onStartStep, skillFitIntro } from "@/lib/nudgy";
import { advanceStage } from "@/lib/stage";
import { ensureSteps, setStatus, stepsReplaced } from "@/lib/steps";
import type { DemoState, HelpLevel, PackId, Project, ScopeResult, Skill } from "@/lib/types";

export const STORAGE_KEY = "mc-demo-v2";

interface Actions {
  takeRequest: () => void;
  useDemoProject: () => void;
  setIdea: (idea: string) => void;
  setSkill: (skill: Skill) => void;
  setWithOthers: (v: boolean) => void;
  setGetPaid: (v: boolean) => void;
  setPartsPhoto: (photo: string | undefined) => void;
  submitStart: () => void;
  loadScope: (scope: ScopeResult) => void;
  chooseConcept: (id: string) => void;
  setTweak: (id: string, value: string) => void;
  startBuilding: () => void;
  startStep: (stepId: string) => void;
  completeStep: (stepId: string) => void;
  markStuck: (stepId: string) => void;
  resumeStep: (stepId: string) => void;
  saveCheckpoint: (stepId: string) => void;
  sharePart: (stepId: string) => void;
  setHelpLevel: (level: HelpLevel) => void;
  askNudgy: (stepId: string) => void;
  offerHandoff: (stepId: string) => void;
  acceptRiskCheck: () => void;
  dismissNudgy: () => void;
  requestIntro: () => void;
  introAnswered: () => void;
  declineIntro: () => void;
  openLastWorking: () => void;
  closeSheet: () => void;
  bringToCircle: () => void;
  askForPart: (partId: string, helperId: string) => void;
  takePartMyself: (partId: string) => void;
  markPartDone: (partId: string) => void;
  finish: () => void;
  volunteer: () => void;
  reset: (packId?: PackId) => void;
}

export type Store = DemoState & Actions;

const now = () => new Date().toISOString();

function seedState(packId?: PackId): DemoState {
  return { project: initialProject(packId), circle: initialCircle(packId), ui: {} };
}

/** Fields that belong to one scope and one build; cleared when the idea changes. */
function freshBuild(): Partial<Project> {
  return {
    scope: undefined, scopedIdea: undefined, conceptId: undefined, optionId: undefined, tweaks: {},
    steps: [], checkpoints: [], intro: undefined, sharedPartIds: [], circleJoined: false, finishedAt: undefined,
  };
}

export const useDemoStore = create<Store>()(
  persist(
    (set, get) => {
      const patchProject = (fn: (p: Project) => Partial<Project>) =>
        set((s) => ({ project: { ...s.project, ...fn(s.project) } }));
      const pack = () => getPack(get().project.packId);
      const demoFill = (): Partial<Project> => {
        const p = pack();
        return { idea: p.demoIdea, partsPhoto: p.demoPhoto, skill: p.demoSkill, withOthers: true, getPaid: true, requestTaken: Boolean(p.request) };
      };

      return {
        ...seedState(),

        takeRequest: () => patchProject(() => demoFill()),
        useDemoProject: () => patchProject(() => demoFill()),
        setIdea: (idea) => patchProject(() => ({ idea })),
        setSkill: (skill) => patchProject(() => ({ skill })),
        setWithOthers: (withOthers) => patchProject(() => ({ withOthers })),
        setGetPaid: (getPaid) => patchProject(() => ({ getPaid })),
        setPartsPhoto: (partsPhoto) => patchProject(() => ({ partsPhoto })),

        submitStart: () =>
          set((s) => {
            const p = s.project;
            const idea = p.idea.trim();
            if (!idea) return {};
            // A different idea needs a fresh scope; the same idea keeps all progress.
            if (p.scopedIdea !== undefined && p.scopedIdea !== idea) {
              return { project: { ...p, ...freshBuild(), idea, stage: "scope" }, circle: initialCircle(p.packId), ui: {} };
            }
            return { project: { ...p, idea, stage: advanceStage(p.stage, "scope") } };
          }),

        loadScope: (scope) => patchProject((p) => ({ scope, scopedIdea: p.idea.trim() })),
        chooseConcept: (conceptId) => patchProject(() => ({ conceptId })),
        setTweak: (id, value) => patchProject((p) => ({ tweaks: { ...p.tweaks, [id]: value } })),

        startBuilding: () =>
          set((s) => {
            const p = s.project;
            const concept = p.scope?.concepts?.find((c) => c.id === p.conceptId);
            if (!p.scope || !concept) return {};
            const optionId = concept.optionId;
            const steps = ensureSteps(p.scope, optionId, p.steps);
            const stage = advanceStage(p.stage, "build");
            if (!stepsReplaced(p.steps, steps)) return { project: { ...p, optionId, steps, stage } };
            // A different option: old checkpoints and the old board belong to the old steps.
            return {
              project: { ...p, optionId, steps, stage, checkpoints: [], intro: undefined, sharedPartIds: [], circleJoined: false, finishedAt: undefined },
              circle: initialCircle(p.packId),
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
              note: getPack(p.packId).checkpointNotes[stepId] ?? `${step.title}. It works.`,
              photo: `checkpoint-${stepId}`,
              works: true,
              at: now(),
            };
            return { checkpoints: [...p.checkpoints, checkpoint] };
          }),

        sharePart: (stepId) =>
          set((s) => {
            const step = s.project.steps.find((x) => x.id === stepId);
            if (!step?.partId || s.project.sharedPartIds.includes(step.partId)) return {};
            const project = { ...s.project, sharedPartIds: [...s.project.sharedPartIds, step.partId] };
            return { project, circle: applyShared(s.circle, project) };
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

        requestIntro: () =>
          set((s) => {
            const n = s.ui.nudgy;
            const step = n && s.project.steps.find((x) => x.id === n.stepId);
            const helper = step && skillFitIntro(step, s.circle.helpers, s.project.withOthers);
            if (!step || !helper) return {};
            return { project: { ...s.project, intro: { helperId: helper.id, stepId: step.id, state: "asking" } } };
          }),
        introAnswered: () =>
          patchProject((p) => (p.intro?.state === "asking" ? { intro: { ...p.intro, state: "accepted" } } : {})),
        declineIntro: () =>
          set((s) => {
            const n = s.ui.nudgy;
            const step = n && s.project.steps.find((x) => x.id === n.stepId);
            const helper = step && skillFitIntro(step, s.circle.helpers, s.project.withOthers);
            if (!step || !helper) return {};
            return { project: { ...s.project, intro: { helperId: helper.id, stepId: step.id, state: "declined" } } };
          }),

        openLastWorking: () => set((s) => ({ ui: { ...s.ui, nudgy: undefined, sheet: "checkpoint" } })),
        closeSheet: () => set((s) => ({ ui: { ...s.ui, sheet: undefined } })),

        bringToCircle: () =>
          set((s) => {
            const n = s.ui.nudgy;
            const step = n && s.project.steps.find((x) => x.id === n.stepId);
            const shared = step?.partId && !s.project.sharedPartIds.includes(step.partId) ? [...s.project.sharedPartIds, step.partId] : s.project.sharedPartIds;
            const project = { ...s.project, sharedPartIds: shared, circleJoined: true, stage: advanceStage(s.project.stage, "circle") };
            return { project, circle: applyShared(s.circle, project), ui: {} };
          }),

        askForPart: (partId, helperId) => set((s) => ({ circle: askForPartRule(s.circle, partId, helperId) })),
        takePartMyself: (partId) => set((s) => ({ circle: takePartMyselfRule(s.circle, partId) })),
        markPartDone: (partId) => set((s) => ({ circle: markPartDoneRule(s.circle, partId) })),

        finish: () =>
          patchProject((p) => ({ finishedAt: p.finishedAt ?? now(), stage: advanceStage(p.stage, "finish") })),
        volunteer: () => patchProject(() => ({ volunteered: true })),

        reset: (packId) => {
          const id = packId ?? get().project.packId;
          useDemoStore.persist.clearStorage();
          set(seedState(id));
        },
      };
    },
    {
      name: STORAGE_KEY,
      version: 2,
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

/** The active project pack (map by default, stool with ?project=stool). */
export function usePack() {
  return getPack(useDemoStore((s) => s.project.packId));
}
