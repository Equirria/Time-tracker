"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { updateTimeEntry } from "@/actions/time-entries";
import { format } from "date-fns";
import type { TimeEntry, Project } from "@/types";

interface EditEntryDialogProps {
  entry: TimeEntry;
  projects: Project[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditEntryDialog({ entry, projects, open, onOpenChange }: EditEntryDialogProps) {
  const [saving, setSaving] = useState(false);
  const [notes, setNotes] = useState(entry.notes ?? "");
  const [projectId, setProjectId] = useState(entry.project_id ?? "none");
  const [duration, setDuration] = useState(entry.duration_minutes?.toString() ?? "");

  async function handleSave() {
    setSaving(true);
    const result = await updateTimeEntry(entry.id, {
      project_id: projectId === "none" ? null : projectId,
      duration_minutes: duration ? parseInt(duration) : null,
      notes: notes.trim() || null,
    });

    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success("Wpis zaktualizowany.");
      onOpenChange(false);
    }
    setSaving(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edytuj wpis</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label>Data</Label>
            <Input
              disabled
              value={format(new Date(entry.started_at), "dd.MM.yyyy HH:mm")}
              className="mt-1"
            />
          </div>
          <div>
            <Label>Projekt</Label>
            <Select value={projectId} onValueChange={setProjectId}>
              <SelectTrigger className="mt-1">
                <SelectValue placeholder="Brak projektu" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Brak projektu</SelectItem>
                {projects.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Czas (minuty)</Label>
            <Input
              type="number"
              min="1"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="mt-1"
            />
          </div>
          <div>
            <Label>Notatka</Label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="mt-1 resize-none"
              rows={2}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Anuluj</Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Zapisz
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
