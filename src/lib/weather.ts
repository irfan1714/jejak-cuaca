import { getHolidayByDate, getLongWeekendInfo } from '@/data/holidays';
import { MOUNTAINS } from '@/data/mountains';
import { calculateHolidayScore } from '@/lib/scoring';
import type {
  DayForecast,
  ElevationTarget,
  HourlyWeatherPoint,
  MountainDestination,
  MountainForecastResponse,
  ScoreRating,
  WeekendFinderMountainRank,
  WeekendFinderResponse,
  WeekendWindow,
} from '@/types/trip';

interface OpenMeteoResponse {
  elevation?: number;
  hourly: {
    time: string[];
    temperature_2m: number[];
    apparent_temperature: number[];
    precipitation_probability: number[];
    precipitation: number[];
    cloud_cover: number[];
    wind_speed_10m: number[];
    wind_gusts_10m: number[];
    weather_code: number[];
  };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    apparent_temperature_min: number[];
    precipitation_sum: number[];
    precipitation_probability_max: number[];
    wind_speed_10m_max: number[];
    wind_gusts_10m_max: number[];
    uv_index_max: number[];
  };
}

const FORECAST_CACHE = new Map<string, { expiresAt: number; data: MountainForecastResponse }>();
const CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes

const WEEKDAYS_SHORT = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const WEEKDAYS_LONG = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

export function decodeWeatherCode(code: number): string {
  if (code === 0) return 'Cerah';
  if (code === 1) return 'Cerah Berawan';
  if (code === 2) return 'Berawan Sebagian';
  if (code === 3) return 'Mendung / Berawan';
  if (code === 45 || code === 48) return 'Berkabut';
  if (code === 51 || code === 53 || code === 55) return 'Gerimis';
  if (code === 56 || code === 57) return 'Gerimis Dingin';
  if (code === 61) return 'Hujan Ringan';
  if (code === 63) return 'Hujan Sedang';
  if (code === 65) return 'Hujan Lebat';
  if (code === 80) return 'Hujan Lokal Ringan';
  if (code === 81) return 'Hujan Lokal Sedang';
  if (code === 82) return 'Hujan Deras';
  if (code === 95) return 'Badai Petir';
  if (code === 96 || code === 99) return 'Badai Petir & Angin Kencang';
  return 'Berawan';
}

function parseIsoDateMeta(isoDate: string) {
  const [y, m, d] = isoDate.split('-').map(Number);
  const utc = new Date(Date.UTC(y, m - 1, d));
  const dow = utc.getUTCDay(); // 0=Sun..6=Sat
  return {
    dow,
    weekdayShort: WEEKDAYS_SHORT[dow],
    weekdayLong: WEEKDAYS_LONG[dow],
    dateDisplay: `${d} ${MONTHS_SHORT[m - 1]}`,
    isWeekend: dow === 0 || dow === 6,
    isFriday: dow === 5,
  };
}

function avg(values: number[], fallback = 50): number {
  if (values.length === 0) return fallback;
  return values.reduce((acc, v) => acc + v, 0) / values.length;
}

function ratingFromScore(score: number): ScoreRating {
  if (score >= 72) return 'Sangat Disarankan';
  if (score >= 45) return 'Waspada';
  return 'Tidak Disarankan';
}

/**
 * Memindai jendela akhir pekan (Jumat–Minggu + perpanjangan Long Weekend) dalam 14 hari ke depan.
 */
export function extractWeekendWindows(days: DayForecast[]): WeekendWindow[] {
  const windows: WeekendWindow[] = [];
  let currentGroup: DayForecast[] = [];

  const flushGroup = () => {
    if (currentGroup.length === 0) return;
    // Keep groups that include at least Saturday or Sunday (or a holiday streak >= 2 days)
    const hasSatOrSun = currentGroup.some((d) => d.isWeekend);
    const hasHoliday = currentGroup.some((d) => Boolean(d.holiday));
    if (hasSatOrSun || (hasHoliday && currentGroup.length >= 2)) {
      const scores = currentGroup.map((d) => d.holidayScore);
      const avgScore = Math.round(avg(scores, 50));
      const bestDay = currentGroup.reduce((best, item) =>
        item.holidayScore > best.holidayScore ? item : best,
      );
      const holidayNames = Array.from(
        new Set(
          currentGroup
            .map((d) => d.holiday?.name)
            .filter((name): name is string => Boolean(name)),
        ),
      );
      const isLongWeekend = currentGroup.some((d) => d.isLongWeekend);
      const first = currentGroup[0];
      const last = currentGroup[currentGroup.length - 1];
      const label =
        first.date === last.date
          ? `${first.weekdayShort}, ${first.dateDisplay}`
          : `${first.weekdayShort} ${first.dateDisplay} – ${last.weekdayShort} ${last.dateDisplay}`;

      windows.push({
        id: `${first.date}_${last.date}`,
        label,
        startDate: first.date,
        endDate: last.date,
        dates: currentGroup.map((d) => d.date),
        avgScore,
        bestScore: bestDay.holidayScore,
        bestDate: bestDay.date,
        rating: ratingFromScore(avgScore),
        minTempC: Math.min(...currentGroup.map((d) => d.tempMinC)),
        maxRainProbPct: Math.max(...currentGroup.map((d) => d.precipProbMaxPct)),
        maxWindGustsKmh: Math.max(...currentGroup.map((d) => d.windGustsMaxKmh)),
        avgSunriseCloudPct: Math.round(avg(currentGroup.map((d) => d.sunriseCloudCoverPct))),
        isLongWeekend,
        holidayNames,
      });
    }
    currentGroup = [];
  };

  for (const day of days) {
    const isCandidate = day.isFriday || day.isWeekend || Boolean(day.holiday) || day.isLongWeekend;
    if (isCandidate) {
      currentGroup.push(day);
    } else {
      flushGroup();
    }
  }
  flushGroup();

  return windows;
}

