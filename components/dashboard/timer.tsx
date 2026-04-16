"use client";

import { useState } from "react";
import { Play, Pause, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ProjectSelector } from "./project-selector";
import { SaveEntryDialog } from "./save-entry-dialog";
import { useTimer } from "@/hooks/use-timer";
import { formatSeconds } from "@/lib/utils";
import type { Project } from "@/types";

interface TimerProps {
  projects: Project[];
}

interface StoppedEntry {
  startedAt: Date;
  endedAt: Date;
  durationMinutes: number;
  elapsed: number;
}

export function Timer({ projects }: TimerProps) {
  const { status, elapsed, projectId, setProjectId, start, pause, stop } = useTimer();
  const [saveDialog, setSaveDialog] = useState<StoppedEntry | null>(null);

  function handleStart() {
    if (!projectId) return;
    start(projectId);
  }

  function handleStop() {
    const result = stop();
    if (result) {
      setSaveDialog({ ...result, elapsed });
    }
  }

  const colorMap: Record<string, string> = {};
  projects.forEach((p) => { colorMap[p.id] = p.color; });
  const activeColor = projectId ? colorMap[projectId] : "#6366f1";

  return (
    <>
      <Card className="w-full max-w-lg mx-auto">
        <CardContent className="pt-8 pb-6 px-6 flex flex-col items-center gap-6">
          {/* Big timer display */}
          <div
            className="text-7xl md:text-8xl font-mono font-bold tabular-nums tracking-tight transition-colors"
            style={{ color: status === "running" ? activeColor : undefined }}
          >
            {formatSeconds(elapsed)}
          </div>

          {/* Status indicator */}
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            {status === "running" && (
              <>
                <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse inline-block" />
                Nagrywanie...
              </>
            )}
            {status === "paused" && (
              <>
                <span className="h-2 w-2 rounded-full bg-yellow-500 inline-block" />
                Pauza
              </>
            )}
            {status === "idle" && (
              <>
                <span className="h-2 w-2 rounded-full bg-muted-foreground/30 inline-block" />
                Gotowy
              </>
            )}
          </div>

          {/* Project selector (disabled while running) */}
          <div className="w-full">
            <p className="text-xs text-muted-foreground mb-1.5">Projekt</p>
            <div className={status === "running" ? "pointer-events-none opacity-50" : ""}>
              <ProjectSelector
                projects={projects}
                value={projectId}
                onChange={setProjectId}
              />
            </div>
          </div>

          {/* Controls */}
          <div className="flex gap-3">
            {status === "idle" && (
              <Button
                size="lg"
                className="gap-2 px-8"
                onClick={handleStart}
                disabled={!projectId}
              >
                <Play className="h-5 w-5" />
                Start
              </Button>
            )}

            {status === "running" && (
              <>
                <Button size="lg" variant="outline" className="gap-2" onClick={pause}>
                  <Pause className="h-5 w-5" />
                  Pauza
                </Button>
                <Button size="lg" variant="destructive" className="gap-2" onClick={handleStop}>
                  <Square className="h-5 w-5" />
                  Stop
                </Button>
              </>
            )}

            {status === "paused" && (
              <>
                <Button size="lg" className="gap-2 px-8" onClick={handleStart}>
                  <Play className="h-5 w-5" />
                  Wznów
                </Button>
                <Button size="lg" variant="destructive" className="gap-2" onClick={handleStop}>
                  <Square className="h-5 w-5" />
                  Stop
                </Button>
              </>
            )}
          </div>

          {!projectId && status === "idle" && (
            <p className="text-xs text-muted-foreground text-center">
              Wybierz projekt, aby uruchomić timer
            </p>
          )}
        </CardContent>
      </Card>

      {saveDialog && (
        <SaveEntryDialog
          open={true}
          onClose={() => setSaveDialog(null)}
          elapsed={saveDialog.elapsed}
          startedAt={saveDialog.startedAt}
          endedAt={saveDialog.endedAt}
          durationMinutes={saveDialog.durationMinutes}
          projectId={projectId}
        />
      )}
    </>
  );
}
