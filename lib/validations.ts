import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Nieprawidłowy adres email"),
  password: z.string().min(6, "Hasło musi mieć co najmniej 6 znaków"),
});

export const registerSchema = z.object({
  email: z.string().email("Nieprawidłowy adres email"),
  password: z.string().min(6, "Hasło musi mieć co najmniej 6 znaków"),
  fullName: z.string().min(2, "Imię i nazwisko jest wymagane"),
});

export const magicLinkSchema = z.object({
  email: z.string().email("Nieprawidłowy adres email"),
});

export const projectSchema = z.object({
  name: z.string().min(1, "Nazwa projektu jest wymagana"),
  client_name: z.string().optional(),
  hourly_rate: z.coerce.number().min(0).optional().nullable(),
  color: z.string().default("#6366f1"),
});

export const timeEntrySchema = z.object({
  project_id: z.string().uuid().optional().nullable(),
  started_at: z.string(),
  ended_at: z.string().optional().nullable(),
  duration_minutes: z.number().min(0).optional().nullable(),
  notes: z.string().optional().nullable(),
});

export const saveEntrySchema = z.object({
  notes: z.string().optional(),
});

export const reportSchema = z.object({
  project_id: z.string().uuid("Wybierz projekt"),
  date_from: z.date({ required_error: "Wybierz datę od" }),
  date_to: z.date({ required_error: "Wybierz datę do" }),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type MagicLinkInput = z.infer<typeof magicLinkSchema>;
export type ProjectInput = z.infer<typeof projectSchema>;
export type TimeEntryInput = z.infer<typeof timeEntrySchema>;
export type SaveEntryInput = z.infer<typeof saveEntrySchema>;
export type ReportInput = z.infer<typeof reportSchema>;
