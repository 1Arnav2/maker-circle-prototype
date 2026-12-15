export type Skill = "new" | "some" | "experienced";
export type HelpLevel = "hint" | "explain" | "show";
export type Verdict = "buildable" | "buildable_with_changes" | "heavy_lift" | "not_yet";
export type StepStatus = "todo" | "doing" | "done" | "stuck";
export type Stage = "start" | "scope" | "build" | "circle" | "finish";
export type OptionId = string;
export type PackId = "map" | "stool";

export interface StepSeed {
  id: string;
  title: string;
  risky: boolean;
  help: Record<HelpLevel, string>;
  /** skills a helper would need, e.g. ['electronics','sensors'] */
  tags: string[];
  /** demo seed: the one question posted if this step gets stuck */
  stuckQuestion?: string;
  /** demo seed: what the maker already tried */
  tried?: string;
  /** the board part this step becomes when shared or brought to the circle */
  partId?: string;
}

export interface ScopeOption {
  id: OptionId;
  name: string;
  time: string;
  summary: string;
  steps: StepSeed[];
}

/** One visual version of the idea (Idea Visualizer). */
export interface Concept {
  id: string;
  name: string;
  /** creative style tag, used by the creative match */
  style: string;
  summary: string;
  /** three yarn (or material) ids from the maker's shelf: main, second, accent */
  palette: string[];
  /** the build option this concept uses */
  optionId: OptionId;
}

export interface MissingPiece {
  title: string;
  text: string;
}

export interface ScopeResult {
  verdict: Verdict;
  reason: string;
  options: ScopeOption[];
  partsHave: string[];
  partsNeed: string[];
  riskySteps: string[];
  firstStep: string;
  concepts?: Concept[];
  missingPiece?: MissingPiece;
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
  /** an art key ('checkpoint-m2') rendered by an SVG component, or a data URL */
  photo: string;
  works: boolean;
  at: string;
}

export type IntroState = "asking" | "accepted" | "declined";

export interface Intro {
  helperId: string;
  stepId: string;
  state: IntroState;
}

export interface Project {
  packId: PackId;
  idea: string;
  partsPhoto?: string;
  /** unset until the maker picks one */
  skill?: Skill;
  /** "Make with others?" unset until answered; only false turns the intro off */
  withOthers?: boolean;
  /** "Get paid for my part?" unset until answered; only true shows the pay card */
  getPaid?: boolean;
  /** the maker took the open request from the start screen */
  requestTaken: boolean;
  /** the idea text the current scope was made for */
  scopedIdea?: string;
  scope?: ScopeResult;
  conceptId?: string;
  /** tweak id to chosen option id, e.g. { size: 'm', blocks: '24', accent: 'rust' } */
  tweaks: Record<string, string>;
  optionId?: OptionId;
  steps: Step[];
  checkpoints: Checkpoint[];
  helpLevel: HelpLevel;
  intro?: Intro;
  /** board parts Maya put on the board herself (Share this part, or bringing a stuck step) */
  sharedPartIds: string[];
  circleJoined: boolean;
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
  /** creative style tag, e.g. 'patchwork' */
  style?: string;
  /** e.g. '2 km away' */
  distance?: string;
  /** e.g. 'just built a touch sensor'; makes Nudgy's skill-fit intro possible */
  recentBuild?: string;
  /** what this helper says yes with */
  introYes?: string;
}

export type PartStatus = "open" | "in_progress" | "done";

export interface BoardPart {
  id: string;
  title: string;
  /** skills the part needs */
  tags: string[];
  /** short label of the skills, shown on the card */
  needs: string;
  status: PartStatus;
  /** 'maya' or a helper id */
  ownerId?: string;
  /** blocks this part adds to the mini map */
  blocks: number;
  /** what the maker is paid for, e.g. 'touch switch' */
  payLabel: string;
  /** set when Maya shared it from her bench */
  sharedNote?: string;
}

export interface CircleNight {
  title: string;
  venue: string;
  time: string;
  agenda: string;
  helpers: Helper[];
  parts: BoardPart[];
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

/** A material on the maker's shelf, drawn with one token color and one stitch pattern. */
export interface Yarn {
  id: string;
  name: string;
  /** a design token name: 'red' | 'red-deep' | 'ink' | 'ink-muted' | 'line' | 'disabled' | 'surface' | 'bg' */
  token: string;
  /** a stitch pattern drawn over the fill */
  stitch: "knit" | "stripe" | "dots" | "plain";
}

export interface TweakOption {
  id: string;
  label: string;
}

export interface Tweak {
  id: string;
  label: string;
  options: TweakOption[];
  default: string;
}

export interface NeedItem {
  name: string;
  source: string;
}

export interface Story {
  id: string;
  place: string;
  borough: string;
  speaker: string;
  line: string;
  /** a file in public/stories/, played if it loaded */
  audio?: string;
  /** position on the map, in % of the map box */
  x: number;
  y: number;
}

export interface RequestCard {
  from: string;
  text: string;
  pay: string;
  /** "Commissioned by the neighborhood library." */
  commission: string;
}

export interface ProjectPack {
  id: PackId;
  /** which art draws the concepts and the finished piece */
  art: "map" | "stool";
  noun: string;
  /** "knits" or "builds", for the creative match line */
  makesVerb: string;
  request?: RequestCard;
  demoIdea: string;
  demoPhoto: string;
  demoSkill: Skill;
  photoLabel: string;
  /** the shelf: what the maker already owns */
  shelf: Yarn[];
  /** the tweak whose choice replaces the concept's accent swatch */
  accentTweak?: string;
  tweaks: Tweak[];
  have: string[];
  need: NeedItem[];
  thinking: [string, string];
  scope: ScopeResult;
  checkpointNotes: Record<string, string>;
  circle: () => CircleNight;
  /** Maya's own parts, already done before the circle */
  mayaParts: string[];
  stories: Story[];
  finishedLine: string;
  unveilButton: string;
  unveilCaption: string;
  /** one short caption per stage for the projector */
  captions: Record<Stage, string>;
  cityLine: string;
}
