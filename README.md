# JejakCuaca — Perencana Pendakian Gunung & Liburan Alam Berbasis Cuaca

**JejakCuaca** adalah aplikasi web persiapan liburan alam berbasis ramalan cuaca dengan fokus MVP pertama pada **pendakian gunung di Indonesia**, dirancang modular agar mudah diperluas ke aktivitas lain seperti *camp* di pantai dan *glamping*.

## Fitur Utama (MVP v1 — Pendakian Gunung)

1. **Database Koordinat Spesifik Puncak & Area Camp**
   - Mencakup **12 gunung populer Indonesia** (Prau, Merbabu, Papandayan, Gede, Semeru/Ranu Kumbolo, Rinjani, Lawu, Sindoro, Sumbing, Arjuno–Welirang, Batur, dan Kerinci) menggunakan koordinat dan **elevasi akurat** area *camp* maupun puncak (bukan koordinat kota/kabupaten).
   - Toggle langsung antara titik **Area Camp** dan **Puncak** untuk membandingkan suhu & angin di ketinggian berbeda.

2. **Mesin Penilaian Hari (*Holiday Score*, 0–100)**
   Mengubah parameter meteorologi menjadi rekomendasi yang mudah dipahami (**Sangat Disarankan**, **Waspada**, **Tidak Disarankan**) berdasarkan pembobotan:
   - **Curah Hujan & Probabilitas Hujan *(Bobot tertinggi — 40 poin)*:** Penalti tajam jika probabilitas > 50% atau curah hujan tinggi (risiko jalur licin & hipotermia).
   - **Hembusan Angin / *Wind Gusts* *(25 poin)*:** Ambang aman punggungan/puncak di bawah 25–30 km/jam.
   - **Tutupan Awan (*Cloud Cover*) *(20 poin + Bonus Sunrise & Stargazing)*:** Tutupan awan rendah (< 20%) pada jam **04.00–06.00 pagi** memberikan bonus besar untuk *golden sunrise*.
   - **Suhu Minimum Malam *(15 poin)*:** Memicu peringatan dingin ekstrem (< 5°C) dan kebutuhan perlengkapan thermal.

3. **Weekend Finder (2 Minggu ke Depan)**
   - Otomatis memindai hari **Jumat–Minggu** serta rangkaian **Long Weekend** selama 14 hari ke depan lintas gunung Indonesia dan mengurutkan gunung dengan cuaca paling cerah.

4. **Kalender Libur Nasional & *Long Weekend* Indonesia**
   - Menggabungkan data cuaca cerah dengan tanggal merah & cuti bersama Indonesia (2026–2027) untuk menyoroti peluang *long weekend* terbaik.

5. **Smart Gear Checklist Otomatis**
   - Daftar perlengkapan otomatis menyesuaikan suhu malam, probabilitas hujan, kecepatan angin, indeks UV, serta mode pendakian (**Nge-camp** vs **Tektok**).
   - Lengkap dengan spesifikasi (*comfort rating sleeping bag*, *raincoat 2-piece*, *frame alloy*, dll.), estimasi total berat beban (`kg`), tambah barang kustom, dan penyimpanan otomatis di browser (`localStorage`).

## Tech Stack

- **Framework:** Next.js (App Router) + TypeScript
- **Styling:** Vanilla CSS Design System (responsive *mobile-first*, Google Fonts: *Fraunces*, *Plus Jakarta Sans*, *JetBrains Mono*)
- **Ikon:** `lucide-react`
- **Data Cuaca:** [Open-Meteo Forecast API](https://open-meteo.com/) (mendukung parameter `elevation`, data per jam & harian hingga 14–16 hari tanpa API key)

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
