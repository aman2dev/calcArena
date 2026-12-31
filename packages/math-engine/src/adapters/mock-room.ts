import { generateQuestionSet } from "../generator";
import { EXAM_PRESETS } from "../presets";
import { createRng, generateRoomCode, normalizeRoomCode } from "../prng";
import { computeQuestionScore, rankParticipants, round2 } from "../scoring";
import type {
  QuestionAttempt,
  RoomConfig,
  RoomParticipant,
  RoomState,
} from "../types";
import type {
  CreateRoomInput,
  JoinRoomInput,
  RoomClientAdapter,
  RoomStateListener,
} from "./types";

const BOT_ROSTER = [
  { id: "bot-ananya", handle: "Ananya_IBPS", skill: 0.88, speedFactor: 0.9 },
  { id: "bot-rohan", handle: "Rohan_CGL", skill: 0.82, speedFactor: 1.05 },
  { id: "bot-vikram", handle: "Vikram_RRB", skill: 0.78, speedFactor: 1.12 },
];

interface ManagedRoom {
  state: RoomState;
  listeners: Set<RoomStateListener>;
  timers: ReturnType<typeof setTimeout>[];
  interval?: ReturnType<typeof setInterval>;
}

/**
 * In-memory multiplayer simulator implementing RoomClientAdapter.
 *
 * TODO (Realtime Integration):
 * - Replace internal timers & Map state with Socket.io or Supabase Realtime channel bindings.
 * - Authenticate room joins and enforce authoritative server clock (`phaseEndsAt`) and answer grading.
 * - Broadcast `room:state`, `question:advance`, and `match:finished` events to subscribed listeners.
 */
export class MockRoomClientAdapter implements RoomClientAdapter {
  private rooms = new Map<string, ManagedRoom>();
  private localPlayerId = "player-local";

  private getOrCreateManaged(codeRaw: string, handle = "You", customConfig?: RoomConfig): ManagedRoom {
    const code = normalizeRoomCode(codeRaw) || "SSC409";
    const existing = this.rooms.get(code);
    if (existing) return existing;

    const preset = EXAM_PRESETS["ssc-cgl"];
    const config: RoomConfig = customConfig ?? {
      presetId: preset.id,
      name: `${preset.name} Duel`,
      operations: [...preset.operations],
      difficulty: preset.difficulty,
      questionCount: 8,
      secondsPerQuestion: 12,
      marking: { ...preset.marking },
      speedTiebreaker: true,
      seed: `room-${code}`,
    };

    const questions = generateQuestionSet({
      seed: config.seed,
      count: config.questionCount,
      operations: config.operations,
      difficulty: config.difficulty,
    });

    const participants: RoomParticipant[] = rankParticipants(
      [
        {
          id: this.localPlayerId,
          handle,
          isHost: true,
          isLocal: true,
          isReady: true,
          score: 0,
          correct: 0,
          wrong: 0,
          skipped: 0,
          answeredCount: 0,
          totalTimeMs: 0,
          avgSec: 0,
          accuracyPct: 0,
          rank: 1,
          currentSubmitted: false,
          lastDelta: null,
          status: "online",
        },
        ...BOT_ROSTER.map((bot) => ({
          id: bot.id,
          handle: bot.handle,
          isHost: false,
          isLocal: false,
          isReady: true,
          score: 0,
          correct: 0,
          wrong: 0,
          skipped: 0,
          answeredCount: 0,
          totalTimeMs: 0,
          avgSec: 0,
          accuracyPct: 0,
          rank: 2,
          currentSubmitted: false,
          lastDelta: null,
          status: "online" as const,
        })),
      ],
      config.speedTiebreaker
    );

    const managed: ManagedRoom = {
      state: {
        code,
        status: "lobby",
        config,
        participants,
        questions,
        currentQuestionIndex: 0,
        phaseEndsAt: Date.now() + 60_000,
        serverTimeOffsetMs: 0,
        localPlayerId: this.localPlayerId,
        localAttempts: [],
        rematchCount: 0,
      },
      listeners: new Set(),
      timers: [],
    };

    this.rooms.set(code, managed);
    return managed;
  }

