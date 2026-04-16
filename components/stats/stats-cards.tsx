import { Clock, TrendingUp, BarChart3 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDuration } from "@/lib/utils";

interface StatsCardsProps {
  totalHoursWeek: number;
  totalHoursMonth: number;
  topProjects: { name: string; color: string; minutes: number }[];
}

export function StatsCards({ totalHoursWeek, totalHoursMonth, topProjects }: StatsCardsProps) {
  const weekMinutes = Math.round(totalHoursWeek * 60);
  const monthMinutes = Math.round(totalHoursMonth * 60);
  const maxMinutes = topProjects[0]?.minutes ?? 1;

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Ten tydzień</CardTitle>
          <Clock className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold">{formatDuration(weekMinutes)}</div>
          <p className="text-xs text-muted-foreground mt-1">{totalHoursWeek.toFixed(1)} godzin</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Ten miesiąc</CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold">{formatDuration(monthMinutes)}</div>
          <p className="text-xs text-muted-foreground mt-1">{totalHoursMonth.toFixed(1)} godzin</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Top projekty</CardTitle>
          <BarChart3 className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent className="space-y-2">
          {topProjects.length === 0 ? (
            <p className="text-sm text-muted-foreground">Brak danych</p>
          ) : (
            topProjects.slice(0, 3).map((p) => (
              <div key={p.name}>
                <div className="flex items-center justify-between text-xs mb-0.5">
                  <span className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full inline-block" style={{ background: p.color }} />
                    {p.name}
                  </span>
                  <span className="text-muted-foreground">{formatDuration(p.minutes)}</span>
                </div>
                <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${(p.minutes / maxMinutes) * 100}%`,
                      background: p.color,
                    }}
                  />
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
