# JejakCuaca — Perencana Pendakian Gunung & Camp Pantai Berbasis Cuaca

**JejakCuaca** adalah aplikasi web persiapan liburan alam berbasis ramalan cuaca untuk **pendakian gunung** dan **camp pantai** di Indonesia.

## Fitur Utama

1. **Database Koordinat Spesifik Gunung & Pantai**
   - **Pendakian Gunung:** 12 gunung populer Indonesia (Prau, Merbabu, Papandayan, Gede, Semeru/Ranu Kumbolo, Rinjani, Lawu, Sindoro, Sumbing, Arjuno–Welirang, Batur, dan Kerinci) dengan koordinat & elevasi akurat untuk **Area Camp** dan **Puncak**.
   - **Camp Pantai:** **Pantai Menganti (Kebumen)** sebagai destinasi utama plus Pantai Jungwok, Sedahan, Sawarna, Tanjung Papuma, dan Tanjung Aan — dilengkapi data tinggi gelombang dari **Open-Meteo Marine API** serta toggle **Camp** vs **Tebing**.

2. **Mesin Penilaian Hari (*Holiday Score*, 0–100)**
   Mengubah parameter meteorologi menjadi rekomendasi yang mudah dipahami (**Sangat Disarankan**, **Waspada**, **Tidak Disarankan**) berdasarkan bobot:
   - **Curah Hujan & Probabilitas Hujan *(40 poin)*:** Penalti tajam jika probabilitas > 50% atau curah hujan tinggi.
   - **Hembusan Angin / *Wind Gusts* *(25 poin)*:** Ambang aman di bawah 25–30 km/jam.
   - **Tutupan Awan Golden Hour *(20 poin + Bonus)*:** Bonus untuk *sunrise* (04.00–06.00), *sunset* pantai (16.00–18.00), dan *stargazing*.
   - **Suhu Minimum Malam *(Gunung)* / Gelombang & Indeks UV *(Pantai)* *(15 poin)*.**

3. **Weekend Finder (2 Minggu ke Depan) & Kalender Libur Nasional**
   - Memindai otomatis hari **Jumat–Minggu** dan rangkaian **Long Weekend** Indonesia (2026–2027) lintas gunung maupun lintas pantai.

4. **Smart Gear Checklist Otomatis**
   - Rekomendasi perlengkapan otomatis khusus gunung maupun khusus pantai (mode **Nge-camp** vs **Tektok / Harian**), estimasi beban (`kg`), tambah barang kustom, dan simpan otomatis di browser (`localStorage`).

## Tech Stack

- **Framework:** Next.js (App Router, `output: 'standalone'`) + TypeScript
- **Styling:** Vanilla CSS Design System (mobile-first, Google Fonts: *Inter* & *JetBrains Mono*)
- **Ikon:** `lucide-react`
- **Data Cuaca & Laut:** [Open-Meteo Forecast API](https://open-meteo.com/) & Open-Meteo Marine API

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Buka `http://localhost:3000` di browser.

## Struktur Proyek

```text
src/
├── app/
│   ├── api/
│   │   ├── forecast/route.ts        # API prakiraan elevasi 1 gunung
│   │   └── weekend-finder/route.ts  # API pemindaian akhir pekan lintas gunung
│   ├── globals.css                  # Design system & responsive styling
│   ├── layout.tsx                   # Fonts & SEO metadata
│   └── page.tsx                     # Server Component entry (SSR initial data)
├── components/
│   ├── HourlyTimelineChart.tsx      # Grafik per jam + highlight slot sunrise 04.00–06.00
│   ├── MountainPlannerApp.tsx       # Antarmuka utama perencana gunung
│   ├── SmartGearChecklist.tsx       # Checklist dinamis + estimasi berat + localStorage
│   └── WeekendFinderPanel.tsx       # Peringkat gunung untuk akhir pekan mendatang
├── data/
│   ├── holidays.ts                  # Kalender libur nasional & deteksi Long Weekend
│   └── mountains.ts                 # Database koordinat & elevasi 12 gunung Indonesia
├── lib/
│   ├── gearEngine.ts                # Rule engine rekomendasi perlengkapan
│   ├── scoring.ts                   # Algoritma Holiday Score (0–100)
│   └── weather.ts                   # Fetcher Open-Meteo + cache + Weekend Finder
└── types/
    └── trip.ts                      # Definisi tipe TypeScript modular
```
