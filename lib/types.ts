export type Difficulty = "intro" | "easy" | "medium" | "hard";

export interface ResourceLink {
  title?: string;
  /** for tools, the tool name (used in place of title) */
  name?: string;
  /** for labs, the platform (e.g. "TryHackMe") */
  platform?: string;
  url: string;
  creator?: string;
  duration?: string;
  type?: "video" | "article" | "lab" | "doc" | "tool" | "book";
  free?: boolean;
  install?: string;
}

export interface Resources {
  videos?: ResourceLink[];
  articles?: ResourceLink[];
  labs?: ResourceLink[];
  tools?: ResourceLink[];
  books?: ResourceLink[];
}

/** Quiz exercise */
export interface QuizQuestion {
  prompt: string;
  options: string[];
  /** index of the correct option */
  answer: number;
  explanation?: string;
}

export interface QuizExercise {
  kind: "quiz";
  questions: QuizQuestion[];
}

/** Terminal exercise. */
export interface TerminalExercise {
  kind: "terminal";
  /** initial working directory */
  cwd: string;
  /** filesystem seed; keys are absolute paths */
  fs: Record<string, FSEntry>;
  /** prompt host name */
  host?: string;
  user?: string;
  /** Goals shown to user */
  goals: string[];
  /** Validator: receives execution context, returns {pass, message?} */
  validators: ExerciseValidator[];
  /** Hints */
  hints: string[];
  /** Solution commands */
  solution: string[];
  /** Optional welcome banner */
  banner?: string;
}

export interface FSEntry {
  type: "file" | "dir";
  content?: string;
  /** mode like 0o644 */
  mode?: number;
  owner?: string;
}

/** Validator spec - serializable form */
export type ExerciseValidator =
  | { kind: "ranCommand"; pattern: string; flags?: string }
  | { kind: "outputContains"; pattern: string; flags?: string }
  | { kind: "fsHasFile"; path: string }
  | { kind: "fsFileContains"; path: string; pattern: string; flags?: string }
  | { kind: "cwdIs"; path: string }
  | { kind: "fileMode"; path: string; mode: number }
  | { kind: "all"; of: ExerciseValidator[] }
  | { kind: "any"; of: ExerciseValidator[] };

export interface CodeExercise {
  kind: "code";
  language: "javascript" | "bash" | "python";
  starter: string;
  /** function body or test predicate */
  testDescription: string;
  /** evaluator name registered in lib/exercises/codeRunners */
  runner: string;
}

export interface ExternalLabExercise {
  kind: "external";
  platform: string;
  url: string;
  description: string;
  checklist: string[];
}

export interface PCAPExercise {
  kind: "pcap";
  pcapUrl: string;
  description: string;
  questions: { prompt: string; answer: string; hint?: string }[];
}

export interface SubnetExercise {
  kind: "subnet";
  /** number of randomized prompts to generate */
  count: number;
}

export interface SPLExercise {
  kind: "spl";
  /** simulated dataset key */
  dataset: string;
  goals: string[];
  hints: string[];
  /** expected substrings in user's query (case insensitive) */
  expects: string[];
}

export type Exercise =
  | TerminalExercise
  | QuizExercise
  | CodeExercise
  | ExternalLabExercise
  | PCAPExercise
  | SubnetExercise
  | SPLExercise;

export interface Lesson {
  id: string;
  moduleId: string;
  pathId: string;
  title: string;
  description: string;
  estMinutes: number;
  difficulty: Difficulty;
  /** lesson body as MDX-like markdown */
  body: string;
  exercise?: Exercise;
  resources?: Resources;
}

export interface Module {
  id: string;
  pathId: string;
  title: string;
  summary: string;
  lessons: Lesson[];
  resources?: Resources;
}

export type Tier = 1 | 2 | 3;

export interface Path {
  id: string;
  tier: Tier;
  title: string;
  shortTitle: string;
  summary: string;
  /** displayed badge color name */
  accent: "green" | "blue" | "amber" | "red" | "purple";
  recommended?: boolean;
  /** prerequisite path ids (must be completed) */
  prereqs?: string[];
  modules: Module[];
}

export interface Lab {
  id: string;
  title: string;
  summary: string;
  outcomes: string[];
  hardware: { name: string; url?: string; estCost?: string }[];
  software: { name: string; url?: string }[];
  steps: string[];
  estCost: string;
  estTimeHours: number;
}
