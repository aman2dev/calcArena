import type {
  DashboardOverview,
  DrillConfig,
  MathQuestion,
  QuestionAttempt,
  RoomConfig,
  RoomState,
  SessionSummary,
} from "../types";

export interface ActiveSoloSession {
  id: string;
  config: DrillConfig;
  questions: MathQuestion[];
  startedAt: number;
}

/**
 * Seam for solo drill state & scoring persistence.
 * Replace MockSoloEngineAdapter with an API-backed implementation when a backend is added.
 */
export interface SoloEngineAdapter {
  createSession(config: DrillConfig): ActiveSoloSession;
  evaluateAnswer(
    session: ActiveSoloSession,
    question: MathQuestion,
    rawInput: string,
    timeMs: number
  ): QuestionAttempt;
  skipQuestion(
    session: ActiveSoloSession,
    question: MathQuestion,
    timeMs: number,
    isTimeout?: boolean
  ): QuestionAttempt;
  finishSession(
    session: ActiveSoloSession,
    attempts: QuestionAttempt[],
    title?: string
  ): SessionSummary;
  getHistory(): SessionSummary[];
  getOverview(): DashboardOverview;
  clearHistory(): void;
}

export type RoomStateListener = (state: RoomState) => void;

export interface CreateRoomInput {
  handle: string;
  config: Omit<RoomConfig, "seed"> & { seed?: string };
}

export interface JoinRoomInput {
  code: string;
  handle: string;
}

/**
 * Seam for realtime multiplayer room synchronization.
 * Swap MockRoomClientAdapter with Socket.io or Supabase Realtime without touching page components.
 */
export interface RoomClientAdapter {
  getState(code: string): RoomState | null;
  ensureRoom(code: string, handle?: string): RoomState;
  createRoom(input: CreateRoomInput): Promise<RoomState>;
  joinRoom(input: JoinRoomInput): Promise<RoomState>;
  setReady(code: string, isReady: boolean): Promise<RoomState>;
  startMatch(code: string): Promise<RoomState>;
  submitAnswer(
    code: string,
    questionId: string,
    rawInput: string,
    timeMs: number
  ): Promise<{ state: RoomState; attempt: QuestionAttempt }>;
  skipQuestion(
    code: string,
    questionId: string,
    timeMs: number,
    isTimeout?: boolean
  ): Promise<{ state: RoomState; attempt: QuestionAttempt }>;
  requestRematch(code: string): Promise<RoomState>;
  subscribe(code: string, listener: RoomStateListener): () => void;
  leaveRoom(code: string): void;
  dispose(): void;
}

