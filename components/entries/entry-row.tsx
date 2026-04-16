"use client";

import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { pl } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { TableRow, TableCell } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { EditEntryDialog } from "./edit-entry-dialog";
import { deleteTimeEntry } from "@/actions/time-entries";
import { formatDuration } from "@/lib/utils";
import type { TimeEntry, Project } from "@/types";

interface EntryRowProps {
  entry: TimeEntry;
  projects: Project[];
}

export function EntryRow({ entry, projects }: EntryRowProps) {
  const [editOpen, setEditOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    if (!confirm("Usunąć ten wpis?")) return;
    setDeleting(true);
    const result = await deleteTimeEntry(entry.id);
    if (result.error) toast.error(result.error);
    else toast.success("Wpis usunięty.");
    setDeleting(false);
  }

  return (
    <>
      <TableRow>
        <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
          {format(new Date(entry.started_at), "dd.MM.yyyy", { locale: pl })}
          <div className="text-xs">{format(new Date(entry.started_at), "HH:mm")}</div>
        </TableCell>
        <TableCell>
          {entry.project ? (
            <div className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 rounded-full inline-block flex-shrink-0"
                style={{ background: entry.project.color }}
              />
              <div>
                <div className="text-sm font-medium">{entry.project.name}</div>
                {entry.project.client_name && (
                  <div className="text-xs text-muted-foreground">{entry.project.client_name}</div>
                )}
              </div>
            </div>
          ) : (
            <span className="text-muted-foreground text-sm">–</span>
          )}
        </TableCell>
        <TableCell className="text-sm">{entry.notes ?? "–"}</TableCell>
        <TableCell>
          <Badge variant="secondary">{formatDuration(entry.duration_minutes ?? 0)}</Badge>
        </TableCell>
        <TableCell>
          <div className="flex gap-1">
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setEditOpen(true)}>
              <Pencil className="h-3 w-3" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-destructive hover:text-destructive"
              onClick={handleDelete}
              disabled={deleting}
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          </div>
        </TableCell>
      </TableRow>

      <EditEntryDialog
        entry={entry}
        projects={projects}
        open={editOpen}
        onOpenChange={setEditOpen}
      />
    </>
  );
}
