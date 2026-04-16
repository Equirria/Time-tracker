import { Suspense } from "react";
import { getTimeEntries } from "@/actions/time-entries";
import { getProjects } from "@/actions/projects";
import { EntryFilters } from "@/components/entries/entry-filters";
import { EntryRow } from "@/components/entries/entry-row";
import {
  Table, TableBody, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDuration } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

interface EntriesPageProps {
  searchParams: Promise<{ from?: string; to?: string; project?: string }>;
}

export default async function EntriesPage({ searchParams }: EntriesPageProps) {
  const params = await searchParams;
  const projects = await getProjects();

  const entries = await getTimeEntries({
    projectId: params.project,
    dateFrom: params.from ? new Date(params.from) : undefined,
    dateTo: params.to ? new Date(params.to) : undefined,
  });

  const totalMinutes = entries.reduce((sum, e) => sum + (e.duration_minutes ?? 0), 0);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-bold">Wpisy czasu</h1>
          <p className="text-muted-foreground text-sm">
            {entries.length} wpisów · łącznie{" "}
            <span className="font-medium text-foreground">{formatDuration(totalMinutes)}</span>
          </p>
        </div>
        <Badge variant="outline" className="text-sm">
          {formatDuration(totalMinutes)}
        </Badge>
      </div>

      <Suspense fallback={<Skeleton className="h-10 w-full" />}>
        <EntryFilters projects={projects} />
      </Suspense>

      {entries.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <div className="text-5xl mb-4">📋</div>
          <h2 className="text-lg font-medium mb-1">Brak wpisów</h2>
          <p className="text-sm">Uruchom timer na stronie Dashboard, aby dodać pierwszy wpis.</p>
        </div>
      ) : (
        <div className="rounded-lg border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-28">Data</TableHead>
                <TableHead>Projekt</TableHead>
                <TableHead>Notatka</TableHead>
                <TableHead className="w-24">Czas</TableHead>
                <TableHead className="w-20"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entries.map((entry) => (
                <EntryRow key={entry.id} entry={entry} projects={projects} />
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