export async function fetchMountainForecast(
  mountain: MountainDestination,
  target: ElevationTarget = 'camp',
): Promise<MountainForecastResponse> {
  const cacheKey = `${mountain.id}:${target}`;
  const cached = FORECAST_CACHE.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  const coords = target === 'summit' ? mountain.summitCoordinates : mountain.campCoordinates;
  const elevationM = target === 'summit' ? mountain.summitElevationM : mountain.campElevationM;

  const params = new URLSearchParams({
    latitude: coords.lat.toFixed(4),
    longitude: coords.lng.toFixed(4),
    elevation: String(elevationM),
    timezone: mountain.timezone,
    forecast_days: '14',
    hourly: [
      'temperature_2m',
      'apparent_temperature',
      'precipitation_probability',
      'precipitation',
      'cloud_cover',
      'wind_speed_10m',
      'wind_gusts_10m',
      'weather_code',
    ].join(','),
    daily: [
      'weather_code',
      'temperature_2m_max',
      'temperature_2m_min',
      'apparent_temperature_min',
      'precipitation_sum',
      'precipitation_probability_max',
      'wind_speed_10m_max',
      'wind_gusts_10m_max',
      'uv_index_max',
    ].join(','),
  });

  const url = `https://api.open-meteo.com/v1/forecast?${params.toString()}`;
  const response = await fetch(url, {
    next: { revalidate: 1800 },
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    throw new Error(`Open-Meteo API gagal (${response.status}) untuk ${mountain.name}`);
  }

  const raw = (await response.json()) as OpenMeteoResponse;

  // Group hourly points by YYYY-MM-DD
  const hourlyByDate = new Map<string, HourlyWeatherPoint[]>();
  for (let i = 0; i < raw.hourly.time.length; i++) {
    const timeStr = raw.hourly.time[i];
    const dateKey = timeStr.slice(0, 10);
    const hour = Number(timeStr.slice(11, 13));
    const list = hourlyByDate.get(dateKey) ?? [];
    list.push({
      time: timeStr,
      hour,
      temperatureC: raw.hourly.temperature_2m[i] ?? 0,
      apparentTempC: raw.hourly.apparent_temperature[i] ?? raw.hourly.temperature_2m[i] ?? 0,
      precipProbPct: raw.hourly.precipitation_probability[i] ?? 0,
      precipMm: raw.hourly.precipitation[i] ?? 0,
      cloudCoverPct: raw.hourly.cloud_cover[i] ?? 0,
      windSpeedKmh: raw.hourly.wind_speed_10m[i] ?? 0,
      windGustsKmh: raw.hourly.wind_gusts_10m[i] ?? 0,
      weatherCode: raw.hourly.weather_code[i] ?? 0,
    });
    hourlyByDate.set(dateKey, list);
  }

  const days: DayForecast[] = raw.daily.time.map((dateStr, idx) => {
    const meta = parseIsoDateMeta(dateStr);
    const hourly = hourlyByDate.get(dateStr) ?? [];

    const sunriseHours = hourly.filter((pt) => pt.hour >= 4 && pt.hour <= 6);
    const stargazingHours = hourly.filter((pt) => pt.hour >= 20 && pt.hour <= 23);

    const sunriseCloudCoverPct = Math.round(avg(sunriseHours.map((h) => h.cloudCoverPct), 50));
    const stargazingCloudCoverPct = Math.round(avg(stargazingHours.map((h) => h.cloudCoverPct), 50));

    const tempMinC = raw.daily.temperature_2m_min[idx] ?? 10;
    const tempMaxC = raw.daily.temperature_2m_max[idx] ?? 18;
    const apparentMinC = raw.daily.apparent_temperature_min[idx] ?? tempMinC;
    const precipProbMaxPct = raw.daily.precipitation_probability_max[idx] ?? 0;
    const precipSumMm = raw.daily.precipitation_sum[idx] ?? 0;
    const windSpeedMaxKmh = raw.daily.wind_speed_10m_max[idx] ?? 0;
    const windGustsMaxKmh = raw.daily.wind_gusts_10m_max[idx] ?? windSpeedMaxKmh;
    const uvIndexMax = raw.daily.uv_index_max[idx] ?? 5;
    const weatherCode = raw.daily.weather_code[idx] ?? 0;

    const scoring = calculateHolidayScore({
      precipProbMaxPct,
      precipSumMm,
      sunriseCloudCoverPct,
      stargazingCloudCoverPct,
      windGustsMaxKmh,
      tempMinC,
      apparentMinC,
      weatherCode,
    });

    const holiday = getHolidayByDate(dateStr);
    const longWeekend = getLongWeekendInfo(dateStr);

    return {
      date: dateStr,
      weekdayShort: meta.weekdayShort,
      weekdayLong: meta.weekdayLong,
      dateDisplay: meta.dateDisplay,
      isWeekend: meta.isWeekend,
      isFriday: meta.isFriday,
      holiday,
      isLongWeekend: longWeekend.isLongWeekend,
      longWeekendLabel: longWeekend.label,
      holidayScore: scoring.score,
      rating: scoring.rating,
      tempMinC,
      tempMaxC,
      apparentMinC,
      precipProbMaxPct,
      precipSumMm,
      windSpeedMaxKmh,
      windGustsMaxKmh,
      sunriseCloudCoverPct,
      stargazingCloudCoverPct,
      uvIndexMax,
      weatherCode,
      weatherLabel: decodeWeatherCode(weatherCode),
      breakdown: scoring.breakdown,
      hourly,
    };
  });

  const weekends = extractWeekendWindows(days);

  const result: MountainForecastResponse = {
    mountain,
    target,
    resolvedElevationM: Math.round(raw.elevation ?? elevationM),
    resolvedCoordinates: coords,
    fetchedAt: new Date().toISOString(),
    days,
    weekends,
  };

  FORECAST_CACHE.set(cacheKey, {
    expiresAt: Date.now() + CACHE_TTL_MS,
    data: result,
  });

  return result;
}

/**
 * Weekend Finder: Memindai gunung-gunung Indonesia untuk 2 akhir pekan + libur nasional ke depan
 * dan mengurutkan destinasi dari Holiday Score tertinggi.
 */
export async function fetchWeekendFinder(region?: string): Promise<WeekendFinderResponse> {
  const candidates =
    region && region !== 'Semua Wilayah'
      ? MOUNTAINS.filter((m) => m.region === region)
      : MOUNTAINS;

  const forecasts = await Promise.all(
    candidates.map(async (mountain) => {
      try {
        return await fetchMountainForecast(mountain, 'camp');
      } catch {
        return null;
      }
    }),
  );

  const valid = forecasts.filter((item): item is MountainForecastResponse => item !== null);

  // Collect distinct weekend windows by windowId
  const windowMap = new Map<
    string,
    {
      windowId: string;
      label: string;
      startDate: string;
      endDate: string;
      isLongWeekend: boolean;
      holidayNames: string[];
      rankings: WeekendFinderMountainRank[];
    }
  >();

  for (const forecast of valid) {
    for (const win of forecast.weekends) {
      const bestDayFull =
        forecast.days.find((d) => d.date === win.bestDate) ?? forecast.days[0];

      const rankEntry: WeekendFinderMountainRank = {
        mountain: forecast.mountain,
        window: win,
        bestDay: {
          date: bestDayFull.date,
          dateDisplay: bestDayFull.dateDisplay,
          weekdayShort: bestDayFull.weekdayShort,
          holidayScore: bestDayFull.holidayScore,
          rating: bestDayFull.rating,
          tempMinC: bestDayFull.tempMinC,
          precipProbMaxPct: bestDayFull.precipProbMaxPct,
          sunriseCloudCoverPct: bestDayFull.sunriseCloudCoverPct,
          windGustsMaxKmh: bestDayFull.windGustsMaxKmh,
          weatherLabel: bestDayFull.weatherLabel,
        },
      };

      const existing = windowMap.get(win.id);
      if (existing) {
        existing.rankings.push(rankEntry);
      } else {
        windowMap.set(win.id, {
          windowId: win.id,
          label: win.label,
          startDate: win.startDate,
          endDate: win.endDate,
          isLongWeekend: win.isLongWeekend,
          holidayNames: win.holidayNames,
          rankings: [rankEntry],
        });
      }
    }
  }

  const windows = Array.from(windowMap.values())
    .sort((a, b) => a.startDate.localeCompare(b.startDate))
    .map((win) => ({
      ...win,
      rankings: win.rankings.sort(
        (a, b) =>
          b.window.avgScore - a.window.avgScore ||
          b.bestDay.holidayScore - a.bestDay.holidayScore,
      ),
    }));

  return {
    generatedAt: new Date().toISOString(),
    windows,
  };
}
