"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  EXAM_PRESETS,
  type DrillConfig,
  type RoomClientAdapter,
  type SessionSummary,
  type SoloEngineAdapter,
} from "@calcarena/math-engine";
import { getRoomAdapter, getSoloAdapter } from "@/lib/adapters";

const HANDLE_KEY = "calcarena.handle.v1";

interface AppContextValue {
  soloAdapter: SoloEngineAdapter;
  roomAdapter: RoomClientAdapter;
  handle: string;
  setHandle: (next: string) => void;
  pendingDrillConfig: DrillConfig;
  setPendingDrillConfig: (config: DrillConfig) => void;
  lastMistakeReview: SessionSummary | null;
  setLastMistakeReview: (summary: SessionSummary | null) => void;
}

const DEFAULT_DRILL_CONFIG: DrillConfig = {
  mode: "set-25",
  presetId: "ssc-cgl",
  operations: [...EXAM_PRESETS["ssc-cgl"].operations],
  difficulty: EXAM_PRESETS["ssc-cgl"].difficulty,
  questionCount: 25,
  durationSec: null,
  secondsPerQuestion: EXAM_PRESETS["ssc-cgl"].secondsPerQuestion,
  marking: { ...EXAM_PRESETS["ssc-cgl"].marking },
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProviders({ children }: { children: ReactNode }) {
  const [soloAdapter] = useState<SoloEngineAdapter>(() => getSoloAdapter());
  const [roomAdapter] = useState<RoomClientAdapter>(() => getRoomAdapter());
  const [handle, setHandleState] = useState("Aspirant_01");
  const [pendingDrillConfig, setPendingDrillConfig] =
    useState<DrillConfig>(DEFAULT_DRILL_CONFIG);
  const [lastMistakeReview, setLastMistakeReview] = useState<SessionSummary | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(HANDLE_KEY);
      if (saved && saved.trim().length > 0) {
        setHandleState(saved.trim().slice(0, 20));
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const setHandle = useCallback((next: string) => {
    const cleaned = next.trim().slice(0, 20) || "Aspirant_01";
    setHandleState(cleaned);
    try {
      window.localStorage.setItem(HANDLE_KEY, cleaned);
    } catch {
      // ignore storage errors
    }
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      soloAdapter,
      roomAdapter,
      handle,
      setHandle,
      pendingDrillConfig,
      setPendingDrillConfig,
      lastMistakeReview,
      setLastMistakeReview,
    }),
    [
      soloAdapter,
      roomAdapter,
      handle,
      setHandle,
      pendingDrillConfig,
      lastMistakeReview,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useCalcArena() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useCalcArena must be used within AppProviders");
  }
  return ctx;
}

