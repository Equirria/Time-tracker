"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { CalendarDays, Download, Loader2, Lock } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { reportSchema, type ReportInput } from "@/lib/validations";
import type { Project } from "@/types";
import { cn } from "@/lib/utils";

interface ReportGeneratorProps {
  projects: Project[];
  hasAccess: boolean;
}

export function ReportGenerator({ projects, hasAccess }: ReportGeneratorProps) {
  const [loading, setLoading] = useState(false);

  const form = useForm<ReportInput>({
    resolver: zodResolver(reportSchema),
  });

  async function onSubmit(data: ReportInput) {
    if (!hasAccess) {
      toast.error("Wymagana aktywna subskrypcja!");
      return;
    }

    setLoading(true);
    try {
      const params = new URLSearchParams({
        project_id: data.project_id,
        date_from: format(data.date_from, "yyyy-MM-dd"),
        date_to: format(data.date_to, "yyyy-MM-dd"),
      });

      const response = await fetch(`/api/reports/pdf?${params}`);

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Błąd generowania raportu");
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `raport-${format(data.date_from, "yyyy-MM-dd")}-${format(data.date_to, "yyyy-MM-dd")}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Raport PDF pobrany!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Błąd generowania");
    }
    setLoading(false);
  }

  return (
    <Card className="max-w-lg">
      <CardHeader>
        <CardTitle>Generuj raport PDF</CardTitle>
        <CardDescription>
          Wybierz projekt i zakres dat, aby wygenerować szczegółowy raport dla klienta.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {!hasAccess && (
          <Alert className="mb-4 border-orange-200 bg-orange-50 dark:bg-orange-950/20">
            <Lock className="h-4 w-4" />
            <AlertDescription>
              Generowanie PDF wymaga aktywnej subskrypcji.{" "}
              <a href="/pricing" className="font-medium underline">
                Przejdź do planu
              </a>
            </AlertDescription>
          </Alert>
        )}

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="project_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Projekt *</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Wybierz projekt..." />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {projects.map((p) => (
                        <SelectItem key={p.id} value={p.id}>
                          <span className="flex items-center gap-2">
                            <span
                              className="h-2.5 w-2.5 rounded-full inline-block"
                              style={{ background: p.color }}
                            />
                            {p.name}
                            {p.client_name && (
                              <span className="text-muted-foreground">({p.client_name})</span>
                            )}
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-3">
              <FormField
                control={form.control}
                name="date_from"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Data od *</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant="outline"
                            className={cn("w-full justify-start text-left font-normal", !field.value && "text-muted-foreground")}
                          >
                            <CalendarDays className="mr-2 h-4 w-4" />
                            {field.value ? format(field.value, "dd.MM.yyyy") : "Wybierz"}
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="date_to"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Data do *</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant="outline"
                            className={cn("w-full justify-start text-left font-normal", !field.value && "text-muted-foreground")}
                          >
                            <CalendarDays className="mr-2 h-4 w-4" />
                            {field.value ? format(field.value, "dd.MM.yyyy") : "Wybierz"}
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={loading || !hasAccess}
            >
              {loading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Download className="mr-2 h-4 w-4" />
              )}
              Generuj PDF
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
