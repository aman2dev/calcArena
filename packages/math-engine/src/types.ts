export type Operation = "add" | "sub" | "mul" | "div" | "sqrt";

export const OPERATION_META: Record<
  Operation,
  { symbol: string; label: string; shortLabel: string; targetSec: number }
> = {
  add: { symbol: "+", label: "Addition", shortLabel: "Add", targetSec: 4.5 },
  sub: { symbol: "−", label: "Subtraction", shortLabel: "Sub", targetSec: 5.0 },
  mul: { symbol: "×", label: "Multiplication", shortLabel: "Mul", targetSec: 7.0 },
  div: { symbol: "÷", label: "Division", shortLabel: "Div", targetSec: 6.5 },
  sqrt: { symbol: "√", label: "Square Root", shortLabel: "Sqrt", targetSec: 5.5 },
};

export const ALL_OPERATIONS: readonly Operation[] = [
  "add",
  "sub",
  "mul",
  "div",
  "sqrt",
] as const;

export type ExamPresetId =
  | "ssc-cgl"
  | "ibps-speed"
  | "rrb-ntpc"
  | "aptitude-blitz"
  | "custom";

export type Difficulty = "foundation" | "exam" | "expert";

export type DrillMode = "blitz-60" | "set-25" | "custom";

export interface MarkingScheme {
  correct: number;
  wrong: number; // stored as positive penalty value, e.g. 0.25 => displayed as -0.25
  skip: number;
  label: string;
}

export interface ExamPreset {
  id: ExamPresetId;
  name: string;
  badge: string;
  description: string;
  operations: Operation[];
  difficulty: Difficulty;
  questionCount: number;
  secondsPerQuestion: number;
  marking: MarkingScheme;
}

export interface MathQuestion {
  id: string;
  index: number;
  operation: Operation;
  prompt: string; // e.g. "√2116" or "48 × 17"
  answer: number;
  difficulty: Difficulty;
  targetSec: number;
}

export type AttemptStatus = "correct" | "wrong" | "skipped" | "timeout";

export interface QuestionAttempt {
  questionId: string;
  operation: Operation;
  prompt: string;
  expectedAnswer: number;
  submittedAnswer: number | null;
  status: AttemptStatus;
  timeMs: number;
  deltaScore: number;
  answeredAt: number;
}

export interface DrillConfig {
  mode: DrillMode;
  presetId: ExamPresetId;
  operations: Operation[];
  difficulty: Difficulty;
  questionCount: number;
  durationSec: number | null; // non-null for timed blitz modes (e.g., 60)
  secondsPerQuestion: number;
  marking: MarkingScheme;
  seed?: string;
}

export interface OperationStat {
  operation: Operation;
  attempted: number;
  correct: number;
  wrong: number;
  skipped: number;
  accuracyPct: number;
  avgSec: number;
  targetSec: number;
  pace: "fast" | "steady" | "slow";
}

export interface SessionSummary {
  id: string;
  title: string;
  presetId: ExamPresetId;
  mode: DrillMode;
  completedAt: string; // ISO date
  totalQuestions: number;
  attempted: number;
  correct: number;
  wrong: number;
  skipped: number;
  netScore: number;
  maxScore: number;
  accuracyPct: number;
  avgSecPerQ: number;
  totalTimeSec: number;
  percentile: number;
  marking: MarkingScheme;
  operationStats: OperationStat[];
  attempts: QuestionAttempt[];
}

export interface DashboardOverview {
  netScoreAvg: number;
  netScoreDelta: number;
  accuracyPct: number;
  accuracyDelta: number;
  avgSecPerQ: number;
  avgSecDelta: number;
  percentile: number;
  percentileDelta: number;
  totalDrills: number;
  streakDays: number;
  operationMatrix: OperationStat[];
  recentSessions: SessionSummary[];
}

export type RoomStatus = "lobby" | "countdown" | "active" | "finished";

export interface RoomConfig {
  presetId: ExamPresetId;
  name: string;
  operations: Operation[];
  difficulty: Difficulty;
  questionCount: number;
  secondsPerQuestion: number;
  marking: MarkingScheme;
  speedTiebreaker: boolean;
  seed: string;
}

export interface RoomParticipant {
  id: string;
  handle: string;
  isHost: boolean;
  isLocal: boolean;
  isReady: boolean;
  score: number;
  correct: number;
  wrong: number;
  skipped: number;
  answeredCount: number;
  totalTimeMs: number;
  avgSec: number;
  accuracyPct: number;
  rank: number;
  currentSubmitted: boolean;
  lastDelta: number | null;
  status: "online" | "thinking" | "submitted" | "done";
}

export interface RoomState {
  code: string;
  status: RoomStatus;
  config: RoomConfig;
  participants: RoomParticipant[];
  questions: MathQuestion[];
  currentQuestionIndex: number;
  phaseEndsAt: number; // epoch ms
  serverTimeOffsetMs: number;
  localPlayerId: string;
  localAttempts: QuestionAttempt[];
  rematchCount: number;
}

