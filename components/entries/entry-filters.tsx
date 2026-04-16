"use client";

import { useState } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { format, subDays, startOfMonth } from "date-fns";
import { CalendarDays, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Project } from "@/types";
import type { DateRange } from "react-day-picker";

interface EntryFiltersProps {
  projects: Project[];
}

export function EntryFilters({ projects }: EntryFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);
  const [projectId, setProjectId] = useState<string>("all");

  function applyFilter(range: DateRange | undefined, pid: string) {
    const params = new URLSearchParams();
    if (range?.from) params.set("from", format(range.from, "yyyy-MM-dd"));
    if (range?.to) params.set("to", format(range.to, "yyyy-MM-dd"));
    if (pid && pid !== "all") params.set("project", pid);
    router.push(`${pathname}?${params.toString()}`);
  }

  function setPreset(preset: "week" | "month") {
    const now = new Date();
    const range: DateRange =
      preset === "week"
        ? { from: subDays(now, 6), to: now }
        : { from: startOfMonth(now), to: now };
    setDateRange(range);
    applyFilter(range, projectId);
  }

  function clearFilters() {
    setDateRange(undefined);
    setProjectId("all");
    router.push(pathname);
  }

  const hasFilters = searchParams.has("from") || searchParams.has("project");

  return (
    <div className="flex flex-wrap gap-2 items-center">
      <Button variant="outline" size="sm" onClick={() => setPreset("week")}>Ten tydzień</Button>
      <Button variant="outline" size="sm" onClick={() => setPreset("month")}>Ten miesiąc</Button>

      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" size="sm" className="gap-1">
            <CalendarDays className="h-3.5 w-3.5" />
            {dateRange?.from ? (
              dateRange.to ? (
                <>
                  {format(dateRange.from, "dd.MM")} – {format(dateRange.to, "dd.MM.yyyy")}
                </>
              ) : (
                format(dateRange.from, "dd.MM.yyyy")
              )
            ) : (
              "Zakres dat"
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="range"
            selected={dateRange}
            onSelect={(range) => {
              setDateRange(range);
              if (range?.from && range.to) applyFilter(range, projectId);
            }}
            numberOfMonths={1}
          />
        </PopoverContent>
      </Popover>

      <Select
        value={projectId}
        onValueChange={(v) => {
          setProjectId(v);
          applyFilter(dateRange, v);
        }}
      >
        <SelectTrigger className="h-8 w-44 text-sm">
          <SelectValue placeholder="Wszystkie projekty" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Wszystkie projekty</SelectItem>
          {projects.map((p) => (
            <SelectItem key={p.id} value={p.id}>
              {p.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {hasFilters && (
        <Button variant="ghost" size="sm" className="gap-1 text-muted-foreground" onClick={clearFilters}>
          <X className="h-3.5 w-3.5" />
          Wyczyść
        </Button>
      )}
    </div>
  );
}
