"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import type { TimerStatus } from "@/types";

const STORAGE_KEY = "timetrack_timer";

interface TimerState {
  status: TimerStatus;
  elapsed: number;
  startedAt: string | null;
  projectId: string | null;
}

export function useTimer() {
  const [status, setStatus] = useState<TimerStatus>("idle");
  const [elapsed, setElapsed] = useState(0);
  const [startedAt, setStartedAt] = useState<Date | null>(null);
  const [projectId, setProjectId] = useState<string | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pausedElapsedRef = useRef(0);

  // Restore timer state from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return;
      const state: TimerState = JSON.parse(saved);

      if (state.status === "running" && state.startedAt) {
        const savedStart = new Date(state.startedAt);
        const now = new Date();
        const elapsed = Math.floor((now.getTime() - savedStart.getTime()) / 1000);
        setElapsed(elapsed);
        setStartedAt(savedStart);
        setProjectId(state.projectId);
        setStatus("running");
      } else if (state.status === "paused") {
        setElapsed(state.elapsed);
        setProjectId(state.projectId);
        setStatus("paused");
        pausedElapsedRef.current = state.elapsed;
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  // Persist to localStorage on state change
  useEffect(() => {
    if (status === "idle") {
      localStorage.removeItem(STORAGE_KEY);
      return;
    }
    const state: TimerState = {
      status,
      elapsed,
      startedAt: startedAt?.toISOString() ?? null,
      projectId,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [status, elapsed, startedAt, projectId]);

  // Tick
  useEffect(() => {
    if (status === "running") {
      intervalRef.current = setInterval(() => {
        setElapsed((prev) => prev + 1);
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [status]);

  const start = useCallback((pid: string) => {
    const now = new Date();
    const resumeFrom = pausedElapsedRef.current;
    // Adjust startedAt so that elapsed time includes paused duration
    const adjustedStart = new Date(now.getTime() - resumeFrom * 1000);
    setStartedAt(adjustedStart);
    setProjectId(pid);
    setElapsed(resumeFrom);
    setStatus("running");
  }, []);

  const pause = useCallback(() => {
    pausedElapsedRef.current = elapsed;
    setStatus("paused");
  }, [elapsed]);

  const stop = useCallback((): { startedAt: Date; endedAt: Date; durationMinutes: number } | null => {
    if (!startedAt) return null;
    const endedAt = new Date();
    const durationMinutes = Math.max(1, Math.round(elapsed / 60));
    setStatus("idle");
    setElapsed(0);
    setStartedAt(null);
    setProjectId(null);
    pausedElapsedRef.current = 0;
    localStorage.removeItem(STORAGE_KEY);
    return { startedAt, endedAt, durationMinutes };
  }, [startedAt, elapsed]);

  const reset = useCallback(() => {
    setStatus("idle");
    setElapsed(0);
    setStartedAt(null);
    setProjectId(null);
    pausedElapsedRef.current = 0;
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  return { status, elapsed, startedAt, projectId, setProjectId, start, pause, stop, reset };
}
