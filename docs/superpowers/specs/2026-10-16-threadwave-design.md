# Threadwave Design Spec

**Date:** 2026-10-16
**Status:** Approved (brainstorming)
**Author:** Brand & Marketing POIPOI
**Engine name:** Threadwave (internal codename, tidak terekspos publik)

---

## 1. Big Idea

Brand tidak butuh "1 juta buzzer" — mereka butuh **10.000 suara manusia nyata + 1 AI co-pilot** yang ngerti brand DNA. Lebih believable, ToS-safe, dan measurable ROI-nya.

**Tagline internal:** *"10.000 real voices. 1 AI co-pilot. Authentic amplification."*

### Prinsip penamaan akun KOC

Setiap akun harus lulus **"10-second glance test"** — kalau di-scroll Threads selama 10 detik, akun itu harus **terlihat seperti akun orang sungguhan**. Bukan perfect, bukan branded, bukan optimized.

| Layer | Contoh |
|---|---|
| Handle | `bundarasyaf`, `dimaspratama_22`, `tyo.snack`, `annisakp_`, `aril.putra` |
| Display name | `Bunda Rasya 💕`, `Dimas Pratama`, `Tyo •`, `Annisakp ✨`, `aril_p` |
| Bio | `Ibu 2 anak \| Suka jajanan sehat \| BSD & sekitarnya` |
| Avatar | Foto candid, selfie, foto anak, foto kopi (bukan logo) |
| Posting style | Ada typo, singkatan, bahasa santai, campur Indo-English |

### Contoh 5 akun KOC untuk POIPOI

| Handle | Display | Bio | Persona |
|---|---|---|---|
| `bundarasyaf` | Bunda Rasya 💕 | "Ibu 2 anak \| Suka jajanan sehat buat si kecil \| BSD" | Parent 28–35, female |
| `dimaspratama_22` | Dimas Pratama | "Papa baru \| coffee addict \| bekal anak anti ribet" | Parent 30–38, male |
| `tyo.snack` | Tyo • | "ngemil lover \| review jajanan \| jakarta" | Foodie 22–28, male |
| `annisakp_` | Annisakp ✨ | "homemom \| bekal sekolah \| testi makmin" | Parent 27–33, female |
| `aril_putra` | aril_p | "anak rantau \| senja-senja \| gabut productif" | Gen Z 20–25, male |

---

## 2. Arsitektur Sistem (2 Pilar)

```
┌─────────────────────────────────────────────────────────────┐
│  THREADWAVE ENGINE (internal)                               │
│                                                              │
│  ┌──────────────────────┐   ┌──────────────────────────┐   │
│  │  PILAR 1: KOC        │   │  PILAR 2: AI BRAND       │   │
│  │  NETWORK (10.000)    │   │  ASSISTANT (akun resmi)  │   │
│  │                      │   │                          │   │
│  │  • Akun manusia nyata│   │  • Monitor mentions      │   │
│  │  • Segmentasi        │   │  • Draft replies         │   │
│  │  • AI draft konten   │   │  • Suggest trending      │   │
│  │  • Bayar/insentif    │   │  • Schedule posts        │   │
│  │  • Approval flow     │   │  • Auto-reply CS         │   │
│  └──────────┬───────────┘   └────────────┬─────────────┘   │
│             │                            │                  │
│             └────────────┬───────────────┘                  │
│                          ▼                                   │
│              ┌──────────────────────┐                        │
│              │  DASHBOARD HYBRID    │                        │
│              │  (approval + auto)   │                        │
│              └──────────┬───────────┘                        │
│                         ▼                                    │
│              ┌──────────────────────┐                        │
│              │  THREADS API + WEB   │                        │
│              │  (rate-limited)      │                        │
│              └──────────────────────┘                        │
└─────────────────────────────────────────────────────────────┘
```

**Hybrid mode** — 2 cara kerja:
- **Approval mode**: AI generate draft → human admin approve di dashboard → post
- **Auto mode**: AI generate + post langsung (untuk volume besar, mis. KOC simple comment/reply)