  private clearTimers(room: ManagedRoom): void {
    room.timers.forEach((t) => clearTimeout(t));
    room.timers = [];
    if (room.interval) {
      clearInterval(room.interval);
      room.interval = undefined;
    }
  }

  private emit(room: ManagedRoom): void {
    const snapshot: RoomState = {
      ...room.state,
      config: { ...room.state.config, operations: [...room.state.config.operations] },
      participants: room.state.participants.map((p) => ({ ...p })),
      localAttempts: [...room.state.localAttempts],
    };
    room.listeners.forEach((listener) => listener(snapshot));
  }

  private scheduleBotsForCurrentQuestion(room: ManagedRoom): void {
    const qIndex = room.state.currentQuestionIndex;
    const rng = createRng(`${room.state.config.seed}-q${qIndex}-r${room.state.rematchCount}`);
    const maxMs = Math.max(3000, (room.state.config.secondsPerQuestion - 1) * 1000);

    BOT_ROSTER.forEach((bot) => {
      const delayMs = Math.round(
        Math.min(maxMs, 2200 + rng() * 5200 * bot.speedFactor)
      );
      const timer = setTimeout(() => {
        if (room.state.status !== "active" || room.state.currentQuestionIndex !== qIndex) {
          return;
        }
        const isCorrect = rng() < bot.skill;
        const delta = computeQuestionScore(
          isCorrect ? "correct" : "wrong",
          room.state.config.marking
        );
        room.state.participants = rankParticipants(
          room.state.participants.map((p) => {
            if (p.id !== bot.id || p.currentSubmitted) return p;
            const correct = p.correct + (isCorrect ? 1 : 0);
            const wrong = p.wrong + (isCorrect ? 0 : 1);
            const answeredCount = p.answeredCount + 1;
            const totalTimeMs = p.totalTimeMs + delayMs;
            return {
              ...p,
              score: round2(p.score + delta),
              correct,
              wrong,
              answeredCount,
              totalTimeMs,
              avgSec: round2(totalTimeMs / answeredCount / 1000),
              accuracyPct: round2((correct / answeredCount) * 100),
              currentSubmitted: true,
              lastDelta: delta,
              status: "submitted" as const,
            };
          }),
          room.state.config.speedTiebreaker
        );
        this.emit(room);
        this.maybeAdvanceQuestion(room);
      }, delayMs);
      room.timers.push(timer);
    });

    // Auto-advance timer when per-question clock expires
    const roundTimer = setTimeout(() => {
      if (room.state.status !== "active" || room.state.currentQuestionIndex !== qIndex) {
        return;
      }
      this.advanceQuestion(room);
    }, room.state.config.secondsPerQuestion * 1000 + 150);
    room.timers.push(roundTimer);
  }

  private maybeAdvanceQuestion(room: ManagedRoom): void {
    const allSubmitted = room.state.participants.every((p) => p.currentSubmitted);
    if (!allSubmitted || room.state.status !== "active") return;
    const t = setTimeout(() => {
      if (room.state.status === "active") {
        this.advanceQuestion(room);
      }
    }, 650);
    room.timers.push(t);
  }

