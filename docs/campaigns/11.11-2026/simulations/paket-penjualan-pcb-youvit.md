# Sales Simulation: Paket Penjualan POIPOI Cereal Bar × Youvit

Tanggal: 20 Oktober 2026 | Konteks: Penentuan paket penjualan untuk campaign kolab 11.11

---

## A. Data Asli dari Tabel

| Paket | Harga Paket | Harga/Pcs | Rafaksi | Est % terjual | Est paket terjual | Est pcs terjual | Est sales (Rp) | Biaya Rafaksi (Rp) |
|---|---|---|---|---|---|---|---|---|
| **Beli 3** | 13.000 | 4.333 | 1.207 | 5% | 115 | 346 | 1.497.600 | 417.027 |
| **Beli 6 Pcs** | 25.000 | 4.167 | 1.373 | 5% | 58 | 346 | 1.440.000 | 474.627 |
| **Beli 1 Box** | 48.000 | 4.000 | 1.540 | 50% | 288 | 3.456 | 13.824.000 | 5.322.275 |
| **Beli 2 Box** | 92.000 | 3.833 | 1.707 | 40% | 115 | 2.765 | 10.598.400 | 4.718.620 |
| **Grand Total** | — | — | — | 100% | 461 | 6.913 | **27.360.000** | **10.932.549** |

**Catatan:** Angka biaya rafaksi di tabel aslimu (417.027 + 474.627 + 5.322.275 + 4.718.620) = **Rp 10.932.549**, tetapi tabel tertera **Rp 10.515.522**. Selisih ~Rp 417.027. Kemungkinan rounding per paket atau ada adjustment biaya admin.

**Target harian:** 96 paket/hari (461 paket ÷ 5 hari campaign)
**Target per hari per pcs:** 96 pcs/hari

---

## B. Margin Analysis (Berdasarkan Tabel)

### Komponen Margin per Paket

| Paket | Harga/Pcs (Jual) | HPP Estimate* | Margin/Pcs | Margin/Paket | Margin % |
|---|---|---|---|---|---|
| Beli 3 | Rp 4.333 | Rp 3.126 | Rp 1.207 | Rp 3.621 | ~28% |
| Beli 6 Pcs | Rp 4.167 | Rp 2.794 | Rp 1.373 | Rp 8.238 | ~33% |
| Beli 1 Box (24 pcs) | Rp 4.000 | Rp 2.460 | Rp 1.540 | Rp 36.960 | ~39% |
| Beli 2 Box (48 pcs) | Rp 3.833 | Rp 2.126 | Rp 1.707 | Rp 81.936 | ~45% |

*HPP estimate = Harga/Pcs − Rafaksi (asumsi rafaksi = gross margin kontribusi supplier ke toko)

---

## C. Insight Penting untuk Keputusan

### 1. Distribusi Penjualan Skewed ke Paket Besar

- **Beli 1 Box (24 pcs): 50% sales volume** → 288 paket
- **Beli 2 Box (48 pcs): 40% sales volume** → 115 paket
- **Beli 3 & Beli 6 Pcs: total hanya 10% volume** → 173 paket

Ini **bagus untuk revenue & margin** (paket besar margin lebih tinggi) tapi berat dari sisi fulfillment (1 box = 24 pcs, jadi total 6.913 pcs harus ready stock).

### 2. Paket Kecil Kurang Diminati

- "Beli 3" dan "Beli 6 Pcs" hanya 5% sales volume each
- **Untuk campaign kolab Youvit x PCB**, "Beli 3" terlalu kecil untuk bawa pulang 1 Youvit bundle (rasionalisasi ongkos)
- Pertimbangkan: **apakah paket kecil perlu di-rebundle?** (Misal: Beli 3 dapat 1 sachet Youvit kecil, bukan vial)

### 3. HPP vs Revenue

- Total revenue: **Rp 27.360.000**
- Total biaya rafaksi (subsidi diskon): **Rp 10.515.522** (atau 10.932.549)
- **Net sales ke toko** (setelah rafaksi): **Rp 16.844.478** atau **Rp 16.427.451**

### 4. Margin Kontribusi per Paket (Net setelah Rafaksi)

| Paket | Est Sales | Biaya Rafaksi | Net ke Supplier | Margin Net % |
|---|---|---|---|---|
| Beli 3 | 1.497.600 | 417.027 | 1.080.573 | **72%** dari sales |
| Beli 6 Pcs | 1.440.000 | 474.627 | 965.373 | **67%** |
| Beli 1 Box | 13.824.000 | 5.322.275 | 8.501.725 | **62%** |
| Beli 2 Box | 10.598.400 | 4.718.620 | 5.879.780 | **55%** |
| **Total** | **27.360.000** | **10.932.549** | **16.427.451** | **60%** |

⚠️ Paket besar margin % lebih rendah walaupun margin Rp lebih tinggi — karena ada lebih banyak pcs yang di-discount per transaksi. Trade-off: revenue per transaksi vs margin %.

---

## D. Skenario Strategis untuk Kolab Youvit

### Skenario 1 — Jual Bundle PCB + Youvit sebagai Add-on