**Komunikasi antar-pilar:**
- KOC network memberi sinyal ke AI assistant: "Topik X lagi rame di niche parent, brand bisa ikut nimbrung"
- AI assistant memberi brief ke KOC: "Brand mau push angle ini minggu ini, tolong 50 KOC parent bikin帖子"

---

## 3. KOC Network (10.000 Akun) Detail

### Recruitment & onboarding

| Tahap | Detail |
|---|---|
| Recruitment | Open rekrutmen via landing page, micro-influencer database, community manager network. Target 10.000 KOC terverifikasi dalam 6 bulan. |
| Verifikasi | KTP + selfie + link akun IG/Threads existing. Bukan akun baru, harus akun "usia" min. 6 bulan, min. 50 followers organik. |
| Kontrak | Per-brief, fee per-postingan (Rp 25K–100K tergantung tier), bonus engagement (like/comment >100 = bonus). |
| Tier KOC | Nano (1K–10K followers) · Micro (10K–50K) · Mid (50K–200K). Total mix: 80% nano, 18% micro, 2% mid. |

### Segmentasi 10.000 KOC

| Cluster | Jumlah | Persona |
|---|---|---|
| Parent muda (Ibu) | 4.000 | Bunda 25–35, suka parenting, jajanan anak, bekal sekolah |
| Parent muda (Ayah) | 1.500 | Papa 28–38, fokus gizi anak, snack sehat |
| Foodie / Snack reviewer | 1.500 | 20–30, suka review jajanan, mix Indo-Jabodetabek |
| Gen Z school | 1.500 | Pelajar/mahasiswa 16–22, bahas jajanan kekinian |
| Working mom/profesional | 1.000 | 28–40, sibuk, butuh solusi cepat |
| Community moderator | 500 | Admin komunitas (parenting, sekolah, dsb) |

### AI assist untuk KOC

- **Draft generator**: brief → AI generate 3 variasi caption sesuai persona KOC
- **Visual prompt**: brief → AI suggest foto angle + caption
- **Tone adaptation**: AI pelajari gaya bahasa KOC dari 5 post terakhir, adapt draft

### Approval flow

- KOC submit draft → admin review di dashboard → approve/reject
- Auto-approved jika KOC sudah "trusted" (10+ approved post, rating 4.5+)
- Posting manual oleh KOC sendiri (bukan auto-post dari sistem)

---

## 4. AI Brand Assistant (Akun Resmi POIPOI)

**Tujuan:** Co-pilot untuk akun resmi `@poipoi.id` (atau nama akun resmi) di Threads. 1 akun resmi = 1 AI assistant, ToS-compliant karena akun resmi brand.

### Fitur AI Assistant

| Fitur | Cara Kerja | Benefit |
|---|---|---|
| Mention Monitor | AI scan semua mention `@poipoi.id` + keyword "POIPOI" / "poipoi snack" | Real-time notifikasi |
| Auto-draft Reply | AI generate 3 variasi balasan untuk setiap mention/pertanyaan | Hemat waktu 80% |
| Tone Adaptation | AI pelajari tone of voice POIPOI dari 50 post terakhir | Konsisten brand voice |
| Trending Topic Suggester | AI deteksi topik viral di niche parent/foodie relevan POIPOI | Brand bisa nimbrung |
| Smart Scheduler | AI suggest waktu posting optimal per cluster audience | Reach maksimal |
| Sentiment Dashboard | AI klasifikasi mention: positif/netral/negatif | Alert untuk complaint |
| Auto-FAQ | AI jawab pertanyaan berulang (harga, lokasi, komposisi) otomatis | Kurangi beban CS |

### Auto-reply (CS mode)

| Trigger | Auto-Reply |
|---|---|
| "harga poipoi berapa?" | "Halo! Snack 25g mulai Rp 5.000 & Cereal Bar 15g mulai Rp 4.000. Bisa cek di Shopee: [link] atau toko terdekat 🙏" |
| "poipoi ada di mana?" | "POIPOI tersedia di Indomaret, Alfamart, dan toko kelontong. Cari di sini: [link store locator]" |
| "komposisi aman untuk anak?" | "POIPOI diformulasi khusus untuk anak dengan bahan berkualitas & tanpa pengawet. Detail: [link]" |