  private advanceQuestion(room: ManagedRoom): void {
    this.clearTimers(room);
    const currentQ = room.state.questions[room.state.currentQuestionIndex];
    const localPlayer = room.state.participants.find((p) => p.isLocal);
    if (currentQ && localPlayer && !localPlayer.currentSubmitted) {
      const attempt: QuestionAttempt = {
        questionId: currentQ.id,
        operation: currentQ.operation,
        prompt: currentQ.prompt,
        expectedAnswer: currentQ.answer,
        submittedAnswer: null,
        status: "timeout",
        timeMs: room.state.config.secondsPerQuestion * 1000,
        deltaScore: computeQuestionScore("timeout", room.state.config.marking),
        answeredAt: Date.now(),
      };
      room.state.localAttempts.push(attempt);
      room.state.participants = room.state.participants.map((p) =>
        p.isLocal
          ? {
              ...p,
              skipped: p.skipped + 1,
              currentSubmitted: true,
              lastDelta: attempt.deltaScore,
            }
          : p
      );
    }

    const nextIndex = room.state.currentQuestionIndex + 1;
    if (nextIndex >= room.state.questions.length) {
      room.state.status = "finished";
      room.state.participants = rankParticipants(
        room.state.participants.map((p) => ({
          ...p,
          currentSubmitted: false,
          status: "done" as const,
        })),
        room.state.config.speedTiebreaker
      );
      this.emit(room);
      return;
    }

    room.state.currentQuestionIndex = nextIndex;
    room.state.phaseEndsAt = Date.now() + room.state.config.secondsPerQuestion * 1000;
    room.state.participants = room.state.participants.map((p) => ({
      ...p,
      currentSubmitted: false,
      status: "thinking" as const,
    }));
    this.emit(room);
    this.scheduleBotsForCurrentQuestion(room);
  }

  getState(code: string): RoomState | null {
    const room = this.rooms.get(normalizeRoomCode(code));
    return room ? room.state : null;
  }

  ensureRoom(code: string, handle = "You"): RoomState {
    return this.getOrCreateManaged(code, handle).state;
  }

  async createRoom(input: CreateRoomInput): Promise<RoomState> {
    const code = generateRoomCode();
    const seed = input.config.seed ?? `room-${code}-${Date.now().toString(36)}`;
    const roomConfig: RoomConfig = {
      ...input.config,
      seed,
    };
    const room = this.getOrCreateManaged(code, input.handle || "You", roomConfig);
    this.emit(room);
    return room.state;
  }

  async joinRoom(input: JoinRoomInput): Promise<RoomState> {
    const code = normalizeRoomCode(input.code) || "SSC409";
    const room = this.getOrCreateManaged(code, input.handle || "You");
    room.state.participants = room.state.participants.map((p) =>
      p.isLocal ? { ...p, handle: input.handle.trim() || p.handle, isReady: true } : p
    );
    this.emit(room);
    return room.state;
  }

  async setReady(code: string, isReady: boolean): Promise<RoomState> {
    const room = this.getOrCreateManaged(code);
    room.state.participants = room.state.participants.map((p) =>
      p.isLocal ? { ...p, isReady } : p
    );
    this.emit(room);
    return room.state;
  }

  async startMatch(code: string): Promise<RoomState> {
    const room = this.getOrCreateManaged(code);
    this.clearTimers(room);
    room.state.status = "countdown";
    room.state.phaseEndsAt = Date.now() + 3000;
    room.state.currentQuestionIndex = 0;
    room.state.localAttempts = [];
    room.state.participants = rankParticipants(
      room.state.participants.map((p) => ({
        ...p,
        score: 0,
        correct: 0,
        wrong: 0,
        skipped: 0,
        answeredCount: 0,
        totalTimeMs: 0,
        avgSec: 0,
        accuracyPct: 0,
        currentSubmitted: false,
        lastDelta: null,
        status: "thinking" as const,
      })),
      room.state.config.speedTiebreaker
    );
    this.emit(room);

    const startTimer = setTimeout(() => {
      room.state.status = "active";
      room.state.phaseEndsAt = Date.now() + room.state.config.secondsPerQuestion * 1000;
      this.emit(room);
      this.scheduleBotsForCurrentQuestion(room);
    }, 3000);
    room.timers.push(startTimer);

    return room.state;
  }

