import { getStatsData } from "@/actions/time-entries";
import { StatsCards } from "@/components/stats/stats-cards";
import { HoursChart } from "@/components/stats/hours-chart";

export default async function StatsPage() {
  const stats = await getStatsData();

  if (!stats) {
    return (
      <div className="text-center py-16 text-muted-foreground">
        <div className="text-5xl mb-4">📊</div>
        <h2 className="text-lg font-medium">Brak danych</h2>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold">Statystyki</h1>
        <p className="text-muted-foreground text-sm">Przegląd Twojej aktywności</p>
      </div>

      <StatsCards
        totalHoursWeek={stats.totalHoursWeek}
        totalHoursMonth={stats.totalHoursMonth}
        topProjects={stats.topProjects}
      />

      <HoursChart data={stats.dailyData} />
    </div>
  );
}