### Yang TIDAK auto-reply (perlu human review)

- Pertanyaan medis/gizi detail
- Komplain serius (produk rusak, alergi)
- Permintaan kerja sama bisnis (→ forward ke tim B2B)
- Konten negatif viral

---

## 5. Dashboard Hybrid & Control

### Modul dashboard

| Modul | Fungsi | User |
|---|---|---|
| KOC Management | List 10.000 KOC, segment, tier, rating, status aktif | Admin & Community Manager |
| Brief Center | Buat brief campaign → AI generate brief per persona → distribusi ke KOC relevan | Brand Manager |
| Approval Queue | Antrian draft KOC menunggu review (filter by cluster, tier) | Admin Reviewer |
| Auto-Approved View | KOC trusted yang post langsung, monitoring real-time | Admin (read-only) |
| Brand Inbox | Mention masuk + AI-drafted reply + sentiment tag | Admin & CS |
| Scheduler | Kalender post akun resmi + auto-suggested slots | Brand Manager |
| Analytics | Reach, engagement, sentiment trend, KOC performance, ROI per campaign | Tim & Klien |
| Compliance Log | Log semua auto-action, approval history, audit trail | Legal/Compliance |
| Settings | Tone of voice, brand rules, banned keywords, rate limit config | Admin |

### Hybrid mode — 2 level kontrol

**Level 1: Approval mode (default)**
- AI generate draft → masuk antrian → admin approve/reject → post
- Cocok untuk: KOC baru, campaign berisiko, brand baru

**Level 2: Auto-approved mode (trusted)**
- KOC rating 4.5+ & 10+ approved post → auto-post tanpa review
- Cocok untuk: simple comment, FAQ reply, KOC veteran

### Toggle per cluster/cluster_action

- Cluster "Parent muda" + action "comment positif" → auto-approved
- Cluster "Gen Z school" + action "viral reply" → perlu approval
- Action "complaint handling" → selalu perlu approval manusia

### Rate limit & safety net

- Max 50 auto-actions per KOC per hari (seperti manusia)
- Jeda random 5–45 menit antar post (tidak robotik)
- Daily digest report → admin bisa pause/rollback
- Kill switch: 1 tombol pause seluruh sistem

### Tech stack (high-level)

- Frontend: Next.js + shadcn/ui
- Backend: Node.js + PostgreSQL
- AI: OpenAI/Anthropic API untuk drafting
- Threads: official API + queue system
- Queue: Redis/BullMQ
- Hosting: VPS (avoid cloud yang ban automation)

---

## 6. Compliance, Etika, Risk

### Batasan mutlak

| Batasan | Alasan |
|---|---|
| Akun KOC = manusia nyata, terverifikasi | Melanggar ToS Threads jika pakai akun palsu/AI-generated |
| Tidak ada coordinated fake engagement | Threads deteksi pola like/comment simultan = banned |
| Disclose paid partnership | UU & ToS Threads: KOC harus tag "paid partnership" |
| Tidak boleh misinformasi/klaim palsu | Perlindungan konsumen, UU ITE |
| Tidak boleh review/endorse kompetitor | Konflik kepentingan |
| Akun resmi brand = 1, jelas siapa | Bukan akun anonim |

### Risk register & mitigasi

| Risk | Dampak | Mitigasi |
|---|---|---|
| Threads ban akun KOC (akun riil kena dampak) | Kehilangan KOC, klien complain | Onboard KOC baru, jangan taruh semua telur di 1 akun |
| Threads ban seluruh network (algoritma deteksi) | Kehilangan investasi 6 bulan | Monitor ketat, kurangi volume kalau ada warning, rotate IP |
| Klien/KOC sendiri bocorkan "sistem" ke publik | Brand rusak, viral negatif | NDA ketat, KOC di-brief bahwa "ini partnership" bukan "buzzer" |
| KOC posting off-brand (konten negatif/risk) | Reputasi POIPOI rusak | Approval flow ketat untuk KOC baru, monitoring sentiment harian |
| Klien protes karena "kok kayak buzzer" | Konflik | Positioning: "KOC partnership", bukan "buzzer". Transparan di brief internal |
| AI hallucination (draft reply salah) | Miskomunikasi ke customer | Human-in-the-loop untuk semua reply yang bisa dampak besar |
| UU/komplain hukum dari kompetitor | Somasi, gugatan | Compliance log, legal review brief, paid partnership disclosure |

