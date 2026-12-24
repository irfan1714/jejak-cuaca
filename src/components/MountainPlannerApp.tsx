'use client';

import Image from 'next/image';
import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  ChevronDown,
  CloudRain,
  Compass,
  MapPin,
  Mountain,
  Sparkles,
  Sun,
  Tent,
  Thermometer,
  Umbrella,
  Waves,
  Wind,
} from 'lucide-react';
import { getDestinationsByActivity } from '@/data/destinations';
import { HourlyTimelineChart } from '@/components/HourlyTimelineChart';
import { SmartGearChecklist } from '@/components/SmartGearChecklist';
import { WeekendFinderPanel } from '@/components/WeekendFinderPanel';
import type {
  ActivityType,
  ElevationTarget,
  MountainForecastResponse,
  ScoreRating,
  WeekendFinderResponse,
} from '@/types/trip';

interface MountainPlannerAppProps {
  initialMountainForecast: MountainForecastResponse | null;
  initialBeachForecast: MountainForecastResponse | null;
  initialMountainWeekendFinder: WeekendFinderResponse | null;
  initialBeachWeekendFinder: WeekendFinderResponse | null;
}

function scoreColorClass(score: number): string {
  if (score >= 72) return 'score-good';
  if (score >= 45) return 'score-warn';
  return 'score-bad';
}

function scoreStrokeHex(score: number): string {
  if (score >= 72) return '#157a4f';
  if (score >= 45) return '#b36b10';
  return '#b83630';
}

function ratingBadgeClass(rating: ScoreRating): string {
  if (rating === 'Sangat Disarankan') return 'good';
  if (rating === 'Waspada') return 'warn';
  return 'bad';
}

function pickDefaultDate(forecast: MountainForecastResponse | null): string {
  if (!forecast || forecast.days.length === 0) return '';
  if (forecast.weekends.length > 0) {
    const bestWeekend = forecast.weekends.reduce((best, win) =>
      win.bestScore > best.bestScore ? win : best,
    );
    return bestWeekend.bestDate;
  }
  return forecast.days[0].date;
}

