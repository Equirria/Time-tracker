import { Timer } from "@/components/dashboard/timer";
import { getProjects } from "@/actions/projects";
import { getTimeEntries } from "@/actions/time-entries";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDuration } from "@/lib/utils";
import { Clock, TrendingUp, Calendar } from "lucide-react";
import { format, startOfWeek, startOfMonth } from "date-fns";
import { pl } from "date-fns/locale";

export default async function DashboardPage() {
  const [projects, allEntries] = await Promise.all([getProjects(), getTimeEntries()]);

  const now = new Date();
  const weekStart = startOfWeek(now, { weekStartsOn: 1 });
  const monthStart = startOfMonth(now);

  const weekEntries = allEntries.filter((e) => new Date(e.started_at) >= weekStart);
  const monthEntries = allEntries.filter((e) => new Date(e.started_at) >= monthStart);

  const weekMinutes = weekEntries.reduce((s, e) => s + (e.duration_minutes || 0), 0);
  const monthMinutes = monthEntries.reduce((s, e) => s + (e.duration_minutes || 0), 0);
  const todayEntries = allEntries.filter(
    (e) => format(new Date(e.started_at), "yyyy-MM-dd") === format(now, "yyyy-MM-dd")
  );
  const todayMinutes = todayEntries.reduce((s, e) => s + (e.duration_minutes || 0), 0);

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold">Timer</h1>
        <p className="text-muted-foreground text-sm">
          {format(now, "EEEE, d MMMM yyyy", { locale: pl })}
        </p>
      </div>

      <Timer projects={projects} />

      <div className="grid grid-cols-3 gap-3">
        <Card>
          <CardHeader className="pb-1 pt-4 px-4">
            <CardTitle className="text-xs text-muted-foreground flex items-center gap-1">
              <Clock className="h-3 w-3" /> Dziś
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            <div className="text-xl font-bold">{formatDuration(todayMinutes)}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-1 pt-4 px-4">
            <CardTitle className="text-xs text-muted-foreground flex items-center gap-1">
              <Calendar className="h-3 w-3" /> Ten tydzień
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            <div className="text-xl font-bold">{formatDuration(weekMinutes)}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-1 pt-4 px-4">
            <CardTitle className="text-xs text-muted-foreground flex items-center gap-1">
              <TrendingUp className="h-3 w-3" /> Ten miesiąc
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            <div className="text-xl font-bold">{formatDuration(monthMinutes)}</div>
          </CardContent>
        </Card>
      </div>

      {todayEntries.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold mb-2 text-muted-foreground">Dzisiejsze wpisy</h2>
          <div className="space-y-2">
            {todayEntries.slice(0, 5).map((entry) => (
              <div
                key={entry.id}
                className="flex items-center justify-between bg-card border rounded-lg px-3 py-2"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full inline-block"
                    style={{ background: entry.project?.color ?? "#6366f1" }}
                  />
                  <span className="text-sm">{entry.project?.name ?? "Brak projektu"}</span>
                  {entry.notes && (
                    <span className="text-xs text-muted-foreground truncate max-w-32">
                      – {entry.notes}
                    </span>
                  )}
                </div>
                <span className="text-sm font-medium text-muted-foreground">
                  {formatDuration(entry.duration_minutes ?? 0)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