  async submitAnswer(
    code: string,
    questionId: string,
    rawInput: string,
    timeMs: number
  ): Promise<{ state: RoomState; attempt: QuestionAttempt }> {
    const room = this.getOrCreateManaged(code);
    const question =
      room.state.questions.find((q) => q.id === questionId) ??
      room.state.questions[room.state.currentQuestionIndex];
    if (!question) {
      throw new Error("Question not found");
    }

    const trimmed = rawInput.trim();
    const numeric = Number(trimmed);
    const isValid = trimmed !== "" && Number.isFinite(numeric);
    const status = !isValid
      ? "skipped"
      : numeric === question.answer
        ? "correct"
        : "wrong";
    const deltaScore = computeQuestionScore(status, room.state.config.marking);

    const attempt: QuestionAttempt = {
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

    if (!room.state.localAttempts.some((a) => a.questionId === question.id)) {
      room.state.localAttempts.push(attempt);
    }

    room.state.participants = rankParticipants(
      room.state.participants.map((p) => {
        if (!p.isLocal) return p;
        const correct = p.correct + (status === "correct" ? 1 : 0);
        const wrong = p.wrong + (status === "wrong" ? 1 : 0);
        const skipped = p.skipped + (status === "skipped" ? 1 : 0);
        const answeredCount = correct + wrong;
        const totalTimeMs = p.totalTimeMs + attempt.timeMs;
        return {
          ...p,
          score: round2(p.score + deltaScore),
          correct,
          wrong,
          skipped,
          answeredCount,
          totalTimeMs,
          avgSec: answeredCount > 0 ? round2(totalTimeMs / answeredCount / 1000) : p.avgSec,
          accuracyPct: answeredCount > 0 ? round2((correct / answeredCount) * 100) : p.accuracyPct,
          currentSubmitted: true,
          lastDelta: deltaScore,
          status: "submitted" as const,
        };
      }),
      room.state.config.speedTiebreaker
    );

    this.emit(room);
    this.maybeAdvanceQuestion(room);
    return { state: room.state, attempt };
  }

  async skipQuestion(
    code: string,
    questionId: string,
    timeMs: number,
    isTimeout = false
  ): Promise<{ state: RoomState; attempt: QuestionAttempt }> {
    const room = this.getOrCreateManaged(code);
    const question =
      room.state.questions.find((q) => q.id === questionId) ??
      room.state.questions[room.state.currentQuestionIndex];
    if (!question) {
      throw new Error("Question not found");
    }

    const status = isTimeout ? "timeout" : "skipped";
    const deltaScore = computeQuestionScore(status, room.state.config.marking);
    const attempt: QuestionAttempt = {
      questionId: question.id,
      operation: question.operation,
      prompt: question.prompt,
      expectedAnswer: question.answer,
      submittedAnswer: null,
      status,
      timeMs: Math.max(100, Math.round(timeMs)),
      deltaScore,
      answeredAt: Date.now(),
    };

    if (!room.state.localAttempts.some((a) => a.questionId === question.id)) {
      room.state.localAttempts.push(attempt);
    }

    room.state.participants = rankParticipants(
      room.state.participants.map((p) =>
        p.isLocal
          ? {
              ...p,
              skipped: p.skipped + 1,
              currentSubmitted: true,
              lastDelta: deltaScore,
              status: "submitted" as const,
            }
          : p
      ),
      room.state.config.speedTiebreaker
    );

    this.emit(room);
    this.maybeAdvanceQuestion(room);
    return { state: room.state, attempt };
  }

  async requestRematch(code: string): Promise<RoomState> {
    const room = this.getOrCreateManaged(code);
    this.clearTimers(room);
    room.state.rematchCount += 1;
    room.state.config.seed = `room-${room.state.code}-r${room.state.rematchCount}`;
    room.state.questions = generateQuestionSet({
      seed: room.state.config.seed,
      count: room.state.config.questionCount,
      operations: room.state.config.operations,
      difficulty: room.state.config.difficulty,
    });
    return this.startMatch(code);
  }

  subscribe(code: string, listener: RoomStateListener): () => void {
    const room = this.getOrCreateManaged(code);
    room.listeners.add(listener);
    listener(room.state);
    return () => {
      room.listeners.delete(listener);
    };
  }

  leaveRoom(code: string): void {
    const room = this.rooms.get(normalizeRoomCode(code));
    if (!room) return;
    if (room.listeners.size === 0) {
      this.clearTimers(room);
    }
  }

  dispose(): void {
    this.rooms.forEach((room) => this.clearTimers(room));
    this.rooms.clear();
  }
}

