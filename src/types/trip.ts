export type ActivityType = 'hiking' | 'beach_camp';

export type DifficultyLevel = 'Pemula' | 'Menengah' | 'Menengah-Lanjut' | 'Lanjut';

export type ElevationTarget = 'camp' | 'summit';

export type TripStyle = 'camp' | 'tektok';

export type ScoreRating = 'Sangat Disarankan' | 'Waspada' | 'Tidak Disarankan';

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface MountainDestination {
  id: string;
  name: string;
  region: 'Jawa Barat' | 'Jawa Tengah' | 'Jawa Timur' | 'Bali & Nusa Tenggara' | 'Sumatra';
  province: string;
  activityType: ActivityType;
  difficulty: DifficultyLevel;
  summitName: string;
  summitElevationM: number;
  summitCoordinates: Coordinates;
  campAreaName: string;
  campElevationM: number;
  campCoordinates: Coordinates;
  basecampName: string;
  basecampElevationM: number;
  typicalDuration: string;
  timezone: 'Asia/Jakarta' | 'Asia/Makassar';
  popularTrails: string[];
  highlights: string[];
  safetyNote: string;
}

export interface NationalHoliday {
  date: string; // YYYY-MM-DD
  name: string;
  type: 'libur_nasional' | 'cuti_bersama';
}

export interface HourlyWeatherPoint {
  time: string; // ISO local datetime
  hour: number;
  temperatureC: number;
  apparentTempC: number;
  precipProbPct: number;
  precipMm: number;
  cloudCoverPct: number;
  windSpeedKmh: number;
  windGustsKmh: number;
  weatherCode: number;
}

export interface HolidayScoreBreakdown {
  rainScore: number;
  windScore: number;
  cloudScore: number;
  tempScore: number;
  sunriseBonus: number;
  stargazingBonus: number;
  cappedReason?: string;
  positives: string[];
  warnings: string[];
}

export interface DayForecast {
  date: string; // YYYY-MM-DD
  weekdayShort: string;
  weekdayLong: string;
  dateDisplay: string;
  isWeekend: boolean;
  isFriday: boolean;
  holiday: NationalHoliday | null;
  isLongWeekend: boolean;
  longWeekendLabel?: string;
  holidayScore: number; // 0 - 100
  rating: ScoreRating;
  tempMinC: number;
  tempMaxC: number;
  apparentMinC: number;
  precipProbMaxPct: number;
  precipSumMm: number;
  windSpeedMaxKmh: number;
  windGustsMaxKmh: number;
  sunriseCloudCoverPct: number; // average 04:00 - 06:00
  sunsetCloudCoverPct: number; // average 16:00 - 18:00
  stargazingCloudCoverPct: number; // average 20:00 - 23:00
  uvIndexMax: number;
  waveHeightMaxM?: number | null; // Coastal Marine API (beach_camp)
  weatherCode: number;
  weatherLabel: string;
  breakdown: HolidayScoreBreakdown;
  hourly: HourlyWeatherPoint[];
}

export interface WeekendWindow {
  id: string;
  label: string;
  startDate: string;
  endDate: string;
  dates: string[];
  avgScore: number;
  bestScore: number;
  bestDate: string;
  rating: ScoreRating;
  minTempC: number;
  maxRainProbPct: number;
  maxWindGustsKmh: number;
  avgSunriseCloudPct: number;
  avgSunsetCloudPct: number;
  maxWaveHeightM?: number | null;
  isLongWeekend: boolean;
  holidayNames: string[];
}

export interface MountainForecastResponse {
  mountain: MountainDestination;
  target: ElevationTarget;
  resolvedElevationM: number;
  resolvedCoordinates: Coordinates;
  fetchedAt: string;
  days: DayForecast[];
  weekends: WeekendWindow[];
}

export interface WeekendFinderMountainRank {
  mountain: MountainDestination;
  window: WeekendWindow;
  bestDay: Pick<
    DayForecast,
    | 'date'
    | 'dateDisplay'
    | 'weekdayShort'
    | 'holidayScore'
    | 'rating'
    | 'tempMinC'
    | 'precipProbMaxPct'
    | 'sunriseCloudCoverPct'
    | 'sunsetCloudCoverPct'
    | 'windGustsMaxKmh'
    | 'waveHeightMaxM'
    | 'weatherLabel'
  >;
}

export interface WeekendFinderResponse {
  activity: ActivityType;
  generatedAt: string;
  windows: Array<{
    windowId: string;
    label: string;
    startDate: string;
    endDate: string;
    isLongWeekend: boolean;
    holidayNames: string[];
    rankings: WeekendFinderMountainRank[];
  }>;
}

export type GearCategory =
  | 'Tidur & Camp'
  | 'Pakaian & Layering'
  | 'Cuaca & Proteksi'
  | 'Navigasi & Keselamatan'
  | 'Logistik & Air';

export type GearPriority = 'Kritis' | 'Disarankan' | 'Opsional';

export interface GearRecommendationItem {
  id: string;
  name: string;
  category: GearCategory;
  priority: GearPriority;
  reason: string;
  spec?: string;
  weightGrams: number;
  isCustom?: boolean;
}
