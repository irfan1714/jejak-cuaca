import type { ActivityType, HolidayScoreBreakdown, ScoreRating } from '@/types/trip';

export interface DailyScoringInput {
  activityType: ActivityType;
  precipProbMaxPct: number;
  precipSumMm: number;
  sunriseCloudCoverPct: number; // avg 04:00 - 06:00
  sunsetCloudCoverPct: number; // avg 16:00 - 18:00
  stargazingCloudCoverPct: number; // avg 20:00 - 23:00
  windGustsMaxKmh: number;
  tempMinC: number;
  apparentMinC: number;
  uvIndexMax: number;
  waveHeightMaxM?: number | null;
  weatherCode: number;
}

export interface DailyScoringResult {
  score: number;
  rating: ScoreRating;
  breakdown: HolidayScoreBreakdown;
}

const THUNDERSTORM_CODES = new Set([95, 96, 99]);

/**
 * Holiday Score Engine (0–100) untuk Pendakian Gunung & Camp Pantai.
 */
export function calculateHolidayScore(input: DailyScoringInput): DailyScoringResult {
  const isBeach = input.activityType === 'beach_camp';
  const positives: string[] = [];
  const warnings: string[] = [];

  // 1. Curah Hujan & Probabilitas Hujan (0 - 40)
  let rainScore = 40;
  if (input.precipProbMaxPct > 75 || input.precipSumMm >= 18) {
    rainScore = 2;
    warnings.push(
      isBeach
        ? `Peluang hujan sangat tinggi (${Math.round(input.precipProbMaxPct)}%, ${input.precipSumMm.toFixed(1)} mm) — tenda pantai rawan tergenang & angin lembap.`
        : `Peluang hujan sangat tinggi (${Math.round(input.precipProbMaxPct)}%, ${input.precipSumMm.toFixed(1)} mm) — risiko jalur licin & hipotermia.`,
    );
  } else if (input.precipProbMaxPct > 50 || input.precipSumMm >= 8) {
    rainScore = 10;
    warnings.push(
      isBeach
        ? `Potensi hujan cukup besar (${Math.round(input.precipProbMaxPct)}%, ${input.precipSumMm.toFixed(1)} mm) — wajib siapkan flysheet & parit drainase tenda.`
        : `Potensi hujan signifikan (${Math.round(input.precipProbMaxPct)}%, ${input.precipSumMm.toFixed(1)} mm) — jalur rawan licin.`,
    );
  } else if (input.precipProbMaxPct > 30 || input.precipSumMm >= 2.5) {
    rainScore = 24;
    warnings.push(
      isBeach
        ? `Berpotensi gerimis/hujan ringan (${Math.round(input.precipProbMaxPct)}%) — pasang flysheet & simpan barang elektronik di dry bag.`
        : `Berpotensi gerimis/hujan ringan (${Math.round(input.precipProbMaxPct)}%) — siapkan jas hujan setelan & rain cover.`,
    );
  } else if (input.precipProbMaxPct > 15 || input.precipSumMm >= 0.5) {
    rainScore = 33;
    positives.push(`Peluang hujan rendah (${Math.round(input.precipProbMaxPct)}%).`);
  } else {
    rainScore = 40;
    positives.push(`Kering dan minim risiko hujan (${Math.round(input.precipProbMaxPct)}%).`);
  }

  // 2. Hembusan Angin / Wind Gusts (0 - 25)
  let windScore = 25;
  const windDanger = isBeach ? 42 : 45;
  const windWarn = isBeach ? 30 : 32;
  if (input.windGustsMaxKmh >= windDanger) {
    windScore = 2;
    warnings.push(
      isBeach
        ? `Angin pesisir kencang (${Math.round(input.windGustsMaxKmh)} km/jam) — berisiko merobohkan tenda & flysheet di pantai terbuka.`
        : `Hembusan angin berbahaya (${Math.round(input.windGustsMaxKmh)} km/jam) di punggungan/puncak — tunda summit attack.`,
    );
  } else if (input.windGustsMaxKmh >= windWarn) {
    windScore = 10;
    warnings.push(
      isBeach
        ? `Angin laut cukup kencang (${Math.round(input.windGustsMaxKmh)} km/jam) — gunakan pasak ekstra & cari area tenda terlindung tebing/pohon.`
        : `Angin cukup kencang (${Math.round(input.windGustsMaxKmh)} km/jam, melewati batas aman 30 km/jam).`,
    );
  } else if (input.windGustsMaxKmh >= 24) {
    windScore = 18;
    warnings.push(
      isBeach
        ? `Angin pantai sedang (${Math.round(input.windGustsMaxKmh)} km/jam) — ikat tali guyline dengan rapat.`
        : `Angin sedang–cukup terasa (${Math.round(input.windGustsMaxKmh)} km/jam) di area terbuka.`,
    );
  } else {
    windScore = 25;
    positives.push(`Angin tenang di bawah ambang aman (${Math.round(input.windGustsMaxKmh)} km/jam).`);
  }

  // 3. Tutupan Awan Golden Hour (0 - 20) + Bonus Sunrise/Sunset & Stargazing
  const goldenCloud = isBeach
    ? Math.min(input.sunriseCloudCoverPct, input.sunsetCloudCoverPct)
    : input.sunriseCloudCoverPct;

  let cloudScore = 20;
  if (goldenCloud <= 20) {
    cloudScore = 20;
  } else if (goldenCloud <= 40) {
    cloudScore = 16;
  } else if (goldenCloud <= 65) {
    cloudScore = 11;
  } else if (goldenCloud <= 85) {
    cloudScore = 6;
  } else {
    cloudScore = 3;
    warnings.push(
      isBeach
        ? `Langit cenderung mendung tebal (${Math.round(goldenCloud)}%) — peluang sunset/sunrise cerah terbatas.`
        : `Tutupan awan pagi tebal (${Math.round(goldenCloud)}%) — peluang melihat sunrise terbatas.`,
    );
  }

  let sunriseBonus = 0;
  if (goldenCloud < 20 && input.precipProbMaxPct <= 35) {
    sunriseBonus = 10;
    positives.push(
      isBeach
        ? `Bonus Golden Hour! Langit sunset/sunrise sangat cerah (awan ${Math.round(goldenCloud)}%).`
        : `Bonus Sunrise! Tutupan awan jam 04.00–06.00 sangat cerah (${Math.round(input.sunriseCloudCoverPct)}%).`,
    );
  } else if (goldenCloud <= 35 && input.precipProbMaxPct <= 35) {
    sunriseBonus = 5;
    positives.push(
      isBeach
        ? `Peluang sunset/sunrise bagus (tutupan awan ${Math.round(goldenCloud)}%).`
        : `Peluang sunrise bagus (tutupan awan pagi ${Math.round(input.sunriseCloudCoverPct)}%).`,
    );
  }

  let stargazingBonus = 0;
  if (input.stargazingCloudCoverPct < 25 && input.precipProbMaxPct <= 35) {
    stargazingBonus = 5;
    positives.push(
      `Langit malam ideal untuk stargazing (awan malam ${Math.round(input.stargazingCloudCoverPct)}%).`,
    );
  }

  // 4. Parameter ke-4 (0 - 15): Gunung = Suhu Minimum Malam | Pantai = Gelombang Laut & Kenyamanan Pesisir
  let tempScore = 15;
  if (isBeach) {
    const wave = input.waveHeightMaxM;
    if (typeof wave === 'number') {
      if (wave >= 3.0) {
        tempScore = 3;
        warnings.push(
          `Gelombang laut tinggi (${wave.toFixed(1)} m) — bahaya pasang besar & arus balik, jangan bermain di bibir air.`,
        );
      } else if (wave >= 2.0) {
        tempScore = 9;
        warnings.push(
          `Ombak cukup besar khas Laut Selatan (${wave.toFixed(1)} m) — dirikan tenda jauh di atas garis pasang.`,
        );
      } else if (wave >= 1.3) {
        tempScore = 13;
        positives.push(`Tinggi gelombang moderat (${wave.toFixed(1)} m) — aman dinikmati dari tepi pantai.`);
      } else {
        tempScore = 15;
        positives.push(`Gelombang relatif tenang (${wave.toFixed(1)} m) dan nyaman untuk beach camp.`);
      }
    } else if (input.uvIndexMax >= 9) {
      tempScore = 12;
      warnings.push(`Indeks UV siang sangat tinggi (${input.uvIndexMax.toFixed(1)}) — wajib sunscreen SPF 50+ & flysheet peneduh.`);
    } else {
      positives.push(`Suhu malam pesisir nyaman (${input.tempMinC.toFixed(1)}°C).`);
    }
  } else {
    if (input.tempMinC < 2 || input.apparentMinC < 0) {
      tempScore = 7;
      warnings.push(
        `Suhu malam ekstrem (${input.tempMinC.toFixed(1)}°C, terasa ${input.apparentMinC.toFixed(1)}°C) — wajib gear suhu beku & pencegahan hipotermia.`,
      );
    } else if (input.tempMinC < 5) {
      tempScore = 10;
      warnings.push(
        `Suhu malam di bawah 5°C (${input.tempMinC.toFixed(1)}°C) — siapkan sleeping bag comfort ≤ 0°C dan base layer thermal.`,
      );
    } else if (input.tempMinC < 10) {
      tempScore = 13;
      positives.push(`Suhu malam dingin khas gunung (${input.tempMinC.toFixed(1)}°C) — nyaman dengan layering lengkap.`);
    } else {
      tempScore = 15;
      positives.push(`Suhu malam relatif bersahabat (${input.tempMinC.toFixed(1)}°C).`);
    }
  }

  let rawTotal = rainScore + windScore + cloudScore + tempScore + sunriseBonus + stargazingBonus;
  let cappedReason: string | undefined;

  if (THUNDERSTORM_CODES.has(input.weatherCode)) {
    rawTotal = Math.min(rawTotal, 34);
    cappedReason = 'Terdeteksi potensi badai petir pada prakiraan cuaca.';
    warnings.unshift(
      isBeach
        ? 'Potensi badai petir — berbahaya berada di area pantai terbuka dan dekat air.'
        : 'Potensi badai petir — sangat berbahaya berada di puncak atau sabana terbuka.',
    );
  } else if (input.windGustsMaxKmh >= (isBeach ? 45 : 48)) {
    rawTotal = Math.min(rawTotal, 38);
    cappedReason = 'Hembusan angin melebihi batas aman ekstrem.';
  } else if (isBeach && typeof input.waveHeightMaxM === 'number' && input.waveHeightMaxM >= 3.5) {
    rawTotal = Math.min(rawTotal, 39);
    cappedReason = 'Tinggi gelombang laut ekstrem (≥ 3.5 m).';
  } else if (input.precipProbMaxPct > 75 && input.precipSumMm >= 15) {
    rawTotal = Math.min(rawTotal, 39);
    cappedReason = isBeach
      ? 'Hujan deras berisiko membuat area camp pantai basah dan berangin.'
      : 'Hujan deras berpotensi menyebabkan jalur sangat licin dan risiko hipotermia.';
  } else if (input.precipProbMaxPct > 55 || input.windGustsMaxKmh >= 35) {
    rawTotal = Math.min(rawTotal, 66);
    cappedReason = 'Skor dibatasi ke kategori Waspada karena potensi hujan atau angin kencang.';
  }

  const score = Math.max(0, Math.min(100, Math.round(rawTotal)));

  let rating: ScoreRating;
  if (score >= 72) {
    rating = 'Sangat Disarankan';
  } else if (score >= 45) {
    rating = 'Waspada';
  } else {
    rating = 'Tidak Disarankan';
  }

  return {
    score,
    rating,
    breakdown: {
      rainScore,
      windScore,
      cloudScore,
      tempScore,
      sunriseBonus,
      stargazingBonus,
      cappedReason,
      positives,
      warnings,
    },
  };
}
