# lockitin.id - Fase A Demo Lomba

Platform micro-event lokal Bali dengan **Agen Isi Kursi** (AI Assistant).

## 🎯 Fase A (Demo Lomba - sampai 3 Januari 2027)

### Fitur yang Diimplementasikan:

#### 1. **Update Biaya & Komisi**
- Biaya layanan: **Rp2.000** per tiket berbayar (sebelumnya Rp1.500)
- Komisi organizer:
  - Gratis: **3%**
  - Pro: **2%** (sebelumnya 1%)
  - Business: **1,5%** (sebelumnya 0%)
- Lock kursi: **5 menit** (sebelumnya 10 menit)

#### 2. **Plafon Pencairan Per Level**
| Level | Syarat | Tahap 1 (H-2) | Plafon per acara |
|-------|--------|---------------|------------------|
| 0 (Baru) | KYC lolos | 20% | Rp2.000.000 |
| 1 (Terbukti) | 1 event selesai | 40% | Rp3.000.000 |
| 2 (Tepercaya) | 3 event, check-in ≥70% | 50% | Rp5.000.000 |
| 3 (Mitra) | 10 event tanpa sengketa | 60% | Rp7.500.000 |

#### 3. **Agen Isi Kursi (Mock)**
- **Chat widget** di halaman event detail (bottom-right)
- Rule-based mock Gemini (tanya jam/harga/sisa kursi)
- Eskalasi otomatis untuk refund/diskon/sengketa
- **Organizer approval screen** untuk draf promosi agen
- **Admin escalation queue** untuk handle escalation

#### 4. **Migration SQL**
- `supabase/migrations/20261223000000_v2_fees.sql` - Update fee & komisi
- `supabase/migrations/20261223000001_v2_agent.sql` - Tables agent

---

## 🚀 Setup & Instalasi

### Prerequisites:
- Node.js ≥ 20.9.0
- Supabase account (opsional untuk Fase A, karena masih mock data)

### Instalasi:

```bash
# Clone repo
git clone <repo-url>
cd bali-microevents

# Install dependencies
npm install

# Setup environment (opsional, menggunakan demo data in-memory)
# cp .env.local.example .env.local

# Run development server
npm run dev
```

Server akan jalan di `http://localhost:3000`.

### Apply Migration (Opsional):

Jika ingin connect ke Supabase:

```bash
# Login ke Supabase CLI
supabase login

# Link project
supabase link --project-ref <your-project-ref>

# Apply migrations
supabase db push
```

---

## 🧪 Testing

### Manual Test:

1. **Agent Chat Widget**
   - Buka `http://localhost:3000`
   - Pilih event (e.g., "Morning Run & Coffee Sanur")
   - Klik icon bot (bottom-right)
   - Tanya: "Jam berapa acara?" / "Harga tiket?" / "Sisa kursi?"
   - Tanya: "Refund" → trigger escalation

2. **Organizer Approval Screen**
   - Login sebagai organizer (demo mode otomatis)
   - Buka `http://localhost:3000/organizer`
   - Klik tab **"Agen Isi Kursi"**
   - Lihat draf promosi → Approve/Reject
   - Toggle mandat agen (Aktif/Dihentikan) per event

3. **Admin Escalation Queue**
   - Login sebagai admin
   - Buka `http://localhost:3000/admin`
   - Klik **"Escalation queue"** (top-right)
   - Lihat antrean eskalasi mock

### Lint & Typecheck:

```bash
# Lint
npm run lint

# Typecheck
npx tsc --noEmit
```

### Tes Wajib Aturan Uang (Verified):

**Input:** 30 tiket × Rp75.000, paket Gratis, Level 0

**Expected Output:**
- Komisi: **Rp67.500** ✓
- Dana bersih: **Rp2.182.500** ✓
- Tahap 1: **Rp436.500** ✓
- Tahap 2: **Rp1.746.000** ✓

---

## 📁 Struktur File Penting

```
src/
├── lib/
│   ├── business-config.ts       # Konfigurasi bisnis terpusat (NEW)
│   ├── plans.ts                 # Paket & komisi (UPDATED)
│   └── payouts.ts               # Level & plafon (UPDATED)
├── app/
│   ├── api/agent/
│   │   ├── chat/route.ts        # Mock Gemini Q&A (NEW)
│   │   ├── escalate/route.ts    # Escalation API (NEW)
│   │   └── queue/route.ts       # Admin queue API (NEW)
│   └── admin/escalation/page.tsx # Admin UI (NEW)
├── components/
│   ├── agent-chat-widget.tsx     # Chat widget (NEW)
│   └── organizer-dashboard-client.tsx # Approval screen (UPDATED)
supabase/migrations/
├── 20261223000000_v2_fees.sql    # Fee & komisi update (NEW)
└── 20261223000001_v2_agent.sql   # Agent tables (NEW)
```

---

## 📸 Screenshots (Coming Soon)

1. Agent chat widget
2. Organizer approval screen
3. Admin escalation queue

---

## 🎓 Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack)
- **Database:** Supabase PostgreSQL (demo mode: in-memory)
- **Styling:** Tailwind CSS 4
- **TypeScript:** 5.x
- **AI Mock:** Rule-based (Fase B: Gemini 3.5 Flash-Lite)

---

## 📋 Roadmap

### ✅ Fase A (Demo Lomba - sampai 3 Jan 2027)
- Biaya Rp2.000, komisi 3%/2%/1.5%, plafon Level 0-3
- Agent chat mock (Q&A + escalation)
- Organizer approval screen
- Admin escalation queue

### 🚧 Fase B (Pilot - bulan 3-5)
- Real Gemini API integration
- Consent & opt-in flow
- WhatsApp promo via add-on
- QRIS payment via mitra berizin
- KYC verification

### 📅 Fase C (Paket Berbayar - bulan 6-9)
- Subscription Pro/Business activation
- Agent kuota enforcement
- Analytics & reporting
- CRM + membership features

---

## 🤝 Contributing

Fase A adalah demo untuk lomba. Contribution guidelines akan tersedia di Fase B.

---

## 📄 License

Proprietary - lockitin.id © 2026

---

**Status:** Fase A Demo Lomba - Ready for submission (25 Desember 2026)
