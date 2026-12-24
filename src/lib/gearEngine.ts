import type {
  DayForecast,
  GearRecommendationItem,
  MountainDestination,
  TripStyle,
} from '@/types/trip';

/**
 * Smart Gear Recommendation Engine
 * Menghasilkan daftar perlengkapan dinamis berdasarkan ramalan suhu malam,
 * probabilitas hujan, kecepatan angin, UV, elevasi gunung, serta gaya trip (Camp vs Tektok).
 */
export function generateGearChecklist(
  day: DayForecast,
  mountain: MountainDestination,
  tripStyle: TripStyle,
): GearRecommendationItem[] {
  const items: GearRecommendationItem[] = [];
  const effectiveNightTemp = Math.min(day.tempMinC, day.apparentMinC);
  const isCold = effectiveNightTemp < 10;
  const isVeryCold = effectiveNightTemp < 5;
  const isRainy = day.precipProbMaxPct >= 30 || day.precipSumMm >= 1.5;
  const isHeavyRain = day.precipProbMaxPct > 55 || day.precipSumMm >= 8;
  const isWindy = day.windGustsMaxKmh >= 26;
  const isHighUv = day.uvIndexMax >= 6;
  const isCamp = tripStyle === 'camp';

  // --- 1. Tidur & Camp (khusus mode Nge-camp) ---
  if (isCamp) {
    items.push({
      id: 'tent',
      name: isWindy ? 'Tenda Double-Layer Frame Alloy + Pasak Ekstra' : 'Tenda Double-Layer + Footprint',
      category: 'Tidur & Camp',
      priority: 'Kritis',
      spec: isWindy ? 'Tahan angin ≥ 30 km/jam, guyline lengkap' : 'Waterproof flysheet minimal PU 2000mm',
      reason: isWindy
        ? `Hembusan angin diprediksi ${Math.round(day.windGustsMaxKmh)} km/jam — frame alloy & tali guyline ekstra wajib dipasang.`
        : `Dibutuhkan untuk bermalam di ${mountain.campAreaName} (${mountain.campElevationM} mdpl).`,
      weightGrams: 2100,
    });

    if (isVeryCold) {
      items.push({
        id: 'sleeping-bag',
        name: 'Sleeping Bag Bulu Angsa / Thermal Extreme',
        category: 'Tidur & Camp',
        priority: 'Kritis',
        spec: 'Comfort rating 0°C s/d -5°C',
        reason: `Suhu malam diprediksi turun hingga ${day.tempMinC.toFixed(1)}°C (terasa ${day.apparentMinC.toFixed(1)}°C).`,
        weightGrams: 1150,
      });
      items.push({
        id: 'matras',
        name: 'Matras Foil / Inflatable R-Value ≥ 3',
        category: 'Tidur & Camp',
        priority: 'Kritis',
        spec: 'Insulasi panas tubuh dari tanah dingin',
        reason: 'Mencegah hilangnya panas tubuh ke permukaan tanah saat suhu di bawah 5°C.',
        weightGrams: 550,
      });
    } else if (isCold) {
      items.push({
        id: 'sleeping-bag',
        name: 'Sleeping Bag Polar / Dacron Hangat',
        category: 'Tidur & Camp',
        priority: 'Kritis',
        spec: 'Comfort rating 5°C – 10°C',
        reason: `Suhu malam berkisar ${day.tempMinC.toFixed(1)}°C — butuh insulasi tidur yang memadai.`,
        weightGrams: 950,
      });
      items.push({
        id: 'matras',
        name: 'Matras Spons / Aluminium Foil',
        category: 'Tidur & Camp',
        priority: 'Disarankan',
        spec: 'Alas tidur anti-lembap',
        reason: 'Menjaga isolasi suhu dan kenyamanan tidur di area camp.',
        weightGrams: 400,
      });
    } else {
      items.push({
        id: 'sleeping-bag',
        name: 'Sleeping Bag Ultralight',
        category: 'Tidur & Camp',
        priority: 'Kritis',
        spec: 'Comfort rating 10°C – 15°C',
        reason: `Suhu malam relatif sejuk (${day.tempMinC.toFixed(1)}°C).`,
        weightGrams: 700,
      });
      items.push({
        id: 'matras',
        name: 'Matras Gulung / Lipat',
        category: 'Tidur & Camp',
        priority: 'Disarankan',
        reason: 'Melindungi dari embun dan permukaan tanah tidak rata.',
        weightGrams: 350,
      });
    }
  }

  // --- 2. Pakaian & Layering ---
  items.push({
    id: 'base-layer',
    name: isVeryCold ? 'Base Layer Thermal (Merino / Heattech)' : 'Baju Quick-Dry + Ganti Lengan Panjang',
    category: 'Pakaian & Layering',
    priority: 'Kritis',
    spec: isVeryCold ? 'Atasan & bawahan thermal (hindari bahan katun)' : 'Bahan cepat kering (polyester/nylon)',
    reason: isVeryCold
      ? 'Menjaga suhu inti tubuh tetap hangat dan cepat menyerap keringat agar tidak memicu hipotermia.'
      : 'Pakaian quick-dry mencegah tubuh kedinginan saat berhenti istirahat.',
    weightGrams: 320,
  });

  if (isCold || isCamp) {
    items.push({
      id: 'mid-layer',
      name: isVeryCold ? 'Jaket Down / Puffer + Mid-Layer Fleece' : 'Jaket Fleece / Polar Mid-Layer',
      category: 'Pakaian & Layering',
      priority: isVeryCold ? 'Kritis' : 'Disarankan',
      spec: isVeryCold ? 'Fill power tinggi untuk suhu < 5°C' : 'Lapisan penghangat untuk camp & summit',
      reason: `Suhu minimum mencapai ${day.tempMinC.toFixed(1)}°C di ketinggian ${mountain.campElevationM} mdpl.`,
      weightGrams: isVeryCold ? 650 : 420,
    });
  }

  if (isCold || isWindy) {
    items.push({
      id: 'accessories-cold',
      name: isVeryCold ? 'Kupluk, Sarung Tangan Tebal & Kaos Kaki Wool' : 'Kupluk / Buff & Sarung Tangan Tipis',
      category: 'Pakaian & Layering',
      priority: isVeryCold ? 'Kritis' : 'Disarankan',
      spec: 'Proteksi ekstremitas dari wind chill',
      reason: `Mengurangi kehilangan panas kepala & jari saat summit subuh (${day.tempMinC.toFixed(1)}°C, angin ${Math.round(day.windGustsMaxKmh)} km/jam).`,
      weightGrams: 180,
    });
  }

  items.push({
    id: 'footwear',
    name: isRainy ? 'Sepatu Gunung Waterproof + Gaiter' : 'Sepatu Trekking / Trail Running Grip Kuat',
    category: 'Pakaian & Layering',
    priority: 'Kritis',
    spec: isRainy ? 'Sol Vibram/anti-slip untuk jalur basah' : 'Ankle support & grip tanah/batu',
    reason: isRainy
      ? `Peluang hujan ${Math.round(day.precipProbMaxPct)}% membuat jalur tanah dan akar rawan licin.`
      : `Mendukung kestabilan kaki di jalur ${mountain.popularTrails[0]}.`,
    weightGrams: 950,
  });

  // --- 3. Cuaca & Proteksi ---
  items.push({
    id: 'outer-shell',
    name: isRainy ? 'Jas Hujan Setelan (2-Piece Raincoat)' : 'Jaket Windbreaker / Water-Repellent',
    category: 'Cuaca & Proteksi',
    priority: isRainy || isWindy ? 'Kritis' : 'Disarankan',
    spec: isHeavyRain ? 'Seam-sealed waterproof + celana hujan' : 'Tahan angin & gerimis ringan',
    reason: isRainy
      ? `Prakiraan hujan ${Math.round(day.precipProbMaxPct)}% (${day.precipSumMm.toFixed(1)} mm) — jas hujan setelan jauh lebih aman daripada ponco saat berangin.`
      : `Menahan terpaan angin hingga ${Math.round(day.windGustsMaxKmh)} km/jam di punggungan terbuka.`,
    weightGrams: 420,
  });

  if (isRainy) {
    items.push({
      id: 'dry-protection',
      name: 'Rain Cover Carrier + Dry Bag / Trash Bag Pelapis Dalam',
      category: 'Cuaca & Proteksi',
      priority: 'Kritis',
      spec: 'Double-layer waterproofing untuk baju & sleeping bag',
      reason: 'Memastikan pakaian tidur dan elektronik tetap 100% kering saat hujan di jalur.',
      weightGrams: 180,
    });
  }

  if (isHighUv || day.sunriseCloudCoverPct <= 35) {
    items.push({
      id: 'sun-protection',
      name: 'Sunscreen SPF 50+, Kacamata UV & Topi Rimba',
      category: 'Cuaca & Proteksi',
      priority: isHighUv ? 'Disarankan' : 'Opsional',
      spec: `Indeks UV puncak diprediksi ${day.uvIndexMax.toFixed(1)}`,
      reason: 'Radiasi UV di ketinggian gunung lebih intens, terutama di jalur sabana terbuka.',
      weightGrams: 140,
    });
  }

  // --- 4. Navigasi & Keselamatan ---
  items.push({
    id: 'headlamp',
    name: 'Headlamp + Baterai Cadangan',
    category: 'Navigasi & Keselamatan',
    priority: 'Kritis',
    spec: 'Minimal 200–300 lumens',
    reason: 'Wajib untuk summit attack jam 03.00–05.30 pagi maupun kondisi darurat malam hari.',
    weightGrams: 130,
  });

  items.push({
    id: 'emergency-kit',
    name: isVeryCold || isHeavyRain ? 'P3K Lengkap + Emergency Blanket (Thermal Foil)' : 'Kotak P3K Personal & Peluit Darurat',
    category: 'Navigasi & Keselamatan',
    priority: 'Kritis',
    spec: 'Plester, antiseptik, obat pribadi, peluit',
    reason:
      isVeryCold || isHeavyRain
        ? 'Emergency foil blanket penting sebagai pertolongan pertama pencegahan hipotermia.'
        : 'Perlengkapan keselamatan standar untuk setiap pendakian.',
    weightGrams: 220,
  });

  items.push({
    id: 'navigation',
    name: 'Peta Offline (GPX) + Powerbank Terisi Penuh',
    category: 'Navigasi & Keselamatan',
    priority: 'Disarankan',
    spec: 'Simpan jalur & simpan checklist sebelum berangkat',
    reason: 'Sinyal seluler terbatas di gunung dan baterai HP cepat turun di suhu dingin.',
    weightGrams: 280,
  });

  if (mountain.difficulty !== 'Pemula' || isRainy) {
    items.push({
      id: 'trekking-pole',
      name: 'Trekking Pole (Sepasang)',
      category: 'Navigasi & Keselamatan',
      priority: isRainy ? 'Disarankan' : 'Opsional',
      spec: 'Mengurangi beban lutut saat turun',
      reason: isRainy
        ? 'Menambah keseimbangan ekstra di jalur licin atau berlumpur.'
        : `Membantu stabilitas di elevasi ${mountain.summitElevationM} mdpl.`,
      weightGrams: 460,
    });
  }

  // --- 5. Logistik & Air ---
  items.push({
    id: 'hydration',
    name: isCamp ? 'Air Minum Minimal 3 Liter + Botol Thermal' : 'Air Minum Minimal 2 Liter + Elektrolit',
    category: 'Logistik & Air',
    priority: 'Kritis',
    spec: isCamp ? 'Termasuk kebutuhan masak & minum malam' : 'Cukup untuk perjalanan pulang-pergi',
    reason: 'Udara pegunungan kering mempercepat dehidrasi meskipun tidak terasa panas.',
    weightGrams: isCamp ? 3000 : 2000,
  });

  items.push({
    id: 'food-stove',
    name: isCamp ? 'Kompor Portable, Nesting, Gas & Logistik Hangat' : 'Makanan Ringan Berkalori Tinggi (Trail Mix / Roti)',
    category: 'Logistik & Air',
    priority: 'Kritis',
    spec: isCamp ? 'Minuman hangat membantu jaga suhu tubuh' : 'Cepat dikonsumsi saat jeda di jalur',
    reason: isCamp
      ? 'Makanan dan minuman hangat sangat efektif memulihkan energi dan menjaga suhu tubuh di malam hari.'
      : 'Menjaga suplai energi selama pendakian tektok.',
    weightGrams: isCamp ? 1350 : 450,
  });

  items.push({
    id: 'trash-bag',
    name: 'Kantong Sampah (Bawa Turun Sampah Sendiri)',
    category: 'Logistik & Air',
    priority: 'Kritis',
    spec: 'Prinsip Leave No Trace',
    reason: 'Wajib membawa kembali seluruh sampah plastik dan sisa logistik ke basecamp.',
    weightGrams: 40,
  });

  return items;
}
