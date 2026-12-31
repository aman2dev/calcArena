import {
  ALL_OPERATIONS,
  OPERATION_META,
  type AttemptStatus,
  type DrillMode,
  type ExamPresetId,
  type MarkingScheme,
  type Operation,
  type OperationStat,
  type QuestionAttempt,
  type RoomParticipant,
  type SessionSummary,
} from "./types";

export function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

export function formatScore(value: number, showPlus = false): string {
  const rounded = round2(value);
  const abs = Math.abs(rounded);
  const text = Number.isInteger(abs) ? String(abs) : abs.toFixed(2).replace(/0$/, "");
  if (rounded < 0) return `−${text}`;
  if (rounded > 0 && showPlus) return `+${text}`;
  return text;
}

export function formatSeconds(sec: number): string {
  return `${sec.toFixed(2)}s`;
}

export function computeQuestionScore(
  status: AttemptStatus,
  scheme: MarkingScheme
): number {
  switch (status) {
    case "correct":
      return round2(scheme.correct);
    case "wrong":
      return round2(-Math.abs(scheme.wrong));
    case "skipped":
    case "timeout":
      return round2(scheme.skip);
  }
}

export function classifyPace(avgSec: number, targetSec: number): "fast" | "steady" | "slow" {
  if (avgSec <= targetSec * 0.9) return "fast";
  if (avgSec <= targetSec * 1.2) return "steady";
  return "slow";
}

export function computeOperationStats(
  attempts: readonly QuestionAttempt[],
  includeOps: readonly Operation[] = ALL_OPERATIONS
): OperationStat[] {
  return includeOps.map((op) => {
    const group = attempts.filter((a) => a.operation === op);
    const attempted = group.filter((a) => a.status === "correct" || a.status === "wrong").length;
    const correct = group.filter((a) => a.status === "correct").length;
    const wrong = group.filter((a) => a.status === "wrong").length;
    const skipped = group.filter((a) => a.status === "skipped" || a.status === "timeout").length;
    const accuracyPct = attempted > 0 ? round2((correct / attempted) * 100) : 0;
    const timed = group.filter((a) => a.timeMs > 0);
    const avgSec =
      timed.length > 0
        ? round2(timed.reduce((sum, a) => sum + a.timeMs, 0) / timed.length / 1000)
        : 0;
    const targetSec = OPERATION_META[op].targetSec;
    return {
      operation: op,
      attempted,
      correct,
      wrong,
      skipped,
      accuracyPct,
      avgSec,
      targetSec,
      pace: avgSec > 0 ? classifyPace(avgSec, targetSec) : "steady",
    };
  });
}

export function estimatePercentile(accuracyPct: number, avgSecPerQ: number): number {
  if (accuracyPct <= 0) return 10;
  const speedBonus = Math.max(-18, Math.min(22, (8.5 - avgSecPerQ) * 4.5));
  const raw = 20 + accuracyPct * 0.68 + speedBonus;
  return round2(Math.max(12, Math.min(99.6, raw)));
}

export function summarizeSession(params: {
  id: string;
  title: string;
  presetId: ExamPresetId;
  mode: DrillMode;
  totalQuestions: number;
  marking: MarkingScheme;
  attempts: QuestionAttempt[];
  completedAt?: string;
}): SessionSummary {
  const { attempts, marking } = params;
  const correct = attempts.filter((a) => a.status === "correct").length;
  const wrong = attempts.filter((a) => a.status === "wrong").length;
  const skipped = attempts.filter((a) => a.status === "skipped" || a.status === "timeout").length;
  const attempted = correct + wrong;
  const netScore = round2(attempts.reduce((sum, a) => sum + a.deltaScore, 0));
  const maxScore = round2(params.totalQuestions * marking.correct);
  const accuracyPct = attempted > 0 ? round2((correct / attempted) * 100) : 0;
  const totalTimeMs = attempts.reduce((sum, a) => sum + a.timeMs, 0);
  const totalTimeSec = round2(totalTimeMs / 1000);
  const avgSecPerQ = attempts.length > 0 ? round2(totalTimeSec / attempts.length) : 0;
  const percentile = estimatePercentile(accuracyPct, avgSecPerQ || 10);

  return {
    id: params.id,
    title: params.title,
    presetId: params.presetId,
    mode: params.mode,
    completedAt: params.completedAt ?? new Date().toISOString(),
    totalQuestions: params.totalQuestions,
    attempted,
    correct,
    wrong,
    skipped,
    netScore,
    maxScore,
    accuracyPct,
    avgSecPerQ,
    totalTimeSec,
    percentile,
    marking,
    operationStats: computeOperationStats(attempts),
    attempts,
  };
}

export function rankParticipants(
  participants: readonly RoomParticipant[],
  speedTiebreaker: boolean
): RoomParticipant[] {
  const sorted = [...participants].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (speedTiebreaker && a.avgSec !== b.avgSec) {
      if (a.avgSec === 0) return 1;
      if (b.avgSec === 0) return -1;
      return a.avgSec - b.avgSec;
    }
    if (b.accuracyPct !== a.accuracyPct) return b.accuracyPct - a.accuracyPct;
    return a.handle.localeCompare(b.handle);
  });

  return sorted.map((p, idx) => ({ ...p, rank: idx + 1 }));
}