export function MountainPlannerApp({
  initialMountainForecast,
  initialBeachForecast,
  initialMountainWeekendFinder,
  initialBeachWeekendFinder,
}: MountainPlannerAppProps) {
  const [activity, setActivity] = useState<ActivityType>('hiking');
  const [activeTab, setActiveTab] = useState<'planner' | 'weekend'>('planner');

  const [mountainForecast, setMountainForecast] = useState<MountainForecastResponse | null>(
    initialMountainForecast,
  );
  const [beachForecast, setBeachForecast] = useState<MountainForecastResponse | null>(
    initialBeachForecast,
  );

  const [selectedMountainId, setSelectedMountainId] = useState<string>(
    initialMountainForecast?.mountain.id ?? 'prau',
  );
  const [selectedBeachId, setSelectedBeachId] = useState<string>(
    initialBeachForecast?.mountain.id ?? 'pantai-menganti',
  );

  const [elevationTarget, setElevationTarget] = useState<ElevationTarget>('camp');
  const [selectedDate, setSelectedDate] = useState<string>(() =>
    pickDefaultDate(initialMountainForecast),
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isBeach = activity === 'beach_camp';
  const destinations = useMemo(() => getDestinationsByActivity(activity), [activity]);
  const forecast = isBeach ? beachForecast : mountainForecast;
  const selectedDestinationId = isBeach ? selectedBeachId : selectedMountainId;
  const activeWeekendFinder = isBeach ? initialBeachWeekendFinder : initialMountainWeekendFinder;

  const loadForecast = async (
    destinationId: string,
    target: ElevationTarget,
    nextActivity: ActivityType,
    preferredDate?: string,
  ) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/forecast?mountainId=${encodeURIComponent(destinationId)}&target=${encodeURIComponent(target)}`,
      );
      if (!res.ok) {
        throw new Error('Gagal memuat ramalan cuaca dari Open-Meteo.');
      }
      const next = (await res.json()) as MountainForecastResponse;
      if (nextActivity === 'beach_camp') {
        setBeachForecast(next);
        setSelectedBeachId(destinationId);
      } else {
        setMountainForecast(next);
        setSelectedMountainId(destinationId);
      }
      setElevationTarget(target);

      if (preferredDate && next.days.some((d) => d.date === preferredDate)) {
        setSelectedDate(preferredDate);
      } else if (next.days.some((d) => d.date === selectedDate)) {
        // keep current date when toggling Camp vs Summit/Cliff
      } else {
        setSelectedDate(pickDefaultDate(next));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan memuat cuaca.');
    } finally {
      setLoading(false);
    }
  };

  const handleSwitchActivity = (nextActivity: ActivityType) => {
    if (nextActivity === activity) return;
    setError(null);
    setActivity(nextActivity);
    setElevationTarget('camp');

    const cachedForecast = nextActivity === 'beach_camp' ? beachForecast : mountainForecast;
    if (cachedForecast) {
      setSelectedDate(pickDefaultDate(cachedForecast));
    } else {
      const fallbackId = nextActivity === 'beach_camp' ? 'pantai-menganti' : 'prau';
      void loadForecast(fallbackId, 'camp', nextActivity);
    }
  };

  const selectedDay = useMemo(() => {
    if (!forecast || forecast.days.length === 0) return null;
    return forecast.days.find((d) => d.date === selectedDate) ?? forecast.days[0];
  }, [forecast, selectedDate]);

  const bestWeekend = useMemo(() => {
    if (!forecast || forecast.weekends.length === 0) return null;
    return forecast.weekends.reduce((best, win) =>
      win.avgScore > best.avgScore ? win : best,
    );
  }, [forecast]);

  const handleOpenFromWeekendFinder = (destinationId: string, date: string) => {
    setError(null);
    setActiveTab('planner');
    void loadForecast(destinationId, 'camp', activity, date);
  };

  const ringRadius = 37;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = selectedDay
    ? ringCircumference - (selectedDay.holidayScore / 100) * ringCircumference
    : ringCircumference;

  return (
    <div className="app-shell">
      {/* Top Navigation */}
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <div className={`brand-mark ${isBeach ? 'beach' : ''}`} aria-hidden="true">
              {isBeach ? <Umbrella size={19} /> : <Mountain size={19} />}
            </div>
            <div>
              <div className="brand-name">JejakCuaca</div>
              <span className="brand-sub">Perencana Liburan Alam Berbasis Cuaca</span>
            </div>
          </div>

          <div className="nav-controls">
            <div className="activity-bar" role="group" aria-label="Modul Aktivitas Liburan">
              <button
                id="activity-hiking-btn"
                type="button"
                className={`activity-pill ${!isBeach ? 'active' : ''}`}
                onClick={() => handleSwitchActivity('hiking')}
              >
                <Mountain size={14} />
                Pendakian Gunung
              </button>
              <button
                id="activity-beach-btn"
                type="button"
                className={`activity-pill ${isBeach ? 'active beach' : ''}`}
                onClick={() => handleSwitchActivity('beach_camp')}
              >
                <Umbrella size={14} />
                Camp Pantai
              </button>
            </div>

            <nav className="view-tabs" aria-label="Navigasi Utama">
              <button
                id="tab-planner"
                type="button"
                className={`view-tab ${activeTab === 'planner' ? `active ${isBeach ? 'beach' : ''}` : ''}`}
                onClick={() => {
                  setError(null);
                  setActiveTab('planner');
                }}
              >
                <Compass size={14} />
                {isBeach ? 'Perencana Pantai' : 'Perencana Gunung'}
              </button>
              <button
                id="tab-weekend-finder"
                type="button"
                className={`view-tab ${activeTab === 'weekend' ? `active ${isBeach ? 'beach' : ''}` : ''}`}
                onClick={() => {
                  setError(null);
                  setActiveTab('weekend');
                }}
              >
                <Calendar size={14} />
                Weekend Finder
              </button>
            </nav>
          </div>
        </div>
      </header>

      <main className="main-container">
        {/* Hero Banner */}
        <section className="hero-banner" aria-label="Pilih Destinasi dan Ringkasan Akhir Pekan">
          <Image
            src={isBeach ? '/images/hero-beach.jpg' : '/images/hero-sunrise.jpg'}
            alt={
              isBeach
                ? 'Pemandangan tebing karst hijau dan teluk pasir putih Pantai Menganti saat sore hari'
                : 'Pemandangan punggungan gunung Indonesia saat matahari terbit di atas lautan awan'
            }
            fill
            priority
            sizes="(max-width: 1200px) 100vw, 1200px"
            className="hero-bg-img"
          />
          <div className="hero-scrim" aria-hidden="true" />

          <div className="hero-content">
            <div>
              <h1 className="hero-title">
                {isBeach
                  ? 'Cek cuaca, angin & gelombang sebelum camp di pantai.'
                  : 'Pilih tanggal pendakian terbaik sebelum melangkah ke jalur.'}
              </h1>
              <p className="hero-subtitle">
                {isBeach
                  ? 'Prakiraan cuaca pesisir & tinggi ombak untuk Pantai Menganti dan spot beach camp populer Indonesia, lengkap dengan Holiday Score, golden hour sunset, dan daftar perlengkapan.'
                  : 'Ramalan cuaca presisi pada koordinat & elevasi puncak maupun area camp, lengkap dengan Holiday Score, pantauan awan sunrise 04.00–06.00, kalender libur nasional, dan checklist otomatis.'}
              </p>

              <div className="hero-picker-row">
                <div className="hero-select-wrap">
                  <select
                    id="mountain-selector"
                    aria-label={isBeach ? 'Pilih Pantai Tujuan' : 'Pilih Gunung Tujuan'}
                    className="hero-select"
                    value={selectedDestinationId}
                    onChange={(e) => {
                      setActiveTab('planner');
                      void loadForecast(e.target.value, 'camp', activity);
                    }}
                  >
                    {destinations.map((dest) => (
                      <option key={dest.id} value={dest.id}>
                        {dest.name} — {isBeach ? dest.province : `${dest.summitElevationM} mdpl (${dest.region})`}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={17} className="hero-select-icon" />
                </div>

                <button
                  id="hero-open-weekend-finder"
                  type="button"
                  className="hero-cta-btn"
                  onClick={() => setActiveTab('weekend')}
                >
                  <Sparkles size={15} />
                  Cari Akhir Pekan Paling Cerah
                </button>
              </div>
            </div>

            {bestWeekend && forecast && (
              <aside className="hero-weekend-spotlight" aria-label="Rekomendasi Akhir Pekan Terbaik">
                <div className="spotlight-label">
                  <Sparkles size={13} />
                  {bestWeekend.isLongWeekend ? 'Long Weekend Terbaik' : 'Akhir Pekan Terbaik'}
                </div>
                <div className="spotlight-title">
                  {forecast.mountain.name} · {bestWeekend.label}
                </div>
                <p className="spotlight-meta">
                  {bestWeekend.holidayNames.length > 0
                    ? `Bertepatan dengan ${bestWeekend.holidayNames.join(' & ')}.`
                    : isBeach && typeof bestWeekend.maxWaveHeightM === 'number'
                      ? `Tinggi gelombang ~${bestWeekend.maxWaveHeightM.toFixed(1)} m, awan sunset ${bestWeekend.avgSunsetCloudPct}%.`
                      : `Awan sunrise ${bestWeekend.avgSunriseCloudPct}%, suhu min ${bestWeekend.minTempC.toFixed(1)}°C.`}
                </p>
                <div className="spotlight-stats">
                  <span>
                    Holiday Score:{' '}
                    <strong className={`mono ${scoreColorClass(bestWeekend.avgScore)}`}>
                      {bestWeekend.avgScore}/100
                    </strong>
                  </span>
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ padding: '0.3rem 0.65rem', fontSize: '0.76rem' }}
                    onClick={() => {
                      setActiveTab('planner');
                      setSelectedDate(bestWeekend.bestDate);
                    }}
                  >
                    Lihat Hari Terbaik
                  </button>
                </div>
              </aside>
            )}
          </div>
        </section>

        {error && <div className="error-box">{error}</div>}

        {activeTab === 'weekend' ? (
          <WeekendFinderPanel
            key={activity}
            activity={activity}
            initialData={activeWeekendFinder}
            onSelectDestinationDate={handleOpenFromWeekendFinder}
          />
        ) : forecast && selectedDay ? (
          <>
            {/* Destination Metadata & Spot/Elevation Switcher */}
            <section className="mountain-strip" aria-label="Informasi Titik Lokasi Destinasi">
              <div className="mountain-meta-left">
                <div className="mountain-meta-title-row">
                  <h2 className="mountain-name">{forecast.mountain.name}</h2>
                  <span className="meta-chip">{forecast.mountain.province}</span>
                  <span className="meta-chip">{forecast.mountain.typicalDuration}</span>
                  {loading && <span className="loading-bar">Memperbarui data cuaca...</span>}
                </div>
                <div className="mountain-coords">
                  <span>
                    <MapPin size={13} style={{ verticalAlign: '-2px', marginRight: 3 }} />
                    {elevationTarget === 'camp'
                      ? forecast.mountain.campAreaName
                      : forecast.mountain.summitName}
                  </span>
                  <span className="mono">
                    {forecast.resolvedCoordinates.lat.toFixed(4)},{' '}
                    {forecast.resolvedCoordinates.lng.toFixed(4)}
                  </span>
                  <span className="mono" style={{ fontWeight: 600, color: 'var(--pine-700)' }}>
                    {forecast.resolvedElevationM} mdpl
                  </span>
                  <span>
                    {isBeach ? 'Spot' : 'Jalur'}: {forecast.mountain.popularTrails.join(', ')}
                  </span>
                </div>
              </div>

              <div className="elevation-toggle" role="group" aria-label="Titik Prakiraan Cuaca">
                <button
                  id="target-camp-btn"
                  type="button"
                  className={`elevation-btn ${elevationTarget === 'camp' ? 'active' : ''}`}
                  onClick={() =>
                    void loadForecast(selectedDestinationId, 'camp', activity, selectedDate)
                  }
                >
                  <Tent size={14} />
                  Camp · {forecast.mountain.campElevationM}m
                </button>
                <button
                  id="target-summit-btn"
                  type="button"
                  className={`elevation-btn ${elevationTarget === 'summit' ? 'active' : ''}`}
                  onClick={() =>
                    void loadForecast(selectedDestinationId, 'summit', activity, selectedDate)
                  }
                >
                  {isBeach ? <Compass size={14} /> : <Mountain size={14} />}
                  {isBeach ? 'Tebing' : 'Puncak'} · {forecast.mountain.summitElevationM}m
                </button>
              </div>
            </section>

            {/* 14-Day Holiday Score Strip */}
            <section className="forecast-strip-section" aria-label="Prakiraan 14 Hari ke Depan">
              <div className="section-header">
                <div>
                  <h3 className="section-title">Prakiraan 14 Hari &amp; Holiday Score</h3>
                  <p className="section-desc">
                    Pilih tanggal untuk mengecek detail cuaca, grafik per jam, dan checklist perlengkapan otomatis.
                  </p>
                </div>

                {forecast.weekends.length > 0 && (
                  <div className="weekend-jump-row">
                    {forecast.weekends.map((win) => (
                      <button
                        key={win.id}
                        type="button"
                        className={`weekend-chip-btn ${win.isLongWeekend ? 'long-weekend' : ''}`}
                        onClick={() => setSelectedDate(win.bestDate)}
                      >
                        <Calendar size={12} />
                        {win.isLongWeekend ? 'Long Weekend' : 'Akhir Pekan'} {win.label}
                        <strong className={`mono ${scoreColorClass(win.avgScore)}`}>
                          {win.avgScore}
                        </strong>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="day-strip" role="listbox" aria-label="Daftar Tanggal Prakiraan">
                {forecast.days.map((day) => {
                  const isSelected = day.date === selectedDay.date;
                  return (
                    <button
                      key={day.date}
                      id={`day-card-${day.date}`}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      className={`day-card ${isSelected ? 'selected' : ''}`}
                      onClick={() => setSelectedDate(day.date)}
                    >
                      <div className="day-card-top">
                        <span
                          className={`day-weekday ${day.isWeekend || day.holiday ? 'weekend' : ''}`}
                        >
                          {day.weekdayShort}
                        </span>
                        <span className="day-date mono">{day.dateDisplay}</span>
                      </div>

                      {day.holiday ? (
                        <span className="day-holiday-dot" title={day.holiday.name}>
                          {day.holiday.type === 'cuti_bersama' ? 'Cuti Bersama' : 'Libur Nasional'}
                        </span>
                      ) : day.isLongWeekend ? (
                        <span className="day-holiday-dot">Long Weekend</span>
                      ) : (
                        <span
                          style={{
                            fontSize: '0.7rem',
                            color: 'var(--ink-muted)',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {day.weatherLabel}
                        </span>
                      )}

                      <div className="day-score-row">
                        <span className={`day-score-num mono ${scoreColorClass(day.holidayScore)}`}>
                          {day.holidayScore}
                        </span>
                        <span className="day-temp-range mono">
                          {Math.round(day.tempMinC)}°/{Math.round(day.tempMaxC)}°
                        </span>
                      </div>

                      <div className="day-mini-meta mono">
                        <span title="Peluang hujan maksimum">
                          <CloudRain size={11} style={{ verticalAlign: '-1px', marginRight: 2 }} />
                          {Math.round(day.precipProbMaxPct)}%
                        </span>
                        {isBeach && typeof day.waveHeightMaxM === 'number' ? (
                          <span title="Tinggi gelombang maksimum">
                            <Waves size={11} style={{ verticalAlign: '-1px', marginRight: 2 }} />
                            {day.waveHeightMaxM.toFixed(1)}m
                          </span>
                        ) : (
                          <span title={isBeach ? 'Tutupan awan sunset 16–18' : 'Tutupan awan sunrise 04–06'}>
                            <Sun size={11} style={{ verticalAlign: '-1px', marginRight: 2 }} />
                            {Math.round(
                              isBeach ? day.sunsetCloudCoverPct : day.sunriseCloudCoverPct,
                            )}
                            %
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Selected Day Deep Dive + Smart Gear Checklist */}
            <div className="deep-dive-grid">
              <div className="stack-col">
                <section className="panel-card" aria-label="Analisis Holiday Score">
                  <div className="verdict-header">
                    <div className="score-ring-wrap">
                      <svg width="90" height="90" className="score-ring-svg" aria-hidden="true">
                        <circle
                          cx="45"
                          cy="45"
                          r={ringRadius}
                          fill="none"
                          stroke="rgba(20, 28, 23, 0.08)"
                          strokeWidth="7.5"
                        />
                        <circle
                          cx="45"
                          cy="45"
                          r={ringRadius}
                          fill="none"
                          stroke={scoreStrokeHex(selectedDay.holidayScore)}
                          strokeWidth="7.5"
                          strokeLinecap="round"
                          strokeDasharray={ringCircumference}
                          strokeDashoffset={ringOffset}
                        />
                      </svg>
                      <div className="score-ring-center">
                        <span
                          className={`score-ring-value mono ${scoreColorClass(selectedDay.holidayScore)}`}
                        >
                          {selectedDay.holidayScore}
                        </span>
                        <span className="score-ring-max mono">/100</span>
                      </div>
                    </div>

                    <div className="verdict-meta">
                      <span className={`rating-badge ${ratingBadgeClass(selectedDay.rating)}`}>
                        {selectedDay.rating}
                      </span>
                      <h3 className="verdict-date-title">
                        {selectedDay.weekdayLong}, {selectedDay.dateDisplay}
                      </h3>
                      <p className="verdict-weather-line">
                        {selectedDay.weatherLabel} · Suhu {selectedDay.tempMinC.toFixed(1)}°C –{' '}
                        {selectedDay.tempMaxC.toFixed(1)}°C
                        {isBeach && typeof selectedDay.waveHeightMaxM === 'number'
                          ? ` · Ombak ${selectedDay.waveHeightMaxM.toFixed(1)} m`
                          : ` (terasa min ${selectedDay.apparentMinC.toFixed(1)}°C)`}
                      </p>

                      {(selectedDay.holiday || selectedDay.isLongWeekend) && (
                        <div className="holiday-banner">
                          <Sparkles size={13} />
                          {selectedDay.holiday
                            ? selectedDay.holiday.name
                            : selectedDay.longWeekendLabel}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* 4 Scoring Parameters */}
                  <div className="params-grid">
                    <div className="param-item">
                      <div className="param-head">
                        <span className="param-label">
                          <CloudRain size={14} />
                          Curah &amp; Peluang Hujan
                        </span>
                        <span className="mono">{selectedDay.breakdown.rainScore}/40</span>
                      </div>
                      <div className="param-val mono">
                        {Math.round(selectedDay.precipProbMaxPct)}% ·{' '}
                        {selectedDay.precipSumMm.toFixed(1)} mm
                      </div>
                      <p className="param-sub">
                        {isBeach
                          ? 'Bobot tertinggi — peluang > 50% membuat area camp pantai basah & lembap.'
                          : 'Bobot tertinggi — ambang waspada > 50% (risiko jalur licin & hipotermia).'}
                      </p>
                      <div className="param-bar-track">
                        <div
                          className="param-bar-fill"
                          style={{
                            width: `${(selectedDay.breakdown.rainScore / 40) * 100}%`,
                            background:
                              selectedDay.precipProbMaxPct > 50 ? '#b83630' : '#157a4f',
                          }}
                        />
                      </div>
                    </div>

                    <div className="param-item">
                      <div className="param-head">
                        <span className="param-label">
                          <Sun size={14} />
                          {isBeach ? 'Awan Sunset & Sunrise' : 'Awan Sunrise & Stargazing'}
                        </span>
                        <span className="mono">
                          {selectedDay.breakdown.cloudScore +
                            selectedDay.breakdown.sunriseBonus +
                            selectedDay.breakdown.stargazingBonus}
                          /35
                        </span>
                      </div>
                      <div className="param-val mono">
                        {isBeach
                          ? `${selectedDay.sunsetCloudCoverPct}% sore · ${selectedDay.sunriseCloudCoverPct}% pagi`
                          : `${selectedDay.sunriseCloudCoverPct}% pagi · ${selectedDay.stargazingCloudCoverPct}% malam`}
                      </div>
                      <p className="param-sub">
                        {isBeach
                          ? 'Tutupan awan < 20% saat 16.00–18.00 atau pagi memberi bonus golden hour.'
                          : 'Slot 04.00–06.00 < 20% mendapat bonus besar untuk golden sunrise.'}
                      </p>
                      <div className="param-bar-track">
                        <div
                          className="param-bar-fill"
                          style={{
                            width: `${Math.min(100, ((selectedDay.breakdown.cloudScore + selectedDay.breakdown.sunriseBonus) / 30) * 100)}%`,
                            background: '#c75d22',
                          }}
                        />
                      </div>
                    </div>

                    <div className="param-item">
                      <div className="param-head">
                        <span className="param-label">
                          <Wind size={14} />
                          {isBeach ? 'Angin Pesisir (Gusts)' : 'Hembusan Angin (Gusts)'}
                        </span>
                        <span className="mono">{selectedDay.breakdown.windScore}/25</span>
                      </div>
                      <div className="param-val mono">
                        {Math.round(selectedDay.windGustsMaxKmh)} km/jam
                      </div>
                      <p className="param-sub">
                        {isBeach
                          ? 'Ambang nyaman tenda & flysheet pantai di bawah 25–30 km/jam.'
                          : 'Ambang aman punggungan & puncak berada di bawah 25–30 km/jam.'}
                      </p>
                      <div className="param-bar-track">
                        <div
                          className="param-bar-fill"
                          style={{
                            width: `${(selectedDay.breakdown.windScore / 25) * 100}%`,
                            background:
                              selectedDay.windGustsMaxKmh >= 32 ? '#b83630' : '#236582',
                          }}
                        />
                      </div>
                    </div>

                    <div className="param-item">
                      <div className="param-head">
                        <span className="param-label">
                          {isBeach ? <Waves size={14} /> : <Thermometer size={14} />}
                          {isBeach ? 'Gelombang & Indeks UV' : 'Suhu Minimum Malam'}
                        </span>
                        <span className="mono">{selectedDay.breakdown.tempScore}/15</span>
                      </div>
                      <div className="param-val mono">
                        {isBeach
                          ? typeof selectedDay.waveHeightMaxM === 'number'
                            ? `${selectedDay.waveHeightMaxM.toFixed(1)} m · UV ${selectedDay.uvIndexMax.toFixed(1)}`
                            : `UV ${selectedDay.uvIndexMax.toFixed(1)} · ${selectedDay.tempMinC.toFixed(1)}°C`
                          : `${selectedDay.tempMinC.toFixed(1)}°C (terasa ${selectedDay.apparentMinC.toFixed(1)}°C)`}
                      </div>
                      <p className="param-sub">
                        {isBeach
                          ? 'Gelombang > 2 m khas Laut Selatan — pasang tenda jauh di atas garis pasang.'
                          : 'Suhu di bawah 5°C membutuhkan sleeping bag extreme & thermal layer.'}
                      </p>
                      <div className="param-bar-track">
                        <div
                          className="param-bar-fill"
                          style={{
                            width: `${(selectedDay.breakdown.tempScore / 15) * 100}%`,
                            background: isBeach
                              ? typeof selectedDay.waveHeightMaxM === 'number' &&
                                selectedDay.waveHeightMaxM >= 2.5
                                ? '#b83630'
                                : '#1c5d75'
                              : selectedDay.tempMinC < 5
                                ? '#b36b10'
                                : '#1f523c',
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Positives & Warnings */}
                  <ul className="insights-list">
                    {selectedDay.breakdown.warnings.map((warning, idx) => (
                      <li key={`warn-${idx}`} className="insight-row warning">
                        <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: 2 }} />
                        <span>{warning}</span>
                      </li>
                    ))}
                    {selectedDay.breakdown.positives.map((pos, idx) => (
                      <li key={`pos-${idx}`} className="insight-row positive">
                        <CheckCircle2 size={15} style={{ flexShrink: 0, marginTop: 2 }} />
                        <span>{pos}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="safety-note-box">
                    <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: 2 }} />
                    <span>
                      <strong>Catatan Lapangan {forecast.mountain.name}:</strong>{' '}
                      {forecast.mountain.safetyNote}
                    </span>
                  </div>
                </section>

                <HourlyTimelineChart
                  key={`${forecast.mountain.id}-${selectedDay.date}`}
                  hourly={selectedDay.hourly}
                  dateDisplay={`${selectedDay.weekdayLong}, ${selectedDay.dateDisplay}`}
                  activityType={activity}
                />
              </div>

              <SmartGearChecklist day={selectedDay} mountain={forecast.mountain} />
            </div>
          </>
        ) : (
          <div className="panel-card">
            <p style={{ margin: 0 }}>Memuat ramalan cuaca...</p>
          </div>
        )}
      </main>

      <footer className="app-footer">
        <div className="footer-inner">
          <span>
            <strong>JejakCuaca</strong> — Perencana Pendakian Gunung &amp; Camp Pantai Indonesia.
          </span>
          <span>
            Sumber prakiraan cuaca &amp; gelombang: Open-Meteo · Selalu patuhi imbauan pengelola
            lokasi setempat.
          </span>
        </div>
      </footer>
    </div>
  );
}
