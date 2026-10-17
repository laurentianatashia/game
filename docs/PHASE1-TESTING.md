# Phase 1 End-to-End Testing Guide

## Prerequisites

- Phase 0 setup complete (Postgres + Redis running)
- OpenAI API key configured di `apps/api/.env` (OPENAI_API_KEY)
- Semua apps running (`pnpm dev` dari root)
- Database sudah di-seed (`pnpm prisma:seed` di `apps/api`)

## Test Flow

### 1. Verify KOC Seeded

1. Buka http://localhost:3000
2. Login: `admin@threadwave.local` / `changeme123`
3. Sidebar → **KOC Network**
4. Harus ada 10 KOC dari seed
5. Klik salah satu → detail page dengan "Recent Drafts" (kosong)

### 2. Create Brief

1. Sidebar → **Briefs** → **Create Brief**
2. Isi:
   - Title: "POIPOI Nataru Test"
   - Objective: Seasonal Push
   - Description: "Posting tentang POIPOI Nataru Pack. Tone playful."
   - Target Clusters: ceklis "Parent Muda (Ibu)" + "Foodie"
   - Start: hari ini, End: +30 hari
   - Budget: 25000/KOC, Total: 500000
3. Click **Create Brief**
4. Redirect ke brief detail
5. Lihat "Total Drafts" (sekitar 7: 4 parent_mom + 3 foodie)
6. Status draft: pending_generation → pending_approval (setelah worker proses)

### 3. Tunggu AI Generation (30-90 detik)

Lihat terminal `apps/worker`:
```
[12:35:00] Processing draft generation { draftId: '...' }
[12:35:08] Draft generated successfully
```

Refresh brief detail — draft sudah ada konten.

### 4. Approve Draft

1. Sidebar → **Approvals**
2. Lihat list pending drafts
3. Klik salah satu → lihat full content
4. Click **Approve** → balik ke queue, draft hilang
5. Cek KOC detail — `approvedPosts` naik

### 5. KOC Copy-Paste Workflow

1. Sidebar → **My Drafts**
2. Lihat approved draft + tombol copy
3. Click **Copy Text** → text di clipboard
4. Buka Threads app, paste, post
5. Copy URL posting
6. Kembali dashboard, click **Mark as Posted**
7. Paste URL → submit
8. Draft hilang dari My Drafts
9. Status jadi "posted"

### 6. Verify Compliance Log

1. Sidebar → **Compliance**
2. Lihat event: settings_changed, manual_post (approved/rejected/posted)

### 7. Test Reject

1. Kembali **Approvals**
2. Pilih draft, click **Reject**
3. Isi alasan: "tone terlalu formal"
4. Submit → draft hilang
5. Compliance log ada event "manual_post" dengan reason

### 8. Test Kill Switch

1. Click **Activate** di Kill Switch widget
2. Isi reason
3. Status: ACTIVE
4. Klik **Deactivate** → kembali Inactive

## Acceptance Criteria

- [x] KOC dibuat via API
- [x] Brief dibuat dengan target cluster
- [x] Draft auto-generate via AI untuk KOC matching
- [x] Draft muncul di approval queue
- [x] Admin bisa approve / reject / request revision
- [x] KOC bisa copy approved draft
- [x] KOC bisa mark posted + URL
- [x] Semua action tercatat di compliance log
- [x] Kill switch bisa active/deactivate

## Known Limitations (Phase 1)

- Tidak ada Threads API real — KOC copy-paste manual
- Tone adaptation pakai KOC bio saja (belum scrape real posts)
- Tidak ada email notif
- Tidak ada analytics dashboard
- Single brand (POIPOI)
- Worker tidak auto-pause saat kill switch active (admin manual pause)

## Next Phase (Phase 2)

- Threads API integration untuk auto-post
- Real KOC post scraping untuk tone adaptation
- Email notifications
- Analytics dashboard
- Bulk approval actions
- Multi-brand support
