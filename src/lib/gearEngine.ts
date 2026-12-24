import type {
  DayForecast,
  GearRecommendationItem,
  MountainDestination,
  TripStyle,
} from '@/types/trip';

function generateBeachGearChecklist(
  day: DayForecast,
  destination: MountainDestination,
  tripStyle: TripStyle,
): GearRecommendationItem[] {
  const items: GearRecommendationItem[] = [];
  const isCamp = tripStyle === 'camp';
  const isRainy = day.precipProbMaxPct >= 30 || day.precipSumMm >= 1.5;
  const isWindy = day.windGustsMaxKmh >= 24;
  const isHighUv = day.uvIndexMax >= 6;
  const highWaves = typeof day.waveHeightMaxM === 'number' && day.waveHeightMaxM >= 2.0;

  if (isCamp) {
    items.push({
      id: 'beach-tent',
      name: isWindy
        ? 'Tenda Double-Layer Ventilasi Jaring + Pasak Pasir Ekstra'
        : 'Tenda Ventilasi Jaring (Breathable) + Footprint',
      category: 'Tidur & Camp',
      priority: 'Kritis',
      spec: isWindy ? 'Frame kokoh + tali guyline penuh anti-angin laut' : 'Sirkulasi udara baik agar tidak pengap',
      reason: isWindy
        ? `Angin pesisir diprediksi ${Math.round(day.windGustsMaxKmh)} km/jam — pasak panjang/pasir & guyline wajib terpasang rapat.`
        : `Nyaman untuk bermalam di ${destination.campAreaName} dengan suhu malam ${day.tempMinC.toFixed(1)}°C.`,
      weightGrams: 2200,
    });

    items.push({
      id: 'beach-flysheet',
      name: 'Flysheet / Tarp Peneduh + Tiang Portable',
      category: 'Tidur & Camp',
      priority: isRainy || isHighUv ? 'Kritis' : 'Disarankan',
      spec: 'Minimal 3×3 m, waterproof & peneduh UV',
      reason: isRainy
        ? `Melindungi area duduk & tenda dari hujan (${Math.round(day.precipProbMaxPct)}%) serta terik matahari.`
        : `Memberi keteduhan ekstra di pantai terbuka (indeks UV ${day.uvIndexMax.toFixed(1)}).`,
      weightGrams: 750,
    });

    items.push({
      id: 'beach-sleep',
      name: 'Matras Lipat + Selimut / Sleeping Bag Tipis',
      category: 'Tidur & Camp',
      priority: 'Kritis',
      spec: 'Comfort rating 18°C – 22°C (ringan & adem)',
      reason: `Suhu malam pesisir hangat (${day.tempMinC.toFixed(1)}°C), cukup alas tidur bersih dari pasir & selimut tipis.`,
      weightGrams: 700,
    });
  }

  // Pakaian
  items.push({
    id: 'beach-clothes',
    name: 'Pakaian Quick-Dry / Katun Tipis + Baju Ganti Kering',
    category: 'Pakaian & Layering',
    priority: 'Kritis',
    spec: 'Serap keringat & cepat kering dari cipratan air laut',
    reason: 'Udara pesisir lembap dan asin — baju ganti kering menjaga kenyamanan menjelang malam.',
    weightGrams: 450,
  });

  items.push({
    id: 'beach-jacket',
    name: 'Jaket Windbreaker Ringan / Hoodie Malam',
    category: 'Pakaian & Layering',
    priority: isWindy || isCamp ? 'Disarankan' : 'Opsional',
    spec: 'Penahan angin laut malam hari',
    reason: `Hembusan angin pantai mencapai ${Math.round(day.windGustsMaxKmh)} km/jam di malam dan subuh hari.`,
    weightGrams: 320,
  });

  items.push({
    id: 'beach-sandals',
    name: 'Sandal Gunung / Sandal Pantai Anti-Slip',
    category: 'Pakaian & Layering',
    priority: 'Kritis',
    spec: 'Grip aman untuk pasir, batu karang & jalan setapak tebing',
    reason: `Memudahkan mobilitas di area ${destination.popularTrails[0]} dan bebatuan pesisir.`,
    weightGrams: 420,
  });

  // Cuaca & Proteksi
  items.push({
    id: 'beach-sunscreen',
    name: 'Sunscreen SPF 50+ (Water-Resistant), Kacamata UV & Topi',
    category: 'Cuaca & Proteksi',
    priority: 'Kritis',
    spec: `Indeks UV siang diprediksi ${day.uvIndexMax.toFixed(1)}`,
    reason: 'Pantulan sinar matahari dari pasir dan permukaan laut mempercepat sunburn.',
    weightGrams: 180,
  });

  items.push({
    id: 'beach-drybag',
    name: 'Dry Bag Waterproof (Anti Pasir & Cipratan Air Asin)',
    category: 'Cuaca & Proteksi',
    priority: 'Kritis',
    spec: 'Kapasitas 10–20 L untuk HP, kamera, powerbank & baju',
    reason: highWaves
      ? `Gelombang diprediksi ${day.waveHeightMaxM?.toFixed(1)} m — lindungi elektronik dari cipratan air asin dan pasir halus.`
      : 'Menjaga elektronik dan pakaian kering tetap bebas pasir & lembap.',
    weightGrams: 220,
  });

  items.push({
    id: 'beach-repellent',
    name: 'Losion Anti-Nyamuk & Serangga Pantai',
    category: 'Cuaca & Proteksi',
    priority: isCamp ? 'Kritis' : 'Disarankan',
    spec: 'Terutama untuk sore menjelang malam (17.00–21.00)',
    reason: 'Area pesisir dekat pepohonan dan bukit kerap banyak nyamuk & agas saat senja.',
    weightGrams: 90,
  });

  if (isRainy) {
    items.push({
      id: 'beach-raincoat',
      name: 'Jas Hujan / Ponco Ringkas + Cover Tas',
      category: 'Cuaca & Proteksi',
      priority: 'Kritis',
      spec: 'Antisipasi hujan mendadak di pantai terbuka',
      reason: `Peluang hujan mencapai ${Math.round(day.precipProbMaxPct)}% (${day.precipSumMm.toFixed(1)} mm).`,
      weightGrams: 350,
    });
  }

  // Navigasi & Keselamatan
  items.push({
    id: 'beach-light',
    name: isCamp ? 'Lampu Tenda + Headlamp Cadangan' : 'Senter / Headlamp Ringkas',
    category: 'Navigasi & Keselamatan',
    priority: 'Kritis',
    spec: 'Penerangan area camp & jalan setapak malam',
    reason: 'Penerangan minim di area pesisir & tebing setelah matahari terbenam.',
    weightGrams: 180,
  });

  items.push({
    id: 'beach-p3k',
    name: 'P3K Pesisir (Antiseptik, Plester, Gel Aloe Vera)',
    category: 'Navigasi & Keselamatan',
    priority: 'Disarankan',
    spec: 'Penanganan luka karang ringan & kulit terbakar matahari',
    reason: 'Berguna jika tergores batu karang atau terpapar matahari intens.',
    weightGrams: 200,
  });

  // Logistik & Air
  items.push({
    id: 'beach-water',
    name: isCamp ? 'Air Tawar Minum 3–4 Liter + Minuman Elektrolit' : 'Air Minum 2 Liter + Elektrolit',
    category: 'Logistik & Air',
    priority: 'Kritis',
    spec: 'Plus sedikit air tawar bilas tangan/wajah dari air asin',
    reason: 'Cuaca pantai yang panas dan berangin meningkatkan kebutuhan cairan tubuh.',
    weightGrams: isCamp ? 3500 : 2000,
  });

  items.push({
    id: 'beach-food',
    name: isCamp ? 'Kompor Portable (dengan Windshield), Nesting & Logistik' : 'Bekal Ringan & Buah Segar',
    category: 'Logistik & Air',
    priority: isCamp ? 'Disarankan' : 'Opsional',
    spec: isCamp ? 'Windshield sangat penting agar api tidak padam tertiup angin laut' : 'Praktis dinikmati saat sunset',
    reason: isCamp
      ? 'Memasak di pantai membutuhkan pelindung angin (windshield) agar kompor tetap efisien.'
      : 'Menjaga energi selama eksplorasi pantai dan bukit sekitar.',
    weightGrams: isCamp ? 1300 : 500,
  });

  items.push({
    id: 'beach-trash',
    name: 'Kantong Sampah Kuat (Bawa Pulang Semua Sampah)',
    category: 'Logistik & Air',
    priority: 'Kritis',
    spec: 'Jaga kebersihan pantai & ekosistem laut',
    reason: 'Pastikan sampah plastik tidak tertiup angin ke laut.',
    weightGrams: 40,
  });

  return items;
}

/**
 * Smart Gear Recommendation Engine (Pendakian Gunung & Camp Pantai)
 */
export function generateGearChecklist(
  day: DayForecast,
  mountain: MountainDestination,
  tripStyle: TripStyle,
): GearRecommendationItem[] {
  if (mountain.activityType === 'beach_camp') {
    return generateBeachGearChecklist(day, mountain, tripStyle);
  }

  const items: GearRecommendationItem[] = [];
  const effectiveNightTemp = Math.min(day.tempMinC, day.apparentMinC);
  const isCold = effectiveNightTemp < 10;
  const isVeryCold = effectiveNightTemp < 5;
  const isRainy = day.precipProbMaxPct >= 30 || day.precipSumMm >= 1.5;
  const isHeavyRain = day.precipProbMaxPct > 55 || day.precipSumMm >= 8;
  const isWindy = day.windGustsMaxKmh >= 26;
  const isHighUv = day.uvIndexMax >= 6;
  const isCamp = tripStyle === 'camp';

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
