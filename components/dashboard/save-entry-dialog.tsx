"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import { createTimeEntry } from "@/actions/time-entries";
import { toast } from "sonner";
import { formatSeconds } from "@/lib/utils";

interface SaveEntryDialogProps {
  open: boolean;
  onClose: () => void;
  elapsed: number;
  startedAt: Date;
  endedAt: Date;
  durationMinutes: number;
  projectId: string | null;
}

export function SaveEntryDialog({
  open,
  onClose,
  elapsed,
  startedAt,
  endedAt,
  durationMinutes,
  projectId,
}: SaveEntryDialogProps) {
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    setSaving(true);
    const result = await createTimeEntry({
      project_id: projectId,
      started_at: startedAt.toISOString(),
      ended_at: endedAt.toISOString(),
      duration_minutes: durationMinutes,
      notes: notes.trim() || null,
    });

    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success(`Zapisano ${formatSeconds(elapsed)} pracy!`);
      setNotes("");
      onClose();
    }
    setSaving(false);
  }

  function handleDiscard() {
    setNotes("");
    onClose();
  }

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Zapisz wpis czasu</DialogTitle>
          <DialogDescription>
            Czas: <strong>{formatSeconds(elapsed)}</strong> ({durationMinutes} min)
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <div>
            <Label>Notatka (opcjonalnie)</Label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Np. 'Implementacja strony logowania', 'Meeting z klientem'..."
              className="mt-1 resize-none"
              rows={3}
            />
          </div>
        </div>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={handleDiscard}>
            Odrzuć
          </Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Zapisz wpis
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
