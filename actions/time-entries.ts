"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function getTimeEntries(filters?: {
  projectId?: string;
  dateFrom?: Date;
  dateTo?: Date;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  let query = supabase
    .from("time_entries")
    .select("*, project:projects(*)")
    .eq("user_id", user.id)
    .order("started_at", { ascending: false });

  if (filters?.projectId) {
    query = query.eq("project_id", filters.projectId);
  }
  if (filters?.dateFrom) {
    query = query.gte("started_at", filters.dateFrom.toISOString());
  }
  if (filters?.dateTo) {
    const endOfDay = new Date(filters.dateTo);
    endOfDay.setHours(23, 59, 59, 999);
    query = query.lte("started_at", endOfDay.toISOString());
  }

  const { data, error } = await query;
  if (error) return [];
  return data;
}

export async function createTimeEntry(input: {
  project_id: string | null;
  started_at: string;
  ended_at: string;
  duration_minutes: number;
  notes?: string | null;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Nie zalogowany" };

  const { data, error } = await supabase
    .from("time_entries")
    .insert({ ...input, user_id: user.id })
    .select("*, project:projects(*)")
    .single();

  if (error) return { error: error.message };

  revalidatePath("/dashboard");
  revalidatePath("/entries");
  return { data };
}

export async function updateTimeEntry(
  id: string,
  input: {
    project_id?: string | null;
    started_at?: string;
    ended_at?: string | null;
    duration_minutes?: number | null;
    notes?: string | null;
  }
) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Nie zalogowany" };

  const { data, error } = await supabase
    .from("time_entries")
    .update(input)
    .eq("id", id)
    .eq("user_id", user.id)
    .select("*, project:projects(*)")
    .single();

  if (error) return { error: error.message };

  revalidatePath("/entries");
  return { data };
}

export async function deleteTimeEntry(id: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Nie zalogowany" };

  const { error } = await supabase
    .from("time_entries")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { error: error.message };

  revalidatePath("/entries");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function getStatsData() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const now = new Date();
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay() + (now.getDay() === 0 ? -6 : 1));
  startOfWeek.setHours(0, 0, 0, 0);

  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const { data: weekEntries } = await supabase
    .from("time_entries")
    .select("duration_minutes")
    .eq("user_id", user.id)
    .gte("started_at", startOfWeek.toISOString());

  const { data: monthEntries } = await supabase
    .from("time_entries")
    .select("duration_minutes, project_id, project:projects(name, color)")
    .eq("user_id", user.id)
    .gte("started_at", startOfMonth.toISOString());

  const totalHoursWeek = (weekEntries || []).reduce(
    (sum, e) => sum + (e.duration_minutes || 0),
    0
  ) / 60;

  const totalHoursMonth = (monthEntries || []).reduce(
    (sum, e) => sum + (e.duration_minutes || 0),
    0
  ) / 60;

  // Top projects
  const projectMap = new Map<string, { name: string; color: string; minutes: number }>();
  for (const e of monthEntries || []) {
    if (!e.project_id) continue;
    const proj = Array.isArray(e.project) ? e.project[0] : e.project;
    if (!proj) continue;
    const existing = projectMap.get(e.project_id);
    if (existing) {
      existing.minutes += e.duration_minutes || 0;
    } else {
      projectMap.set(e.project_id, {
        name: proj.name,
        color: proj.color || "#6366f1",
        minutes: e.duration_minutes || 0,
      });
    }
  }

  const topProjects = Array.from(projectMap.values())
    .sort((a, b) => b.minutes - a.minutes)
    .slice(0, 5);

  // Daily data for last 30 days
  const thirtyDaysAgo = new Date(now);
  thirtyDaysAgo.setDate(now.getDate() - 29);

  const { data: dailyRaw } = await supabase
    .from("time_entries")
    .select("started_at, duration_minutes")
    .eq("user_id", user.id)
    .gte("started_at", thirtyDaysAgo.toISOString());

  const dailyMap = new Map<string, number>();
  for (const e of dailyRaw || []) {
    const day = e.started_at.substring(0, 10);
    dailyMap.set(day, (dailyMap.get(day) || 0) + (e.duration_minutes || 0));
  }

  const dailyData = Array.from(dailyMap.entries())
    .map(([date, minutes]) => ({ date, minutes }))
    .sort((a, b) => a.date.localeCompare(b.date));

  return {
    totalHoursWeek: Math.round(totalHoursWeek * 100) / 100,
    totalHoursMonth: Math.round(totalHoursMonth * 100) / 100,
    topProjects,
    dailyData,
  };
}
