"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { createProject, updateProject } from "@/actions/projects";
import { projectSchema, type ProjectInput } from "@/lib/validations";
import type { Project } from "@/types";

const COLORS = [
  "#6366f1", "#8b5cf6", "#ec4899", "#ef4444",
  "#f97316", "#f59e0b", "#10b981", "#06b6d4", "#3b82f6",
];

interface ProjectFormProps {
  project?: Project;
  onSuccess?: () => void;
}

export function ProjectForm({ project, onSuccess }: ProjectFormProps) {
  const [loading, setLoading] = useState(false);

  const form = useForm<ProjectInput>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      name: project?.name ?? "",
      client_name: project?.client_name ?? "",
      hourly_rate: project?.hourly_rate ?? null,
      color: project?.color ?? "#6366f1",
    },
  });

  const selectedColor = form.watch("color");

  async function onSubmit(data: ProjectInput) {
    setLoading(true);
    const result = project
      ? await updateProject(project.id, data)
      : await createProject(data);

    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success(project ? "Projekt zaktualizowany!" : "Projekt utworzony!");
      if (!project) form.reset();
      onSuccess?.();
    }
    setLoading(false);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nazwa projektu *</FormLabel>
              <FormControl>
                <Input placeholder="np. Strona firmowa" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="client_name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Klient</FormLabel>
              <FormControl>
                <Input placeholder="np. ABC Sp. z o.o." {...field} value={field.value ?? ""} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="hourly_rate"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Stawka godzinowa (PLN)</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  min="0"
                  step="1"
                  placeholder="np. 120"
                  {...field}
                  value={field.value ?? ""}
                  onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : null)}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="color"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Kolor</FormLabel>
              <FormControl>
                <div className="flex gap-2 flex-wrap">
                  {COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      className={`h-7 w-7 rounded-full transition-transform ${
                        selectedColor === color ? "scale-125 ring-2 ring-offset-2 ring-foreground" : ""
                      }`}
                      style={{ background: color }}
                      onClick={() => field.onChange(color)}
                    />
                  ))}
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={loading} className="w-full">
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {project ? "Zapisz zmiany" : "Utwórz projekt"}
        </Button>
      </form>
    </Form>
  );
}
