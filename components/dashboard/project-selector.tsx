"use client";

import { useState } from "react";
import { Check, ChevronsUpDown, Plus, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createProject } from "@/actions/projects";
import { toast } from "sonner";
import type { Project } from "@/types";

interface ProjectSelectorProps {
  projects: Project[];
  value: string | null;
  onChange: (id: string) => void;
}

export function ProjectSelector({ projects, value, onChange }: ProjectSelectorProps) {
  const [open, setOpen] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [newName, setNewName] = useState("");
  const [newClient, setNewClient] = useState("");
  const [creating, setCreating] = useState(false);

  const selected = projects.find((p) => p.id === value);

  async function handleCreate() {
    if (!newName.trim()) return;
    setCreating(true);
    const result = await createProject({
      name: newName.trim(),
      client_name: newClient.trim() || undefined,
      color: "#6366f1",
    });
    if (result.error) {
      toast.error(result.error);
    } else if (result.data) {
      onChange(result.data.id);
      setShowNew(false);
      setNewName("");
      setNewClient("");
      toast.success("Projekt utworzony!");
    }
    setCreating(false);
  }

  return (
    <>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between"
          >
            {selected ? (
              <span className="flex items-center gap-2">
                <span
                  className="h-3 w-3 rounded-full inline-block"
                  style={{ background: selected.color }}
                />
                {selected.name}
                {selected.client_name && (
                  <span className="text-muted-foreground text-xs">({selected.client_name})</span>
                )}
              </span>
            ) : (
              <span className="text-muted-foreground">Wybierz projekt...</span>
            )}
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[300px] p-0">
          <Command>
            <CommandInput placeholder="Szukaj projektu..." />
            <CommandList>
              <CommandEmpty>Brak projektów.</CommandEmpty>
              <CommandGroup>
                {projects.map((project) => (
                  <CommandItem
                    key={project.id}
                    value={project.name}
                    onSelect={() => {
                      onChange(project.id);
                      setOpen(false);
                    }}
                  >
                    <span
                      className="h-3 w-3 rounded-full mr-2 inline-block"
                      style={{ background: project.color }}
                    />
                    <div className="flex-1">
                      <div>{project.name}</div>
                      {project.client_name && (
                        <div className="text-xs text-muted-foreground">{project.client_name}</div>
                      )}
                    </div>
                    <Check
                      className={cn("ml-auto h-4 w-4", value === project.id ? "opacity-100" : "opacity-0")}
                    />
                  </CommandItem>
                ))}
              </CommandGroup>
              <CommandSeparator />
              <CommandGroup>
                <CommandItem
                  onSelect={() => {
                    setOpen(false);
                    setShowNew(true);
                  }}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Nowy projekt
                </CommandItem>
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      <Dialog open={showNew} onOpenChange={setShowNew}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nowy projekt</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Nazwa projektu *</Label>
              <Input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="np. Strona firmowa"
                className="mt-1"
              />
            </div>
            <div>
              <Label>Klient</Label>
              <Input
                value={newClient}
                onChange={(e) => setNewClient(e.target.value)}
                placeholder="np. ABC Sp. z o.o."
                className="mt-1"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowNew(false)}>Anuluj</Button>
            <Button onClick={handleCreate} disabled={creating || !newName.trim()}>
              {creating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Utwórz
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
