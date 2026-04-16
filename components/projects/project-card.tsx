"use client";

import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
  DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import { ProjectForm } from "./project-form";
import { deleteProject } from "@/actions/projects";
import { formatCurrency } from "@/lib/utils";
import type { Project } from "@/types";

interface ProjectCardProps {
  project: Project;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    setDeleting(true);
    const result = await deleteProject(project.id);
    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success("Projekt usunięty.");
      setDeleteOpen(false);
    }
    setDeleting(false);
  }

  return (
    <>
      <Card className="hover:border-primary/50 transition-colors">
        <CardContent className="pt-4 pb-4 px-4">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <span
                className="h-10 w-10 rounded-lg flex-shrink-0 flex items-center justify-center text-white text-base font-bold"
                style={{ background: project.color }}
              >
                {project.name.slice(0, 2).toUpperCase()}
              </span>
              <div className="min-w-0">
                <div className="font-medium truncate">{project.name}</div>
                {project.client_name && (
                  <div className="text-sm text-muted-foreground truncate">{project.client_name}</div>
                )}
              </div>
            </div>
            <div className="flex items-center gap-1 flex-shrink-0">
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setEditOpen(true)}>
                <Pencil className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-destructive hover:text-destructive"
                onClick={() => setDeleteOpen(true)}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
          {project.hourly_rate && (
            <div className="mt-3">
              <Badge variant="secondary">{formatCurrency(project.hourly_rate)}/h</Badge>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edytuj projekt</DialogTitle>
          </DialogHeader>
          <ProjectForm project={project} onSuccess={() => setEditOpen(false)} />
        </DialogContent>
      </Dialog>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Usuń projekt</DialogTitle>
            <DialogDescription>
              Czy na pewno chcesz usunąć projekt <strong>{project.name}</strong>? Wpisy czasu powiązane z tym projektem pozostaną, ale stracą przypisanie.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>Anuluj</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={deleting}>
              Usuń
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
