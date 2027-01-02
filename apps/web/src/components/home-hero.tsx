"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Timer, Users } from "lucide-react";
import { normalizeRoomCode } from "@calcarena/math-engine";
import { Button, Input } from "@calcarena/ui";

export function HomeHero() {
  const router = useRouter();
  const [roomCode, setRoomCode] = useState("");

  function handleJoinSubmit(e: FormEvent) {
    e.preventDefault();
    const cleaned = normalizeRoomCode(roomCode) || "SSC409";
    router.push(`/room/${cleaned}`);
  }

  return (
    <div className="mx-auto flex w-full max-w-[1160px] flex-col px-4 sm:px-6 lg:px-8">
      <section className="flex min-h-[calc(100vh-16rem)] flex-col items-center justify-center py-14 text-center sm:py-20">
        <h1 className="max-w-[780px] text-balance text-4xl font-bold leading-[1.06] tracking-[-0.03em] text-white sm:text-5xl md:text-[62px]">
          Think faster. Duel sharper.
        </h1>

        <p className="mt-5 max-w-[500px] text-balance text-sm leading-relaxed text-white/60 sm:text-base">
          Real-time mental math battles across{" "}
          <span className="font-mono text-white/90">+ − × ÷ √</span>. Beat the
          clock solo or take down friends head-to-head.
        </p>

        <div className="mt-9 flex flex-col items-center gap-3 sm:flex-row">
          <Link href="/drill" className="w-full sm:w-auto">
            <Button
              variant="primary"
              size="lg"
              className="w-full min-w-[205px] rounded-xl sm:w-auto"
            >
              <Timer className="h-4 w-4" />
              Start Timed Drill
            </Button>
          </Link>
          <Link href="/rooms?tab=create" className="w-full sm:w-auto">
            <Button
              variant="glass"
              size="lg"
              className="w-full min-w-[180px] rounded-xl sm:w-auto"
            >
              <Users className="h-4 w-4 text-white/75" />
              Create Room
            </Button>
          </Link>
        </div>

        <form
          onSubmit={handleJoinSubmit}
          className="mt-5 flex w-full max-w-[380px] items-center gap-2"
        >
          <Input
            mono
            value={roomCode}
            onChange={(e) => setRoomCode(normalizeRoomCode(e.target.value))}
            placeholder="SSC409"
            maxLength={6}
            aria-label="Enter 6-character room code"
            className="h-11 rounded-xl bg-black/55 text-center text-sm uppercase tracking-[0.22em]"
          />
          <Button
            type="submit"
            variant="glass"
            className="h-11 rounded-xl px-4 text-sm text-white/85"
          >
            Enter Code
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </form>
      </section>
    </div>
  );
}
