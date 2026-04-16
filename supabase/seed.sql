-- Seed data – run AFTER creating a user in Supabase Auth
-- Replace 'YOUR_USER_ID' with the actual UUID from auth.users

DO $$
DECLARE
  v_user_id UUID := 'YOUR_USER_ID'; -- Replace with real user UUID
  v_proj1 UUID := gen_random_uuid();
  v_proj2 UUID := gen_random_uuid();
  v_proj3 UUID := gen_random_uuid();
BEGIN

INSERT INTO public.user_profiles (id, full_name, company_name, company_address)
VALUES (
  v_user_id,
  'Jan Kowalski',
  'Kowalski Dev',
  'ul. Marszałkowska 1, 00-001 Warszawa'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.projects (id, user_id, name, client_name, hourly_rate, color)
VALUES
  (v_proj1, v_user_id, 'Strona firmowa', 'ABC Sp. z o.o.', 120.00, '#6366f1'),
  (v_proj2, v_user_id, 'Aplikacja mobilna', 'XYZ S.A.', 150.00, '#10b981'),
  (v_proj3, v_user_id, 'Konsultacje IT', NULL, 200.00, '#f59e0b');

INSERT INTO public.time_entries (user_id, project_id, started_at, ended_at, duration_minutes, notes)
VALUES
  (v_user_id, v_proj1, NOW() - INTERVAL '1 day 8 hours', NOW() - INTERVAL '1 day 6 hours', 120, 'Projektowanie UI strony głównej'),
  (v_user_id, v_proj1, NOW() - INTERVAL '2 days 9 hours', NOW() - INTERVAL '2 days 6 hours 30 minutes', 150, 'Implementacja formularza kontaktowego'),
  (v_user_id, v_proj2, NOW() - INTERVAL '3 days 10 hours', NOW() - INTERVAL '3 days 7 hours', 180, 'Konfiguracja środowiska React Native'),
  (v_user_id, v_proj2, NOW() - INTERVAL '4 days 8 hours', NOW() - INTERVAL '4 days 5 hours', 180, 'Implementacja ekranu logowania'),
  (v_user_id, v_proj3, NOW() - INTERVAL '5 days 14 hours', NOW() - INTERVAL '5 days 12 hours', 120, 'Audyt bezpieczeństwa infrastruktury'),
  (v_user_id, v_proj1, NOW() - INTERVAL '6 days 9 hours', NOW() - INTERVAL '6 days 7 hours', 120, 'Optymalizacja SEO'),
  (v_user_id, v_proj2, NOW() - INTERVAL '7 days 10 hours', NOW() - INTERVAL '7 days 7 hours 30 minutes', 150, 'Integracja z API płatności'),
  (v_user_id, v_proj3, NOW() - INTERVAL '8 days 15 hours', NOW() - INTERVAL '8 days 13 hours', 120, 'Szkolenie zespołu DevOps'),
  (v_user_id, v_proj1, NOW() - INTERVAL '9 days 9 hours', NOW() - INTERVAL '9 days 6 hours', 180, 'Implementacja bloga'),
  (v_user_id, v_proj2, NOW() - INTERVAL '10 days 10 hours', NOW() - INTERVAL '10 days 8 hours', 120, 'Testy jednostkowe');

END $$;
