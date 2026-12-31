import { EXAM_PRESETS } from "./presets";
import { computeOperationStats, round2 } from "./scoring";
import type {
  DashboardOverview,
  OperationStat,
  QuestionAttempt,
  RoomParticipant,
  SessionSummary,
} from "./types";

export const SAMPLE_QUESTION = {
  prompt: "√2116 = ?",
  answer: 46,
  operation: "sqrt" as const,
  penaltyLabel: "−0.25",
  rewardLabel: "+1.00",
  timerSec: 8.4,
};

export const SAMPLE_STANDINGS: RoomParticipant[] = [
  {
    id: "p-ananya",
    handle: "Ananya_IBPS",
    isHost: false,
    isLocal: false,
    isReady: true,
    score: 18.5,
    correct: 19,
    wrong: 2,
    skipped: 0,
    answeredCount: 21,
    totalTimeMs: 91350,
    avgSec: 4.35,
    accuracyPct: 90.5,
    rank: 1,
    currentSubmitted: true,
    lastDelta: 1,
    status: "submitted",
  },
  {
    id: "p-you",
    handle: "You",
    isHost: true,
    isLocal: true,
    isReady: true,
    score: 17.75,
    correct: 18,
    wrong: 1,
    skipped: 2,
    answeredCount: 19,
    totalTimeMs: 88920,
    avgSec: 4.68,
    accuracyPct: 94.7,
    rank: 2,
    currentSubmitted: false,
    lastDelta: 1,
    status: "thinking",
  },
  {
    id: "p-rohan",
    handle: "Rohan_CGL",
    isHost: false,
    isLocal: false,
    isReady: true,
    score: 16.25,
    correct: 17,
    wrong: 3,
    skipped: 1,
    answeredCount: 20,
    totalTimeMs: 103200,
    avgSec: 5.16,
    accuracyPct: 85.0,
    rank: 3,
    currentSubmitted: true,
    lastDelta: -0.25,
    status: "submitted",
  },
];

function makeSeededAttempts(
  id: string,
  spec: Array<{ op: QuestionAttempt["operation"]; prompt: string; expected: number; ok: boolean; skip?: boolean; ms: number; reward: number; wrongPenalty: number }>
): QuestionAttempt[] {
  return spec.map((s, idx) => ({
    questionId: `${id}-q${idx}`,
    operation: s.op,
    prompt: s.prompt,
    expectedAnswer: s.expected,
    submittedAnswer: s.skip ? null : s.ok ? s.expected : s.expected + 2,
    status: s.skip ? "skipped" : s.ok ? "correct" : "wrong",
    timeMs: s.ms,
    deltaScore: s.skip ? 0 : s.ok ? s.reward : -s.wrongPenalty,
    answeredAt: Date.now() - (spec.length - idx) * 5000,
  }));
}

