export interface Project {
  id: string;
  user_id: string;
  name: string;
  client_name: string | null;
  hourly_rate: number | null;
  color: string;
  created_at: string;
}

export interface TimeEntry {
  id: string;
  user_id: string;
  project_id: string | null;
  started_at: string;
  ended_at: string | null;
  duration_minutes: number | null;
  notes: string | null;
  created_at: string;
  project?: Project | null;
}

export interface Subscription {
  id: string;
  user_id: string;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  status: "trialing" | "active" | "canceled" | "past_due" | "incomplete";
  trial_ends_at: string | null;
  current_period_end: string | null;
  plan: string;
  created_at: string;
}

export interface UserProfile {
  id: string;
  email: string;
  full_name?: string | null;
  company_name?: string | null;
  company_address?: string | null;
  logo_url?: string | null;
}

export type TimerStatus = "idle" | "running" | "paused";

export interface DateRange {
  from: Date | undefined;
  to: Date | undefined;
}

export interface ReportFilters {
  projectId: string;
  dateFrom: Date;
  dateTo: Date;
}

export interface StatsData {
  totalHoursWeek: number;
  totalHoursMonth: number;
  topProjects: { project: Project; minutes: number }[];
  dailyData: { date: string; minutes: number }[];
}
