# ⏱ TimeTrack PL

Prosty Time Tracker + Raporty godzinowe dla polskich freelancerów.

**Tech stack:** Next.js 15 · TypeScript · Tailwind CSS · shadcn/ui · Supabase · Stripe · pdf-lib · Recharts

---

## Jak uruchomić lokalnie

### 1. Sklonuj i zainstaluj zależności

```bash
git clone <url>
cd timetrack-pl
npm install
```

### 2. Skonfiguruj zmienne środowiskowe

```bash
cp .env.local.example .env.local
```

Wypełnij `.env.local` wartościami z Supabase i Stripe (patrz sekcje poniżej).

### 3. Uruchom dev server

```bash
npm run dev
```

Otwórz [http://localhost:3000](http://localhost:3000).

---

## Konfiguracja Supabase (krok po kroku)

1. **Utwórz projekt** na [supabase.com](https://supabase.com)
2. Przejdź do **Settings → API** i skopiuj:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY`
3. **Uruchom migrację** – wejdź w **SQL Editor** i wklej zawartość `supabase/migrations/001_initial.sql`, kliknij **Run**
4. **(Opcjonalnie)** Uruchom seed – wklej `supabase/seed.sql`, zastąp `YOUR_USER_ID` UUID zarejestrowanego użytkownika, kliknij **Run**
5. W **Authentication → URL Configuration** ustaw:
   - Site URL: `http://localhost:3000` (dev) / `https://twoja-domena.com` (prod)
   - Redirect URLs: `http://localhost:3000/auth/callback`

---

## Konfiguracja Stripe (krok po kroku)

1. Utwórz konto na [stripe.com](https://stripe.com)
2. W trybie **Test** (przełącznik w lewym górnym rogu)
3. Przejdź do **Products** → **Add product**:
   - Nazwa: `TimeTrack PL Pro`
   - Cena: `49,00 PLN` / miesiąc (recurring)
   - Skopiuj **Price ID** → `STRIPE_PRO_PRICE_ID`
4. Przejdź do **Developers → API keys**:
   - `Publishable key` → `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
   - `Secret key` → `STRIPE_SECRET_KEY`
5. **Webhook** (lokalny test):
   ```bash
   npm install -g stripe
   stripe login
   stripe listen --forward-to localhost:3000/api/stripe/webhook
   ```
   Skopiuj `webhook signing secret` → `STRIPE_WEBHOOK_SECRET`
6. **Webhook** (produkcja – Vercel):
   - Stripe Dashboard → **Developers → Webhooks → Add endpoint**
   - URL: `https://twoja-domena.com/api/stripe/webhook`
   - Zdarzenia: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.payment_failed`

---

## Deploy na Vercel

1. Zainstaluj Vercel CLI: `npm i -g vercel`
2. W folderze projektu: `vercel`
3. W **Vercel Dashboard → Settings → Environment Variables** dodaj wszystkie zmienne z `.env.local`
4. Zaktualizuj w Supabase Authentication → URL Configuration na domenę Vercel
5. Zaktualizuj webhook URL w Stripe Dashboard

---

## Struktura projektu

```
app/
├── (auth)/            # Strony logowania i rejestracji
├── (dashboard)/       # Chronione strony aplikacji
│   ├── dashboard/     # Timer + szybkie statystyki
│   ├── projects/      # Zarządzanie projektami
│   ├── entries/       # Lista wpisów czasu
│   ├── stats/         # Wykresy i statystyki
│   └── reports/       # Generator PDF
├── api/
│   ├── reports/pdf/   # API generowania PDF
│   └── stripe/        # Checkout, portal, webhook
└── pricing/           # Strona cennika

components/
├── ui/                # Komponenty shadcn/ui
├── auth/              # Formularze logowania
├── dashboard/         # Timer, selektor projektu
├── projects/          # Karty i formularz projektów
├── entries/           # Lista i filtry wpisów
├── stats/             # Karty i wykresy
├── reports/           # Generator raportów
├── layout/            # Sidebar, header, mobile nav
└── pricing/           # Karty cennika

actions/               # Server Actions (Next.js)
hooks/                 # React hooks (timer, realtime, subscription)
lib/                   # Klienty Supabase, Stripe, pdf-lib, utils
types/                 # TypeScript types
supabase/              # Migracje SQL i seed
```

---

## Co dalej (roadmap)

- **Email notifications** – powiadomienia o wygaśnięciu trialu (Resend)
- **Eksport CSV** – bramkowany subskrypcją (jak PDF)
- **Fakturowanie** – wysyłanie PDF przez email (Nodemailer)
- **Multi-user / Teams** – wspólne projekty i raporty
- **Tagi** – tagowanie wpisów czasu
- **PWA / Offline** – śledzenie czasu bez internetu
- **Integracje** – import z Toggl, Clockify

---

## Testowanie kart Stripe (tryb testowy)

| Numer karty          | Wynik           |
|----------------------|-----------------|
| 4242 4242 4242 4242  | Sukces          |
| 4000 0000 0000 9995  | Odrzucona       |
| 4000 0025 0000 3155  | Wymaga 3D Secure|

Data: dowolna przyszła, CVC: dowolne 3 cyfry.
