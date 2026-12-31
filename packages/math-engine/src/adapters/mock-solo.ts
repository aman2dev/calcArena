import { generateQuestionSet } from "../generator";
import { INITIAL_SEED_SESSIONS, buildOverviewFromSessions } from "../mock-data";
import { EXAM_PRESETS } from "../presets";
import { computeQuestionScore, summarizeSession } from "../scoring";
import type {
  DashboardOverview,
  DrillConfig,
  MathQuestion,
  QuestionAttempt,
  SessionSummary,
} from "../types";
import type { ActiveSoloSession, SoloEngineAdapter } from "./types";

const STORAGE_KEY = "calcarena.solo.history.v1";

function canUseStorage(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function readStoredSessions(): SessionSummary[] {
  if (!canUseStorage()) return [...INITIAL_SEED_SESSIONS];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [...INITIAL_SEED_SESSIONS];
    const parsed = JSON.parse(raw) as SessionSummary[];
    if (!Array.isArray(parsed) || parsed.length === 0) return [...INITIAL_SEED_SESSIONS];
    return parsed;
  } catch {
    return [...INITIAL_SEED_SESSIONS];
  }
}

function writeStoredSessions(sessions: SessionSummary[]): void {
  if (!canUseStorage()) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions.slice(0, 30)));
  } catch {
    // Ignore storage quota issues in preview mode
  }
}

/**
 * Client-side mock implementation of SoloEngineAdapter.
 * TODO: Replace persistence methods with server API calls once backend is introduced.
 */
export class MockSoloEngineAdapter implements SoloEngineAdapter {
  createSession(config: DrillConfig): ActiveSoloSession {
    const id = `solo-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    const seed = config.seed ?? `${config.presetId}-${id}`;
    const count = config.mode === "blitz-60" ? Math.max(config.questionCount, 40) : config.questionCount;
    const questions = generateQuestionSet({
      seed,
      count,
      operations: config.operations,
      difficulty: config.difficulty,
    });

    return {
      id,
      config,
      questions,
      startedAt: Date.now(),
    };
  }

  evaluateAnswer(
    session: ActiveSoloSession,
    question: MathQuestion,
    rawInput: string,
    timeMs: number
  ): QuestionAttempt {
    const trimmed = rawInput.trim();
    const numeric = Number(trimmed);
    const isValid = trimmed !== "" && Number.isFinite(numeric);
    const status = !isValid
      ? "skipped"
      : numeric === question.answer
        ? "correct"
        : "wrong";
    const deltaScore = computeQuestionScore(status, session.config.marking);

    return {
      questionId: question.id,
      operation: question.operation,
      prompt: question.prompt,
      expectedAnswer: question.answer,
      submittedAnswer: isValid ? numeric : null,
      status,
      timeMs: Math.max(120, Math.round(timeMs)),
      deltaScore,
      answeredAt: Date.now(),
    };
  }

  skipQuestion(
    session: ActiveSoloSession,
    question: MathQuestion,
    timeMs: number,
    isTimeout = false
  ): QuestionAttempt {
    const status = isTimeout ? "timeout" : "skipped";
    return {
      questionId: question.id,
      operation: question.operation,
      prompt: question.prompt,
      expectedAnswer: question.answer,
      submittedAnswer: null,
      status,
      timeMs: Math.max(100, Math.round(timeMs)),
      deltaScore: computeQuestionScore(status, session.config.marking),
      answeredAt: Date.now(),
    };
  }

  finishSession(
    session: ActiveSoloSession,
    attempts: QuestionAttempt[],
    title?: string
  ): SessionSummary {
    const preset = EXAM_PRESETS[session.config.presetId];
    const resolvedTitle =
      title ??
      (session.config.mode === "blitz-60"
        ? `60s Blitz · ${preset.badge}`
        : `${preset.name} · ${session.config.questionCount}Q`);

    const totalQuestions =
      session.config.mode === "blitz-60"
        ? Math.max(attempts.length, 1)
        : session.config.questionCount;

    const summary = summarizeSession({
      id: session.id,
      title: resolvedTitle,
      presetId: session.config.presetId,
      mode: session.config.mode,
      totalQuestions,
      marking: session.config.marking,
      attempts,
    });

    const existing = readStoredSessions();
    writeStoredSessions([summary, ...existing]);
    return summary;
  }

  getHistory(): SessionSummary[] {
    return readStoredSessions();
  }

  getOverview(): DashboardOverview {
    return buildOverviewFromSessions(readStoredSessions());
  }

  clearHistory(): void {
    writeStoredSessions([]);
  }
}

