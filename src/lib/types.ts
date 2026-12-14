export type Skill = "new" | "some" | "experienced";
export type HelpLevel = "hint" | "explain" | "show";
export type Verdict = "buildable" | "buildable_with_changes" | "heavy_lift" | "not_yet";
export type StepStatus = "todo" | "doing" | "done" | "stuck";
export type PostStatus = "need_eyes" | "heads_down" | "matched" | "unblocked";
export type Stage = "start" | "scope" | "build" | "circle" | "finish";
export type OptionId = "mini" | "full";

export interface StepSeed {
  id: string;
  title: string;
  risky: boolean;
  help: Record<HelpLevel, string>;
  /** skills a helper would need, e.g. ['woodworking','furniture'] */
  tags: string[];
  /** demo seed: the one question posted if this step gets stuck */
  stuckQuestion?: string;
  /** demo seed: what the maker already tried */
  tried?: string;
}

export interface ScopeOption {
  id: OptionId;
  name: string;
  time: string;
  summary: string;
  steps: StepSeed[];
}

export interface ScopeResult {
  verdict: Verdict;
  reason: string;
  options: [ScopeOption, ScopeOption];
  partsHave: string[];
  partsNeed: string[];
  riskySteps: string[];
  firstStep: string;
}

export interface Step extends StepSeed {
  status: StepStatus;
  startedAt?: string;
  doneAt?: string;
}

export interface Checkpoint {
  id: string;
  stepId: string;
  note: string;
  /** an art key ('checkpoint-s3') rendered by an SVG component, or a data URL */
  photo: string;
  works: boolean;
  at: string;
}

export interface Project {
  idea: string;
  partsPhoto?: string;
  /** unset until the maker picks one */
  skill?: Skill;
  /** the idea text the current scope was made for */
  scopedIdea?: string;
  scope?: ScopeResult;
  optionId?: OptionId;
  steps: Step[];
  checkpoints: Checkpoint[];
  helpLevel: HelpLevel;
  circlePostId?: string;
  helpedBy?: string;
  finishedAt?: string;
  /** furthest stage reached; going back never lowers it */
  stage: Stage;
  volunteered: boolean;
}

export interface Helper {
  id: string;
  name: string;
  skills: string[];
  asksLeft: number;
  avatar: string;
}

export interface Post {
  id: string;
  owner: "maya" | string;
  title: string;
  tried: string;
  tags: string[];
  photo?: string;
  status: PostStatus;
  helperId?: string;
  fix?: string;
  /** the build step this post is about (Maya's posts) */
  stepId?: string;
}

export interface CircleNight {
  title: string;
  venue: string;
  time: string;
  helpers: Helper[];
  posts: Post[];
}

export type NudgyPrompt =
  | { kind: "risky_check"; stepId: string }
  | { kind: "show_help"; stepId: string }
  | { kind: "handoff"; stepId: string };

export interface DemoState {
  project: Project;
  circle: CircleNight;
  ui: { nudgy?: NudgyPrompt; sheet?: "checkpoint" };
}
