import type { HolidayScoreBreakdown, ScoreRating } from '@/types/trip';

export interface DailyScoringInput {
  precipProbMaxPct: number;
  precipSumMm: number;
  sunriseCloudCoverPct: number; // avg 04:00 - 06:00
  stargazingCloudCoverPct: number; // avg 20:00 - 23:00
  windGustsMaxKmh: number;
  tempMinC: number;
  apparentMinC: number;
  weatherCode: number;
}

export interface DailyScoringResult {
  score: number;
  rating: ScoreRating;
  breakdown: HolidayScoreBreakdown;
}

const THUNDERSTORM_CODES = new Set([95, 96, 99]);

/**
 * Holiday Score Engine (0–100) untuk pendakian gunung.
 * Bobot utama:
 * 1. Curah Hujan & Probabilitas Hujan (bobot tertinggi: 40 poin + penalti keras >50%)
 * 2. Kecepatan / Hembusan Angin (Wind Gusts: 25 poin, ambang aman < 25–30 km/jam)
 * 3. Tutupan Awan (20 poin + bonus besar jika <20% saat sunrise 04.00–06.00 / stargazing)
 * 4. Suhu Minimum Malam (15 poin + peringatan hipotermia jika < 5°C)
 */
export function calculateHolidayScore(input: DailyScoringInput): DailyScoringResult {
  const positives: string[] = [];
  const warnings: string[] = [];

  // 1. Curah Hujan & Probabilitas Hujan (0 - 40)
  let rainScore = 40;
  if (input.precipProbMaxPct > 75 || input.precipSumMm >= 18) {
    rainScore = 2;
    warnings.push(
      `Peluang hujan sangat tinggi (${Math.round(input.precipProbMaxPct)}%, ${input.precipSumMm.toFixed(1)} mm) — risiko jalur licin & hipotermia.`,
    );
  } else if (input.precipProbMaxPct > 50 || input.precipSumMm >= 8) {
    rainScore = 10;
    warnings.push(
      `Potensi hujan signifikan (${Math.round(input.precipProbMaxPct)}%, ${input.precipSumMm.toFixed(1)} mm) — jalur rawan licin.`,
    );
  } else if (input.precipProbMaxPct > 30 || input.precipSumMm >= 2.5) {
    rainScore = 24;
    warnings.push(
      `Berpotensi gerimis/hujan ringan (${Math.round(input.precipProbMaxPct)}%) — siapkan jas hujan setelan & rain cover.`,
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
  if (input.windGustsMaxKmh >= 45) {
    windScore = 2;
    warnings.push(
      `Hembusan angin berbahaya (${Math.round(input.windGustsMaxKmh)} km/jam) di punggungan/puncak — tunda summit attack.`,
    );
  } else if (input.windGustsMaxKmh >= 32) {
    windScore = 10;
    warnings.push(
      `Angin cukup kencang (${Math.round(input.windGustsMaxKmh)} km/jam, melewati batas aman 30 km/jam).`,
    );
  } else if (input.windGustsMaxKmh >= 25) {
    windScore = 18;
    warnings.push(
      `Angin sedang–cukup terasa (${Math.round(input.windGustsMaxKmh)} km/jam) di area terbuka.`,
    );
  } else {
    windScore = 25;
    positives.push(`Angin tenang di bawah ambang aman (${Math.round(input.windGustsMaxKmh)} km/jam).`);
  }

  // 3. Tutupan Awan (0 - 20) + Bonus Sunrise (0 - 10) & Stargazing (0 - 5)
  const avgGoldenCloud = input.sunriseCloudCoverPct;
  let cloudScore = 20;
  if (avgGoldenCloud <= 20) {
    cloudScore = 20;
  } else if (avgGoldenCloud <= 40) {
    cloudScore = 16;
  } else if (avgGoldenCloud <= 65) {
    cloudScore = 11;
  } else if (avgGoldenCloud <= 85) {
    cloudScore = 6;
  } else {
    cloudScore = 3;
    warnings.push(
      `Tutupan awan pagi tebal (${Math.round(avgGoldenCloud)}%) — peluang melihat sunrise terbatas.`,
    );
  }

  let sunriseBonus = 0;
  if (input.sunriseCloudCoverPct < 20 && input.precipProbMaxPct <= 35) {
    sunriseBonus = 10;
    positives.push(
      `Bonus Sunrise! Tutupan awan jam 04.00–06.00 sangat cerah (${Math.round(input.sunriseCloudCoverPct)}%).`,
    );
  } else if (input.sunriseCloudCoverPct <= 35 && input.precipProbMaxPct <= 35) {
    sunriseBonus = 5;
    positives.push(
      `Peluang sunrise bagus (tutupan awan pagi ${Math.round(input.sunriseCloudCoverPct)}%).`,
    );
  }

  let stargazingBonus = 0;
  if (input.stargazingCloudCoverPct < 25 && input.precipProbMaxPct <= 35) {
    stargazingBonus = 5;
    positives.push(
      `Langit malam ideal untuk stargazing (awan malam ${Math.round(input.stargazingCloudCoverPct)}%).`,
    );
  }

  // 4. Suhu Minimum Malam (0 - 15)
  let tempScore = 15;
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

  let rawTotal = rainScore + windScore + cloudScore + tempScore + sunriseBonus + stargazingBonus;
  let cappedReason: string | undefined;

  // Hard safety caps so hazardous conditions never appear "Sangat Disarankan"
  if (THUNDERSTORM_CODES.has(input.weatherCode)) {
    rawTotal = Math.min(rawTotal, 34);
    cappedReason = 'Terdeteksi potensi badai petir pada prakiraan cuaca.';
    warnings.unshift('Potensi badai petir — sangat berbahaya berada di puncak atau sabana terbuka.');
  } else if (input.windGustsMaxKmh >= 48) {
    rawTotal = Math.min(rawTotal, 38);
    cappedReason = 'Hembusan angin melebihi batas aman ekstrem (≥ 48 km/jam).';
  } else if (input.precipProbMaxPct > 75 && input.precipSumMm >= 15) {
    rawTotal = Math.min(rawTotal, 39);
    cappedReason = 'Hujan deras berpotensi menyebabkan jalur sangat licin dan risiko hipotermia.';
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
