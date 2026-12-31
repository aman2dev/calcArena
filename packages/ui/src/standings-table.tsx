import { formatScore, type RoomParticipant } from "@calcarena/math-engine";
import { cn } from "./cn";

export interface StandingsTableProps {
  participants: readonly RoomParticipant[];
  compact?: boolean;
  showStatusDot?: boolean;
  className?: string;
}

export function StandingsTable({
  participants,
  compact = false,
  showStatusDot = true,
  className,
}: StandingsTableProps) {
  return (
    <div className={cn("w-full overflow-x-auto", className)}>
      <table className="w-full min-w-[320px] border-collapse text-left">
        <thead>
          <tr className="border-b border-white/[0.08] text-[10px] font-medium uppercase tracking-[0.09em] text-white/40">
            <th className={cn("pb-2 pr-2", compact ? "w-8" : "w-11")}>Rank</th>
            <th className="pb-2 pr-3">Handle</th>
            <th className="pb-2 px-2 text-right">Net</th>
            {!compact && <th className="pb-2 px-2 text-right">Acc %</th>}
            <th className="pb-2 pl-2 text-right">Avg</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/[0.06]">
          {participants.map((p) => {
            const isTop = p.rank === 1;
            const accTone =
              p.answeredCount === 0
                ? "text-white/45"
                : p.accuracyPct >= 88
                  ? "text-emerald-300"
                  : p.accuracyPct >= 72
                    ? "text-amber-300"
                    : "text-red-300";

            return (
              <tr
                key={p.id}
                className={cn(
                  "transition-colors",
                  p.isLocal ? "bg-white/[0.06]" : "hover:bg-white/[0.03]"
                )}
              >
                <td className={cn("py-2.5 pr-2 font-mono text-xs tabular-nums", isTop ? "text-white" : "text-white/50")}>
                  <span
                    className={cn(
                      "inline-flex h-5 w-5 items-center justify-center rounded-md border text-[11px] font-semibold",
                      isTop
                        ? "border-white/50 bg-white text-black"
                        : "border-white/[0.12] bg-white/[0.04] text-white/70"
                    )}
                  >
                    {p.rank}
                  </span>
                </td>
                <td className="py-2.5 pr-3">
                  <div className="flex items-center gap-2">
                    {showStatusDot && (
                      <span
                        className={cn(
                          "h-1.5 w-1.5 shrink-0 rounded-full",
                          p.status === "submitted" || p.status === "done"
                            ? "bg-emerald-400"
                            : p.status === "thinking"
                              ? "bg-amber-300 animate-pulse"
                              : "bg-white/35"
                        )}
                        title={p.status}
                      />
                    )}
                    <span
                      className={cn(
                        "truncate font-medium",
                        compact ? "max-w-[115px] text-xs" : "max-w-[150px] text-sm",
                        p.isLocal ? "text-white" : "text-white/85"
                      )}
                    >
                      {p.handle}
                    </span>
                    {p.isLocal && (
                      <span className="rounded border border-white/20 bg-white/10 px-1 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-white/80">
                        You
                      </span>
                    )}
                  </div>
                </td>
                <td className="py-2.5 px-2 text-right font-mono tabular-nums">
                  <span
                    className={cn(
                      compact ? "text-xs" : "text-sm",
                      "font-semibold",
                      p.score < 0 ? "text-red-300" : "text-white"
                    )}
                  >
                    {formatScore(p.score)}
                  </span>
                  {p.lastDelta !== null && !compact && (
                    <span
                      className={cn(
                        "ml-1.5 text-[10px]",
                        p.lastDelta > 0
                          ? "text-emerald-400"
                          : p.lastDelta < 0
                            ? "text-red-400"
                            : "text-white/35"
                      )}
                    >
                      {formatScore(p.lastDelta, true)}
                    </span>
                  )}
                </td>
                {!compact && (
                  <td
                    className={cn(
                      "py-2.5 px-2 text-right font-mono text-xs tabular-nums",
                      accTone
                    )}
                  >
                    {p.answeredCount > 0 ? `${p.accuracyPct.toFixed(0)}%` : "—"}
                  </td>
                )}
                <td className="py-2.5 pl-2 text-right font-mono text-xs text-white/60 tabular-nums">
                  {p.avgSec > 0 ? `${p.avgSec.toFixed(2)}s` : "—"}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