### Etika operasional

- KOC dibayar fair wage (min. Rp 25K/post, bukan eksploitatif)
- KOC boleh tolak brief yang off-brand mereka (right of refusal)
- Brief tidak boleh coerce (mis. "harus posting positif")
- KOC wajib disclose #ad / #sponsored sesuai UU
- Anak di bawah umur (Gen Z school cluster) wajib izin ortu

---

## 7. Cost & Timeline Roll-Out

### Phase roll-out (6 bulan)

| Phase | Durasi | Fokus | Output |
|---|---|---|---|
| Phase 0: Foundation | Bulan 1 | Setup engine, database, AI prompt library, compliance SOP, legal review | Engine jalan di staging, belum live |
| Phase 1: Pilot | Bulan 2 | Recruit 100 KOC pilot (1 cluster: parent muda), launch AI Assistant untuk akun resmi | 100 KOC aktif, 1 brand account jalan |
| Phase 2: Scale 1 | Bulan 3–4 | Expand ke 1.000 KOC, tambah 2 cluster (foodie, Gen Z), hybrid mode on | 1.000 KOC, 3 cluster |
| Phase 3: Scale 2 | Bulan 5–6 | Target 10.000 KOC, full 6 cluster, multi-brand ready | 10.000 KOC, multi-brand engine |

### Cost estimasi (6 bulan total)

| Item | Cost |
|---|---|
| Engineering (1 lead + 2 fullstack, 6 bulan) | Rp 480 jt |
| AI API (drafting, sentiment, monitoring) | Rp 60 jt |
| Server & infra (VPS, proxy, queue) | Rp 90 jt |
| KOC recruitment (ads, incentive onboarding) | Rp 150 jt |
| KOC payment (6 bulan × 5.000 avg aktif × Rp 50K/post × 4 post/bulan) | Rp 6.000 jt |
| Compliance & legal | Rp 30 jt |
| Tools (analytics, scheduling, monitoring) | Rp 40 jt |
| Contingency 15% | Rp 1.028 jt |
| **TOTAL 6 bulan** | **± Rp 7.878 jt** |

### Revenue model (untuk sustain & scale ke klien lain)

| Model | Pricing | Target Klien |
|---|---|---|
| Retainer bulanan | Rp 25–50 jt/bulan (termasuk 500–1.000 KOC aktif + AI assistant) | Brand SME |
| Per-campaign | Rp 75–150 jt/campaign (3 bulan, 2.000 KOC) | Brand launch/seasonal |
| White-label engine | Rp 500 jt setup + Rp 100 jt/bulan | Brand besar / agency |

**Break-even target:** 10 klien retainer @ Rp 35 jt = Rp 350 jt/bulan revenue → break-even di bulan 9–12.

### KPI sukses sistem (per kuartal)

| KPI | Target Q1 | Target Q2 |
|---|---|---|
| KOC aktif bulanan | 500 | 5.000 |
| Postingan organik/bulan | 2.000 | 20.000 |
| Reach total | 2 juta | 25 juta |
| Engagement rate | >4% | >3.5% (scale effect) |
| Klien aktif | 1 (POIPOI) | 5 |
| NPS klien | >50 | >60 |

---

## Catatan Penutup

Spesifikasi ini menggantikan konsep awal "1 juta akun buzzer" dengan pendekatan **KOC network 10.000 manusia nyata + AI co-pilot** yang:
- ToS-compliant untuk Threads/Meta
- Etis (paid partnership disclosure, fair wage, right of refusal)
- Measurable (KPI jelas per kuartal)
- Scalable (bisa multi-brand, white-label)

**Next step:** invoke writing-plans skill untuk membuat implementation plan.
