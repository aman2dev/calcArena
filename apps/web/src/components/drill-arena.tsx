"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Delete,
  Keyboard,
  RotateCcw,
  SkipForward,
  Timer,
  X,
} from "lucide-react";
import {
  EXAM_PRESETS,
  formatScore,
  OPERATION_META,
  type ActiveSoloSession,
  type QuestionAttempt,
  type SessionSummary,
} from "@calcarena/math-engine";
import { Badge, Button, GlassCard } from "@calcarena/ui";
import { useCalcArena } from "@/components/app-providers";

const NUMPAD_KEYS = ["7", "8", "9", "4", "5", "6", "1", "2", "3", "−", "0", "⌫"] as const;

export function DrillArena() {
  const { soloAdapter, pendingDrillConfig } = useCalcArena();

  const [session, setSession] = useState<ActiveSoloSession>(() =>
    soloAdapter.createSession(pendingDrillConfig)
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [input, setInput] = useState("");
  const [attempts, setAttempts] = useState<QuestionAttempt[]>([]);
  const [summary, setSummary] = useState<SessionSummary | null>(null);
  const [showNumpad, setShowNumpad] = useState(false);
  const [questionStartedAt, setQuestionStartedAt] = useState<number>(() => Date.now());
  const [elapsedMs, setElapsedMs] = useState(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const finishedRef = useRef(false);

  const isBlitz = session.config.durationSec !== null;
  const durationMs = (session.config.durationSec ?? 60) * 1000;
  const currentQuestion = session.questions[currentIndex];
  const preset = EXAM_PRESETS[session.config.presetId];

  const runningNetScore = useMemo(
    () => attempts.reduce((sum, a) => sum + a.deltaScore, 0),
    [attempts]
  );

  const completeDrill = useCallback(
    (finalAttempts: QuestionAttempt[]) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      const done = soloAdapter.finishSession(session, finalAttempts);
      setSummary(done);
    },
    [session, soloAdapter]
  );

  // Focus input on question change
  useEffect(() => {
    if (!summary && inputRef.current) {
      inputRef.current.focus();
    }
  }, [currentIndex, summary]);

  // Timer tick
  useEffect(() => {
    if (summary) return;
    const id = window.setInterval(() => {
      const ms = Date.now() - session.startedAt;
      setElapsedMs(ms);
      if (isBlitz && ms >= durationMs) {
        completeDrill(attempts);
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [session.startedAt, isBlitz, durationMs, summary, attempts, completeDrill]);

  const handleAdvance = useCallback(
    (attempt: QuestionAttempt) => {
      const nextAttempts = [...attempts, attempt];
      setAttempts(nextAttempts);
      setInput("");
      setQuestionStartedAt(Date.now());

      const nextIndex = currentIndex + 1;
      if (!isBlitz && nextIndex >= session.config.questionCount) {
        completeDrill(nextAttempts);
        return;
      }
      if (nextIndex >= session.questions.length) {
        completeDrill(nextAttempts);
        return;
      }
      setCurrentIndex(nextIndex);
    },
    [attempts, currentIndex, isBlitz, session, completeDrill]
  );

  function submitCurrent(e?: FormEvent) {
    e?.preventDefault();
    if (!currentQuestion || summary) return;
    if (input.trim() === "") return;
    const attempt = soloAdapter.evaluateAnswer(
      session,
      currentQuestion,
      input,
      Date.now() - questionStartedAt
    );
    handleAdvance(attempt);
  }

  function skipCurrent() {
    if (!currentQuestion || summary) return;
    const attempt = soloAdapter.skipQuestion(
      session,
      currentQuestion,
      Date.now() - questionStartedAt
    );
    handleAdvance(attempt);
  }

  function restartDrill() {
    finishedRef.current = false;
    const next = soloAdapter.createSession({
      ...pendingDrillConfig,
      seed: undefined,
    });
    setSession(next);
    setCurrentIndex(0);
    setInput("");
    setAttempts([]);
    setSummary(null);
    setElapsedMs(0);
    setQuestionStartedAt(Date.now());
  }

  function handleNumpadKey(key: (typeof NUMPAD_KEYS)[number]) {
    if (key === "⌫") {
      setInput((prev) => prev.slice(0, -1));
    } else if (key === "−") {
      setInput((prev) => (prev.startsWith("-") ? prev.slice(1) : `-${prev}`));
    } else {
      setInput((prev) => (prev.length >= 6 ? prev : `${prev}${key}`));
    }
    inputRef.current?.focus();
  }

  // Remaining / elapsed display
  const remainingSec = isBlitz ? Math.max(0, (durationMs - elapsedMs) / 1000) : elapsedMs / 1000;
  const timerTone = isBlitz
    ? remainingSec <= 5
      ? "text-red-300 border-red-400/35 bg-red-500/10"
      : remainingSec <= 15
        ? "text-amber-300 border-amber-400/35 bg-amber-500/10"
        : "text-white border-white/[0.14] bg-white/[0.05]"
    : "text-white border-white/[0.14] bg-white/[0.05]";

  const progressPct = isBlitz
    ? Math.max(0, Math.min(100, ((durationMs - elapsedMs) / durationMs) * 100))
    : Math.min(100, ((currentIndex + 1) / session.config.questionCount) * 100);

  if (summary) {
    const mistakes = summary.attempts.filter((a) => a.status !== "correct");
    return (
      <div className="mx-auto flex w-full max-w-[920px] flex-col gap-6 px-4 py-10 sm:px-6">
        <GlassCard variant="elevated" className="p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/[0.08] pb-5">
            <div>
              <Badge tone="emerald" className="mb-2 font-mono">
                Session Complete
              </Badge>
              <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {summary.title}
              </h1>
              <p className="mt-1 font-mono text-xs text-white/50 tabular-nums">
                {summary.correct} correct · {summary.wrong} wrong · {summary.skipped} skipped ·{" "}
                {summary.totalTimeSec.toFixed(1)}s total
              </p>
            </div>
            <div className="text-right">
              <div className="text-[11px] uppercase tracking-[0.09em] text-white/45">
                Net Score
              </div>
              <div className="font-mono text-4xl font-bold text-white tabular-nums">
                {formatScore(summary.netScore)}
                <span className="ml-1 text-lg text-white/35">
                  /{summary.maxScore}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-3.5">
              <div className="text-[10px] uppercase tracking-[0.08em] text-white/45">
                Accuracy
              </div>
              <div className="mt-1 font-mono text-xl font-semibold text-emerald-300 tabular-nums">
                {summary.accuracyPct.toFixed(1)}%
              </div>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-3.5">
              <div className="text-[10px] uppercase tracking-[0.08em] text-white/45">
                Avg Sec / Q
              </div>
              <div className="mt-1 font-mono text-xl font-semibold text-white tabular-nums">
                {summary.avgSecPerQ.toFixed(2)}s
              </div>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-3.5">
              <div className="text-[10px] uppercase tracking-[0.08em] text-white/45">
                Negative Hits
              </div>
              <div className="mt-1 font-mono text-xl font-semibold text-red-300 tabular-nums">
                {summary.wrong > 0
                  ? `−${(summary.wrong * summary.marking.wrong).toFixed(2).replace(/\.00$/, "")}`
                  : "0"}
              </div>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-3.5">
              <div className="text-[10px] uppercase tracking-[0.08em] text-white/45">
                Est. Percentile
              </div>
              <div className="mt-1 font-mono text-xl font-semibold text-amber-300 tabular-nums">
                {summary.percentile.toFixed(1)}
              </div>
            </div>
          </div>

          {mistakes.length > 0 && (
            <div className="mt-6">
              <h2 className="mb-3 text-sm font-semibold text-white">
                Review Mistakes & Skips ({mistakes.length})
              </h2>
              <div className="grid gap-2 sm:grid-cols-2">
                {mistakes.map((m) => (
                  <div
                    key={m.questionId}
                    className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-black/50 px-3.5 py-2.5"
                  >
                    <div>
                      <div className="font-mono text-sm font-semibold text-white tabular-nums">
                        {m.prompt} = {m.expectedAnswer}
                      </div>
                      <div className="font-mono text-[11px] text-white/45 tabular-nums">
                        You: {m.submittedAnswer !== null ? m.submittedAnswer : m.status} ·{" "}
                        {(m.timeMs / 1000).toFixed(2)}s
                      </div>
                    </div>
                    <Badge
                      tone={m.status === "wrong" ? "crimson" : "neutral"}
                      className="font-mono tabular-nums"
                    >
                      {formatScore(m.deltaScore, true)}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-5">
            <Link href="/dashboard">
              <Button variant="glass">
                <ArrowLeft className="h-4 w-4" />
                Back to Dashboard
              </Button>
            </Link>
            <div className="flex flex-wrap gap-2.5">
              <Button variant="primary" onClick={restartDrill}>
                <RotateCcw className="h-4 w-4" />
                Drill Again
              </Button>
            </div>
          </div>
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4.5rem)] w-full max-w-[820px] flex-col justify-between px-4 py-6 sm:px-6 sm:py-8">
      {/* Compact arena telemetry bar */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm" className="px-2">
                <ArrowLeft className="h-4 w-4" />
                Exit
              </Button>
            </Link>
            <Badge tone="neutral" className="font-mono">
              {preset.badge} · {isBlitz ? "60s Blitz" : `${session.config.questionCount}-Q Set`}
            </Badge>
            <Badge tone="crimson" className="font-mono tabular-nums">
              −{session.config.marking.wrong} wrong
            </Badge>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 rounded-lg border border-white/[0.12] bg-white/[0.04] px-3 py-1.5 font-mono text-xs tabular-nums">
              <span className="text-white/45">Net</span>
              <span
                className={
                  runningNetScore < 0
                    ? "font-semibold text-red-300"
                    : "font-semibold text-white"
                }
              >
                {formatScore(runningNetScore)}
              </span>
            </div>
            <div
              className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-sm font-semibold tabular-nums ${timerTone}`}
            >
              <Timer className="h-3.5 w-3.5" />
              {remainingSec.toFixed(1)}s
            </div>
          </div>
        </div>

        {/* Hairline progress bar */}
        <div className="h-1 w-full overflow-hidden rounded-full bg-white/[0.08]">
          <div
            className={`h-full transition-all duration-150 ${
              isBlitz && remainingSec <= 10 ? "bg-red-400" : "bg-white/80"
            }`}
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Distraction-free equation stage */}
      <div className="my-6 flex flex-col items-center">
        <GlassCard
          variant="elevated"
          className="w-full max-w-[600px] border-white/[0.14] px-6 py-9 text-center sm:px-10 sm:py-12"
        >
          {currentQuestion && (
            <>
              <div className="mb-5 flex items-center justify-center gap-3 font-mono text-xs uppercase tracking-[0.12em] text-white/45 tabular-nums">
                <span>
                  Q {currentIndex + 1}
                  {!isBlitz ? ` / ${session.config.questionCount}` : ""}
                </span>
                <span className="h-3 w-px bg-white/15" />
                <span>{OPERATION_META[currentQuestion.operation].label}</span>
                <span className="h-3 w-px bg-white/15" />
                <span>Target {currentQuestion.targetSec.toFixed(1)}s</span>
              </div>

              <div className="select-none font-mono text-5xl font-bold tracking-tight text-white tabular-nums sm:text-6xl md:text-7xl">
                {currentQuestion.prompt}
              </div>

              <form onSubmit={submitCurrent} className="mx-auto mt-8 flex max-w-[340px] flex-col gap-3">
                <input
                  ref={inputRef}
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  autoFocus
                  value={input}
                  onChange={(e) => setInput(e.target.value.replace(/[^0-9-]/g, ""))}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") {
                      e.preventDefault();
                      skipCurrent();
                    }
                  }}
                  placeholder="?"
                  aria-label="Enter numeric answer"
                  className="h-16 w-full rounded-xl border border-white/[0.2] bg-black/70 px-4 text-center font-mono text-3xl font-semibold text-white placeholder:text-white/20 tabular-nums transition-colors focus:border-white/60 focus:outline-none focus:ring-2 focus:ring-white/20"
                />

                <div className="grid grid-cols-[1fr_auto] gap-2">
                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    disabled={input.trim() === ""}
                    className="h-11 rounded-xl"
                  >
                    Submit
                    <span className="rounded border border-black/20 px-1.5 py-0.5 font-mono text-[10px] opacity-70">
                      ↵
                    </span>
                  </Button>
                  <Button
                    type="button"
                    variant="glass"
                    size="lg"
                    onClick={skipCurrent}
                    className="h-11 rounded-xl px-4"
                  >
                    <SkipForward className="h-4 w-4 text-white/70" />
                    Skip
                  </Button>
                </div>
              </form>

              <div className="mt-5 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowNumpad((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-white/60 transition-colors hover:border-white/[0.22] hover:text-white"
                >
                  <Keyboard className="h-3.5 w-3.5" />
                  {showNumpad ? "Hide Numpad" : "Show Numpad"}
                </button>
                <span className="hidden text-[11px] text-white/35 sm:inline">
                  Press <kbd className="font-mono text-white/55">Enter</kbd> to submit ·{" "}
                  <kbd className="font-mono text-white/55">Esc</kbd> to skip
                </span>
              </div>

              {showNumpad && (
                <div className="mx-auto mt-5 grid max-w-[280px] grid-cols-3 gap-2">
                  {NUMPAD_KEYS.map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleNumpadKey(key)}
                      className="flex h-12 items-center justify-center rounded-xl border border-white/[0.12] bg-white/[0.05] font-mono text-lg font-medium text-white transition-colors hover:border-white/[0.28] hover:bg-white/[0.1] active:scale-95"
                    >
                      {key === "⌫" ? <Delete className="h-4 w-4" /> : key}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </GlassCard>
      </div>

      {/* Compact feedback strip */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-[10px] font-medium uppercase tracking-[0.09em] text-white/40">
          <span>Recent Feedback</span>
          <span className="font-mono tabular-nums">
            {attempts.length} logged · +{session.config.marking.correct} / −{session.config.marking.wrong}
          </span>
        </div>
        <div className="flex min-h-[40px] flex-wrap items-center gap-2 rounded-xl border border-white/[0.08] bg-black/50 px-3 py-2 backdrop-blur-md">
          {attempts.length === 0 ? (
            <span className="font-mono text-xs text-white/35">
              Submit your first answer to see live delta scoring…
            </span>
          ) : (
            attempts
              .slice(-6)
              .reverse()
              .map((a) => (
                <span
                  key={a.questionId}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 font-mono text-xs tabular-nums ${
                    a.status === "correct"
                      ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
                      : a.status === "wrong"
                        ? "border-red-400/30 bg-red-400/10 text-red-300"
                        : "border-white/[0.12] bg-white/[0.04] text-white/55"
                  }`}
                >
                  {a.status === "correct" ? (
                    <Check className="h-3 w-3" />
                  ) : a.status === "wrong" ? (
                    <X className="h-3 w-3" />
                  ) : (
                    <SkipForward className="h-3 w-3" />
                  )}
                  <span>{a.prompt}</span>
                  <span className="opacity-75">{formatScore(a.deltaScore, true)}</span>
                </span>
              ))
          )}
        </div>
      </div>
    </div>
  );
}