const RAW_SEED_SESSIONS: SessionSummary[] = [
  {
    id: "seed-ssc-01",
    title: "SSC CGL Tier-I Warmup",
    presetId: "ssc-cgl",
    mode: "set-25",
    completedAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
    totalQuestions: 25,
    attempted: 24,
    correct: 22,
    wrong: 2,
    skipped: 1,
    netScore: 43,
    maxScore: 50,
    accuracyPct: 91.67,
    avgSecPerQ: 5.12,
    totalTimeSec: 128,
    percentile: 94.2,
    marking: EXAM_PRESETS["ssc-cgl"].marking,
    operationStats: [],
    attempts: makeSeededAttempts("seed-ssc-01", [
      { op: "add", prompt: "418 + 279", expected: 697, ok: true, ms: 3800, reward: 2, wrongPenalty: 0.5 },
      { op: "sub", prompt: "742 − 289", expected: 453, ok: true, ms: 4600, reward: 2, wrongPenalty: 0.5 },
      { op: "mul", prompt: "34 × 19", expected: 646, ok: true, ms: 7200, reward: 2, wrongPenalty: 0.5 },
      { op: "div", prompt: "576 ÷ 18", expected: 32, ok: false, ms: 8400, reward: 2, wrongPenalty: 0.5 },
      { op: "sqrt", prompt: "√2116", expected: 46, ok: true, ms: 4400, reward: 2, wrongPenalty: 0.5 },
      { op: "mul", prompt: "27 × 23", expected: 621, ok: true, ms: 6900, reward: 2, wrongPenalty: 0.5 },
      { op: "div", prompt: "684 ÷ 19", expected: 36, ok: true, ms: 7600, reward: 2, wrongPenalty: 0.5 },
      { op: "add", prompt: "536 + 388", expected: 924, ok: true, ms: 3600, reward: 2, wrongPenalty: 0.5 },
      { op: "sqrt", prompt: "√3249", expected: 57, ok: false, ms: 6100, reward: 2, wrongPenalty: 0.5 },
      { op: "sub", prompt: "813 − 447", expected: 366, ok: true, ms: 4900, reward: 2, wrongPenalty: 0.5 },
    ]),
  },
  {
    id: "seed-ibps-02",
    title: "60s Blitz · IBPS Speed",
    presetId: "ibps-speed",
    mode: "blitz-60",
    completedAt: new Date(Date.now() - 1000 * 60 * 60 * 21).toISOString(),
    totalQuestions: 14,
    attempted: 13,
    correct: 12,
    wrong: 1,
    skipped: 1,
    netScore: 11.75,
    maxScore: 14,
    accuracyPct: 92.31,
    avgSecPerQ: 4.28,
    totalTimeSec: 59.9,
    percentile: 96.4,
    marking: EXAM_PRESETS["ibps-speed"].marking,
    operationStats: [],
    attempts: makeSeededAttempts("seed-ibps-02", [
      { op: "add", prompt: "245 + 198", expected: 443, ok: true, ms: 3200, reward: 1, wrongPenalty: 0.25 },
      { op: "sqrt", prompt: "√1296", expected: 36, ok: true, ms: 3900, reward: 1, wrongPenalty: 0.25 },
      { op: "mul", prompt: "29 × 16", expected: 464, ok: false, ms: 7900, reward: 1, wrongPenalty: 0.25 },
      { op: "div", prompt: "432 ÷ 16", expected: 27, ok: true, ms: 6800, reward: 1, wrongPenalty: 0.25 },
      { op: "sub", prompt: "604 − 219", expected: 385, ok: true, ms: 4200, reward: 1, wrongPenalty: 0.25 },
    ]),
  },
  {
    id: "seed-rrb-03",
    title: "RRB NTPC Rapid Set",
    presetId: "rrb-ntpc",
    mode: "set-25",
    completedAt: new Date(Date.now() - 1000 * 60 * 60 * 44).toISOString(),
    totalQuestions: 25,
    attempted: 23,
    correct: 19,
    wrong: 4,
    skipped: 2,
    netScore: 17.68,
    maxScore: 25,
    accuracyPct: 82.61,
    avgSecPerQ: 5.84,
    totalTimeSec: 146,
    percentile: 86.1,
    marking: EXAM_PRESETS["rrb-ntpc"].marking,
    operationStats: [],
    attempts: makeSeededAttempts("seed-rrb-03", [
      { op: "div", prompt: "504 ÷ 14", expected: 36, ok: false, ms: 9200, reward: 1, wrongPenalty: 0.33 },
      { op: "mul", prompt: "24 × 17", expected: 408, ok: true, ms: 7800, reward: 1, wrongPenalty: 0.33 },
      { op: "add", prompt: "189 + 144", expected: 333, ok: true, ms: 3900, reward: 1, wrongPenalty: 0.33 },
      { op: "sub", prompt: "312 − 127", expected: 185, ok: true, ms: 4800, reward: 1, wrongPenalty: 0.33 },
    ]),
  },
  {
    id: "seed-cat-04",
    title: "Aptitude Blitz · Hard Squares",
    presetId: "aptitude-blitz",
    mode: "custom",
    completedAt: new Date(Date.now() - 1000 * 60 * 60 * 70).toISOString(),
    totalQuestions: 15,
    attempted: 14,
    correct: 12,
    wrong: 2,
    skipped: 1,
    netScore: 34,
    maxScore: 45,
    accuracyPct: 85.71,
    avgSecPerQ: 6.14,
    totalTimeSec: 92.1,
    percentile: 91.5,
    marking: EXAM_PRESETS["aptitude-blitz"].marking,
    operationStats: [],
    attempts: makeSeededAttempts("seed-cat-04", [
      { op: "sqrt", prompt: "√4096", expected: 64, ok: true, ms: 4900, reward: 3, wrongPenalty: 1 },
      { op: "mul", prompt: "46 × 23", expected: 1058, ok: true, ms: 8900, reward: 3, wrongPenalty: 1 },
      { op: "div", prompt: "1008 ÷ 24", expected: 42, ok: true, ms: 8700, reward: 3, wrongPenalty: 1 },
    ]),
  },
];

export const INITIAL_SEED_SESSIONS: SessionSummary[] = RAW_SEED_SESSIONS.map((s) => ({
  ...s,
  operationStats: computeOperationStats(s.attempts),
}));

export function buildOverviewFromSessions(sessions: SessionSummary[]): DashboardOverview {
  const source = sessions.length > 0 ? sessions : INITIAL_SEED_SESSIONS;
  const allAttempts = source.flatMap((s) => s.attempts);
  const matrix: OperationStat[] = computeOperationStats(allAttempts);

  const netScoreAvg = round2(
    source.reduce((sum, s) => sum + (s.maxScore > 0 ? (s.netScore / s.maxScore) * 100 : 0), 0) /
      source.length
  );
  const accuracyPct = round2(
    source.reduce((sum, s) => sum + s.accuracyPct, 0) / source.length
  );
  const avgSecPerQ = round2(
    source.reduce((sum, s) => sum + s.avgSecPerQ, 0) / source.length
  );
  const percentile = round2(
    source.reduce((sum, s) => sum + s.percentile, 0) / source.length
  );

  return {
    netScoreAvg,
    netScoreDelta: 4.2,
    accuracyPct,
    accuracyDelta: 2.1,
    avgSecPerQ,
    avgSecDelta: -0.45,
    percentile,
    percentileDelta: 3.4,
    totalDrills: source.length,
    streakDays: Math.min(30, source.length + 2),
    operationMatrix: matrix,
    recentSessions: source.slice(0, 8),
  };
}

