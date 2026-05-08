# Setup & Testing Guide — cuandaringonten

> **Status:** Semua sesi (0–12) selesai ✅ — siap deploy ke Vercel.

## Langkah 1 — Clone & Install

```bash
cd cuandaringonten
npm install
```

## Langkah 2 — Buat `.env.local`

Salin file contoh lalu isi nilainya:

```bash
cp .env.local.example .env.local
```

Nilai yang **wajib diisi** untuk testing fitur utama:

| Variable | Dari mana |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase Dashboard → Project Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase Dashboard → Project Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase Dashboard → Project Settings → API |
| `ANTHROPIC_API_KEY` | console.anthropic.com → API Keys |
| `MIDTRANS_SERVER_KEY` | dashboard.midtrans.com → Settings → Access Keys (Sandbox) |
| `NEXT_PUBLIC_MIDTRANS_CLIENT_KEY` | dashboard.midtrans.com → Settings → Access Keys (Sandbox) |
| `NEXT_PUBLIC_MIDTRANS_SNAP_URL` | `https://app.sandbox.midtrans.com/snap/snap.js` (sandbox) |
| `ADMIN_EMAILS` | Email kamu (untuk akses /admin) |
| `NEXT_PUBLIC_APP_URL` | `http://localhost:3000` (lokal) |

`RESEND_API_KEY` bisa dikosongkan — email akan di-skip otomatis kalau key tidak ada.

## Langkah 3 — Setup Database Supabase

1. Buka Supabase Dashboard → SQL Editor
2. Copy-paste seluruh isi file `supabase/migrations/001_initial_schema.sql`
3. Klik **Run**

Ini akan membuat semua tabel, RLS policies, trigger, dan function yang dibutuhkan.

## Langkah 4 — Konfigurasi Supabase Auth

Di Supabase Dashboard → Authentication → URL Configuration:

- **Site URL**: `http://localhost:3000`
- **Redirect URLs**: tambahkan `http://localhost:3000/auth/callback`

## Langkah 5 — Jalankan Dev Server

```bash
npm run dev
```

Buka `http://localhost:3000`

---

## Semua Fitur (Sesi 0–12)

| Fitur | URL | Kebutuhan |
|---|---|---|
| Landing Page | `/` | — |
| Register | `/register` | Supabase |
| Login | `/login` | Supabase |
| Dashboard | `/dashboard` | Supabase + login |
| Generate CCGD | `/generate` | Claude API + paket aktif |
| Script Generator | `/script` | Claude API + paket aktif |
| Revision Chat | `/ccgd/[id]/revise` | Claude API + kuota revisi |
| Riwayat | `/history` | Supabase + login |
| Pricing | `/pricing` | — |
| Checkout | `/payment/checkout?plan=coba_dulu` | Midtrans Sandbox |
| Profil | `/profile` | Supabase + login |
| Partner Program | `/partner` | Supabase + login + paket aktif |
| Admin Panel | `/admin/submissions` | ADMIN_EMAILS env var |

## Testing Tanpa Paket Berbayar

Untuk testing generate/script/revisi tanpa bayar Midtrans, jalankan SQL ini di Supabase SQL Editor setelah register akun:

```sql
-- Ganti 'email-kamu@email.com' dengan email yang kamu pakai register
UPDATE subscriptions
SET
  plan = 'pro',
  payment_status = 'active',
  billing_type = 'monthly',
  quota_generate_remaining = -1,
  quota_script_remaining = -1,
  quota_revise_remaining = -1,
  period_start = now(),
  period_end = now() + interval '30 days'
WHERE user_id = (
  SELECT id FROM auth.users WHERE email = 'email-kamu@email.com'
);
```

## Testing Midtrans (Sandbox)

Gunakan kartu test Midtrans:
- **Kartu**: 4811 1111 1111 1114
- **CVV**: 123
- **Expiry**: 01/25
- **OTP**: 112233

---

## Deploy ke Vercel

### 1. Push ke GitHub

```bash
git add -A
git commit -m "feat: cuandaringonten v1.0"
git push origin main
```

### 2. Import di Vercel

1. Buka [vercel.com/new](https://vercel.com/new)
2. Import repo GitHub
3. Framework: **Next.js** (auto-detected)
4. Isi semua **Environment Variables** — sama seperti `.env.local` tapi dengan nilai production:

| Variable | Nilai Production |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL Supabase project (sama) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Anon key (sama) |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key (sama) |
| `ANTHROPIC_API_KEY` | API key production |
| `MIDTRANS_SERVER_KEY` | Key production (tanpa `SB-`) |
| `NEXT_PUBLIC_MIDTRANS_CLIENT_KEY` | Client key production |
| `MIDTRANS_IS_PRODUCTION` | `true` |
| `NEXT_PUBLIC_MIDTRANS_SNAP_URL` | `https://app.midtrans.com/snap/snap.js` |
| `RESEND_API_KEY` | API key Resend |
| `ADMIN_EMAILS` | Email admin production |
| `NEXT_PUBLIC_APP_URL` | `https://domain-kamu.vercel.app` |

5. Klik **Deploy**

### 3. Update Supabase Auth URL

Di Supabase Dashboard → Authentication → URL Configuration:

- **Site URL**: `https://domain-kamu.vercel.app`
- **Redirect URLs**: tambahkan `https://domain-kamu.vercel.app/auth/callback`

### 4. Setup Midtrans Webhook (Production)

Di Midtrans Dashboard → Settings → Configuration:

- **Payment Notification URL**: `https://domain-kamu.vercel.app/api/payment/webhook`

### 5. Setup Resend Domain (Opsional)

Untuk email dari domain sendiri (misal `noreply@cuandaringonten.com`):
1. Buka [resend.com/domains](https://resend.com/domains)
2. Tambahkan domain dan ikuti instruksi DNS
3. Update `FROM` di `lib/email/index.ts`

---

## Struktur Folder

```
cuandaringonten/
├── app/
│   ├── (auth)/          # Login, Register, Forgot Password, Callback
│   ├── (dashboard)/     # Dashboard, Generate, Script, History, Partner, Pricing, Profile
│   ├── admin/           # Admin panel — submissions review
│   ├── api/             # API routes
│   │   ├── ccgd/        # generate, revise, revise/apply
│   │   ├── script/      # generate, storyboard, attach
│   │   ├── partner/     # submit
│   │   ├── admin/       # review (GET + POST)
│   │   └── payment/     # create-transaction, webhook
│   └── payment/         # Checkout & finish page
├── components/
│   ├── admin/           # AdminSubmissions
│   ├── auth/            # AuthCard, InputField, SubmitButton
│   ├── dashboard/       # Sidebar, GenerateForm, ScriptForm, PartnerForm, dll
│   └── payment/         # CheckoutButton
├── lib/
│   ├── email/           # Resend client + 5 templates
│   ├── supabase/        # server & client helpers
│   ├── ratelimit.ts     # In-memory rate limiter
│   ├── sanitize.ts      # Input sanitization & validation
│   └── utils.ts         # Helpers
├── supabase/
│   └── migrations/      # SQL schema — jalankan di Supabase
├── types/               # TypeScript interfaces
└── vercel.json          # Vercel deployment config
```