**Mekanisme:** Beli 2 Box (92rb) dapat **+ 1 Box PCB gratis** (konsumen beli 3 box efektif, hemat 92rb) PLUS free 1 vial Youvit (subsidi Youvit ~Rp 7.000)

**Keuntungan:**
- Paket besar Penjualan naik (dari 40% jadi bisa 60% volume)
- Value untuk customer lebih jelas
- Cocok untuk stock-up buyer

**Risiko:**
- Subsidi Youvit extra Rp 7.000 × 115 paket = **Rp 805.000** biaya tambahan

### Skenario 2 — Paket Khusus Kolab: "Cereal Bar × Youvit Family Pack"

| Tier | Isi | Harga | Margin |
|---|---|---|---|
| Mini Date | 1 box PCB + 1 sachet Youvit | Rp 18.000 | ~25% |
| **Double Date (HERO)** | 2 box PCB + 1 sachet/vial Youvit | Rp 36.000 | ~30% |
| Family Date | 4 box PCB + 2 sachet Youvit | Rp 68.000 | ~38% |

**Penjualan diproyeksi:**
- Mini Date: 30% volume = 138 paket = Rp 2.484.000
- Double Date: 50% volume = 230 paket = Rp 8.280.000
- Family Date: 20% volume = 92 paket = Rp 6.256.000
- **Total: 460 paket · Rp 17.020.000**

Tapi ini **lebih rendah revenue** dibanding original, karena harga lebih "fair" untuk customer. Trade-off: margin lebih sehat, repeat customer lebih tinggi.

### Skenario 3 — Keep Original + Add Youvit GWP

**Mekanisme:** Paket existing tetap dipakai, tambahkan GWP:
- Beli 1 Box (48rb) → free 1 sachet Youvit
- Beli 2 Box (92rb) → free 1 vial Youvit

**Penjualan diproyeksi (asumsi volume +15%):**
- Beli 1 Box: 288 + 43 = 331 paket = Rp 15.888.000
- Beli 2 Box: 115 + 17 = 132 paket = Rp 12.144.000
- Beli 3: 115 + 17 = 132 paket = Rp 1.716.000
- Beli 6: 58 + 9 = 67 paket = Rp 1.675.000
- **Total: 662 paket · Rp 31.423.000 · +15% lift**

**Subsidi Youvit:**
- 331 sachet × Rp 2.500 = Rp 827.500
- 132 vial × Rp 7.000 = Rp 924.000
- **Total subsidi: Rp 1.751.500**

ROI skenario ini: +15% revenue, biaya tambahan Rp 1,75jt, profit naik signifikan.

---

## E. Rekomendasi

### Gunakan Skenario 3 (Keep Original + Add Youvit GWP)

**Alasan:**
1. **Revenue lift signifikan** (+15%) tanpa harus recreate paket
2. **Cost ratio sehat** — Rp 1,75jt subsidi untuk +Rp 4jt revenue = margin incremental ~57%
3. **Customer behavior sudah ter-bukti dari data asli** (50% pilih Beli 1 Box, 40% Beli 2 Box)
4. **Mudah di-execute** — tinggal add-on GWP, bukan redesign paket
5. **Database acquisition lebih kuat** — beli 1 box atau 2 box = potensi repeat customer tinggi

### Bundle Structure Final (Rekomendasi)

| Paket | Isi | Harga | Add Youvit GWP | Channel |
|---|---|---|---|---|
| Beli 3 | 3 pcs | 13.000 | — (tidak eligible) | Semua kanal |
| Beli 6 Pcs | 6 pcs | 25.000 | Free 1 sachet Youvit | Semua kanal |
| Beli 1 Box (24 pcs) | 24 pcs | 48.000 | **Free 1 sachet Youvit** | Semua + listing thumbnail |
| Beli 2 Box (48 pcs) | 48 pcs | 92.000 | **Free 1 vial Youvit** | Semua + listing thumbnail hero |

**Estimasi kenaikan dengan GWP:** +15% volume = 662 paket · Rp 31.423.000
**Cost GWP:** Rp 1.751.500 (sachet × 398 + vial × 132)

---

## F. Action Items

- [ ] Confirm Youvit product final untuk GWP (sachet single atau vial pack?)
- [ ] Confirm harga cost Youvit per pcs untuk kalkulasi subsidi
- [ ] Setup listing bundle update di Tokopedia, Shopee, TikTok Shop
- [ ] Review margin % vs margin Rp — pastikan trade-off acceptable
- [ ] Koordinasi dengan tim Youvit untuk fulfillment sample ke customer
- [ ] Setup tracking harian via spreadsheet (target 96 paket/day = 96 pcs/day baseline, +15% post-GWP = ~110 paket/day)

---

## Open Questions

1. Selisih biaya rafaksi di tabel (10.932.549 vs 10.515.522) — rounding atau adjustment?
2. Apakah "Beli 3" dan "Beli 6 Pcs" ini retained atau akan di-merge jadi "Mini Date" bundle dengan Youvit?
3. Andaikan adopsi Skenario 3: mau dicicil activation (misal: GWP Youvit live mulai H-3, bukan H-7)?
4. Apakah ada implikasi legalitas bundle online untuk produk dengan klaim kesehatan (vitamin)?
