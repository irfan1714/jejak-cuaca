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
  Wind,
} from 'lucide-react';
import { MOUNTAINS } from '@/data/mountains';
import { HourlyTimelineChart } from '@/components/HourlyTimelineChart';
import { SmartGearChecklist } from '@/components/SmartGearChecklist';
import { WeekendFinderPanel } from '@/components/WeekendFinderPanel';
import type {
  ElevationTarget,
  MountainForecastResponse,
  ScoreRating,
  WeekendFinderResponse,
} from '@/types/trip';

interface MountainPlannerAppProps {
  initialForecast: MountainForecastResponse | null;
  initialWeekendFinder: WeekendFinderResponse | null;
}

function scoreColorClass(score: number): string {
  if (score >= 72) return 'score-good';
  if (score >= 45) return 'score-warn';
  return 'score-bad';
}

function scoreStrokeHex(score: number): string {
  if (score >= 72) return '#1a7a52';
  if (score >= 45) return '#b46d12';
  return '#b53832';
}

function ratingBadgeClass(rating: ScoreRating): string {
  if (rating === 'Sangat Disarankan') return 'good';
  if (rating === 'Waspada') return 'warn';
  return 'bad';
}

export function MountainPlannerApp({
  initialForecast,
  initialWeekendFinder,
}: MountainPlannerAppProps) {
  const [activeTab, setActiveTab] = useState<'planner' | 'weekend'>('planner');
  const [forecast, setForecast] = useState<MountainForecastResponse | null>(initialForecast);
  const [selectedMountainId, setSelectedMountainId] = useState<string>(
    initialForecast?.mountain.id ?? MOUNTAINS[0].id,
  );
  const [elevationTarget, setElevationTarget] = useState<ElevationTarget>(
    initialForecast?.target ?? 'camp',
  );
  const [selectedDate, setSelectedDate] = useState<string>(() => {
    if (!initialForecast || initialForecast.days.length === 0) return '';
    // Default to best weekend date if available, otherwise today
    if (initialForecast.weekends.length > 0) {
      const bestWeekend = initialForecast.weekends.reduce((best, win) =>
        win.bestScore > best.bestScore ? win : best,
      );
      return bestWeekend.bestDate;
    }
    return initialForecast.days[0].date;
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadForecast = async (
    mountainId: string,
    target: ElevationTarget,
    preferredDate?: string,
  ) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/forecast?mountainId=${encodeURIComponent(mountainId)}&target=${encodeURIComponent(target)}`,
      );
      if (!res.ok) {
        throw new Error('Gagal memuat ramalan cuaca elevasi dari Open-Meteo.');
      }
      const next = (await res.json()) as MountainForecastResponse;
      setForecast(next);
      setSelectedMountainId(mountainId);
      setElevationTarget(target);

      if (preferredDate && next.days.some((d) => d.date === preferredDate)) {
        setSelectedDate(preferredDate);
      } else if (next.days.some((d) => d.date === selectedDate)) {
        // preserve current selected date when switching elevation target
      } else if (next.weekends.length > 0) {
        const bestWeekend = next.weekends.reduce((best, win) =>
          win.bestScore > best.bestScore ? win : best,
        );
        setSelectedDate(bestWeekend.bestDate);
      } else if (next.days.length > 0) {
        setSelectedDate(next.days[0].date);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan memuat cuaca.');
    } finally {
      setLoading(false);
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

  const handleOpenFromWeekendFinder = (mountainId: string, date: string) => {
    setActiveTab('planner');
    void loadForecast(mountainId, 'camp', date);
  };

  const ringRadius = 40;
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
            <div className="brand-mark" aria-hidden="true">
              <Mountain size={20} />
            </div>
            <div>
              <div className="brand-name">JejakCuaca</div>
              <span className="brand-sub">Perencana Liburan Alam Berbasis Cuaca</span>
            </div>
          </div>

          <div className="nav-controls">
            <div className="activity-bar" aria-label="Modul Aktivitas Liburan">
              <button type="button" className="activity-pill active">
                <Mountain size={14} />
                Pendakian Gunung
              </button>
              <button
                type="button"
                className="activity-pill"
                disabled
                title="Modul Camp Pantai akan hadir di Fase 3"
              >
                <Umbrella size={14} />
                Camp Pantai
                <span className="soon-tag">Segera</span>
              </button>
            </div>

            <nav className="view-tabs" aria-label="Navigasi Utama">
              <button
                id="tab-planner"
                type="button"
                className={`view-tab ${activeTab === 'planner' ? 'active' : ''}`}
                onClick={() => {
                  setError(null);
                  setActiveTab('planner');
                }}
              >
                <Compass size={15} />
                Perencana Gunung
              </button>
              <button
                id="tab-weekend-finder"
                type="button"
                className={`view-tab ${activeTab === 'weekend' ? 'active' : ''}`}
                onClick={() => {
                  setError(null);
                  setActiveTab('weekend');
                }}
              >
                <Calendar size={15} />
                Weekend Finder
              </button>
            </nav>
          </div>
        </div>
      </header>

      <main className="main-container">
        {/* Atmospheric Editorial Hero */}
        <section className="hero-banner" aria-label="Pilih Gunung dan Ringkasan Akhir Pekan">
          <Image
            src="/images/hero-sunrise.jpg"
            alt="Pemandangan punggungan gunung Indonesia saat matahari terbit di atas lautan awan"
            fill
            priority
            sizes="(max-width: 1220px) 100vw, 1220px"
            className="hero-bg-img"
          />
          <div className="hero-scrim" aria-hidden="true" />

          <div className="hero-content">
            <div>
              <h1 className="hero-title">
                Pilih tanggal pendakian terbaik sebelum melangkah ke jalur.
              </h1>
              <p className="hero-subtitle">
                Ramalan cuaca presisi pada koordinat & elevasi puncak maupun area camp, lengkap
                dengan Holiday Score, pantauan awan sunrise 04.00–06.00, kalender libur nasional,
                dan rekomendasi perlengkapan otomatis.
              </p>

              <div className="hero-picker-row">
                <div className="hero-select-wrap">
                  <select
                    id="mountain-selector"
                    aria-label="Pilih Gunung Tujuan"
                    className="hero-select"
                    value={selectedMountainId}
                    onChange={(e) => {
                      setActiveTab('planner');
                      void loadForecast(e.target.value, elevationTarget);
                    }}
                  >
                    {MOUNTAINS.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} — {m.summitElevationM} mdpl ({m.region})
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
                    : `Rata-rata awan sunrise ${bestWeekend.avgSunriseCloudPct}%, suhu min ${bestWeekend.minTempC.toFixed(1)}°C.`}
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
                    style={{ padding: '0.28rem 0.65rem', fontSize: '0.76rem' }}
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
            initialData={initialWeekendFinder}
            onSelectMountainDate={handleOpenFromWeekendFinder}
          />
        ) : forecast && selectedDay ? (
          <>
            {/* Mountain Coordinates & Camp vs Summit Elevation Switcher */}
            <section className="mountain-strip" aria-label="Informasi Titik Elevasi Gunung">
              <div className="mountain-meta-left">
                <div className="mountain-meta-title-row">
                  <h2 className="mountain-name">{forecast.mountain.name}</h2>
                  <span className="meta-chip">{forecast.mountain.difficulty}</span>
                  <span className="meta-chip">{forecast.mountain.typicalDuration}</span>
                  {loading && <span className="loading-bar">Memperbarui data elevasi...</span>}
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
                    Elevasi: {forecast.resolvedElevationM} mdpl
                  </span>
                  <span>Jalur: {forecast.mountain.popularTrails.join(', ')}</span>
                </div>
              </div>

              <div className="elevation-toggle" role="group" aria-label="Titik Prakiraan Cuaca">
                <button
                  id="target-camp-btn"
                  type="button"
                  className={`elevation-btn ${elevationTarget === 'camp' ? 'active' : ''}`}
                  onClick={() => void loadForecast(selectedMountainId, 'camp', selectedDate)}
                >
                  <Tent size={14} />
                  Area Camp ({forecast.mountain.campElevationM} m)
                </button>
                <button
                  id="target-summit-btn"
                  type="button"
                  className={`elevation-btn ${elevationTarget === 'summit' ? 'active' : ''}`}
                  onClick={() => void loadForecast(selectedMountainId, 'summit', selectedDate)}
                >
                  <Mountain size={14} />
                  Puncak ({forecast.mountain.summitElevationM} m)
                </button>
              </div>
            </section>

            {/* 14-Day Holiday Score Strip + Quick Weekend Jump */}
            <section className="forecast-strip-section" aria-label="Prakiraan 14 Hari ke Depan">
              <div className="section-header">
                <div>
                  <h3 className="section-title">Prakiraan 14 Hari & Holiday Score</h3>
                  <p className="section-desc">
                    Pilih tanggal untuk melihat analisis parameter cuaca, grafik per jam, dan daftar perlengkapan otomatis.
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
                        <Calendar size={13} />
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
                        <span style={{ fontSize: '0.7rem', color: 'var(--ink-muted)' }}>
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
                        <span title="Tutupan awan sunrise 04.00–06.00">
                          <Sun size={11} style={{ verticalAlign: '-1px', marginRight: 2 }} />
                          {Math.round(day.sunriseCloudCoverPct)}%
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Selected Day Deep Dive + Smart Gear Checklist */}
            <div className="deep-dive-grid">
              <div className="stack-col">
                {/* Holiday Score Verdict & 4 Parameter Breakdown */}
                <section className="panel-card" aria-label="Analisis Holiday Score">
                  <div className="verdict-header">
                    <div className="score-ring-wrap">
                      <svg width="96" height="96" className="score-ring-svg" aria-hidden="true">
                        <circle
                          cx="48"
                          cy="48"
                          r={ringRadius}
                          fill="none"
                          stroke="rgba(22, 33, 27, 0.08)"
                          strokeWidth="8"
                        />
                        <circle
                          cx="48"
                          cy="48"
                          r={ringRadius}
                          fill="none"
                          stroke={scoreStrokeHex(selectedDay.holidayScore)}
                          strokeWidth="8"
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
                        {selectedDay.tempMaxC.toFixed(1)}°C (terasa min{' '}
                        {selectedDay.apparentMinC.toFixed(1)}°C)
                      </p>

                      {(selectedDay.holiday || selectedDay.isLongWeekend) && (
                        <div className="holiday-banner">
                          <Sparkles size={14} />
                          {selectedDay.holiday
                            ? `${selectedDay.holiday.name}`
                            : selectedDay.longWeekendLabel}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* 4 Core Scoring Parameters */}
                  <div className="params-grid">
                    <div className="param-item">
                      <div className="param-head">
                        <span className="param-label">
                          <CloudRain size={14} />
                          Curah & Peluang Hujan
                        </span>
                        <span className="mono">{selectedDay.breakdown.rainScore}/40</span>
                      </div>
                      <div className="param-val mono">
                        {Math.round(selectedDay.precipProbMaxPct)}% ·{' '}
                        {selectedDay.precipSumMm.toFixed(1)} mm
                      </div>
                      <p className="param-sub">
                        Bobot tertinggi — ambang waspada &gt; 50% (risiko jalur licin &amp; hipotermia).
                      </p>
                      <div className="param-bar-track">
                        <div
                          className="param-bar-fill"
                          style={{
                            width: `${(selectedDay.breakdown.rainScore / 40) * 100}%`,
                            background:
                              selectedDay.precipProbMaxPct > 50 ? '#b53832' : '#1a7a52',
                          }}
                        />
                      </div>
                    </div>

                    <div className="param-item">
                      <div className="param-head">
                        <span className="param-label">
                          <Sun size={14} />
                          Awan Sunrise &amp; Stargazing
                        </span>
                        <span className="mono">
                          {selectedDay.breakdown.cloudScore +
                            selectedDay.breakdown.sunriseBonus +
                            selectedDay.breakdown.stargazingBonus}
                          /35
                        </span>
                      </div>
                      <div className="param-val mono">
                        {selectedDay.sunriseCloudCoverPct}% pagi ·{' '}
                        {selectedDay.stargazingCloudCoverPct}% malam
                      </div>
                      <p className="param-sub">
                        Slot 04.00–06.00 &lt; 20% mendapat bonus besar untuk golden sunrise.
                      </p>
                      <div className="param-bar-track">
                        <div
                          className="param-bar-fill"
                          style={{
                            width: `${Math.min(100, ((selectedDay.breakdown.cloudScore + selectedDay.breakdown.sunriseBonus) / 30) * 100)}%`,
                            background: '#c96227',
                          }}
                        />
                      </div>
                    </div>

                    <div className="param-item">
                      <div className="param-head">
                        <span className="param-label">
                          <Wind size={14} />
                          Hembusan Angin (Wind Gusts)
                        </span>
                        <span className="mono">{selectedDay.breakdown.windScore}/25</span>
                      </div>
                      <div className="param-val mono">
                        {Math.round(selectedDay.windGustsMaxKmh)} km/jam
                      </div>
                      <p className="param-sub">
                        Ambang aman punggungan &amp; puncak berada di bawah 25–30 km/jam.
                      </p>
                      <div className="param-bar-track">
                        <div
                          className="param-bar-fill"
                          style={{
                            width: `${(selectedDay.breakdown.windScore / 25) * 100}%`,
                            background:
                              selectedDay.windGustsMaxKmh >= 32 ? '#b53832' : '#25637d',
                          }}
                        />
                      </div>
                    </div>

                    <div className="param-item">
                      <div className="param-head">
                        <span className="param-label">
                          <Thermometer size={14} />
                          Suhu Minimum Malam
                        </span>
                        <span className="mono">{selectedDay.breakdown.tempScore}/15</span>
                      </div>
                      <div className="param-val mono">
                        {selectedDay.tempMinC.toFixed(1)}°C (terasa{' '}
                        {selectedDay.apparentMinC.toFixed(1)}°C)
                      </div>
                      <p className="param-sub">
                        Suhu di bawah 5°C membutuhkan sleeping bag extreme &amp; thermal layer.
                      </p>
                      <div className="param-bar-track">
                        <div
                          className="param-bar-fill"
                          style={{
                            width: `${(selectedDay.breakdown.tempScore / 15) * 100}%`,
                            background: selectedDay.tempMinC < 5 ? '#b46d12' : '#214e3a',
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Positives & Warnings */}
                  <ul className="insights-list">
                    {selectedDay.breakdown.warnings.map((warning, idx) => (
                      <li key={`warn-${idx}`} className="insight-row warning">
                        <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                        <span>{warning}</span>
                      </li>
                    ))}
                    {selectedDay.breakdown.positives.map((pos, idx) => (
                      <li key={`pos-${idx}`} className="insight-row positive">
                        <CheckCircle2 size={16} style={{ flexShrink: 0, marginTop: 2 }} />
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

                {/* Hourly Weather Chart */}
                <HourlyTimelineChart
                  hourly={selectedDay.hourly}
                  dateDisplay={`${selectedDay.weekdayLong}, ${selectedDay.dateDisplay}`}
                />
              </div>

              {/* Right Column: Smart Gear Checklist */}
              <SmartGearChecklist day={selectedDay} mountain={forecast.mountain} />
            </div>
          </>
        ) : (
          <div className="panel-card">
            <p style={{ margin: 0 }}>Memuat ramalan cuaca gunung...</p>
          </div>
        )}
      </main>

      <footer className="app-footer">
        <div className="footer-inner">
          <span>
            <strong>JejakCuaca MVP v1</strong> — Fokus Pendakian Gunung Indonesia (siap ekspansi ke
            Camp Pantai &amp; aktivitas alam lainnya).
          </span>
          <span>
            Sumber cuaca elevasi: Open-Meteo API · Selalu verifikasi status jalur resmi pengelola
            taman nasional sebelum berangkat.
          </span>
        </div>
      </footer>
    </div>
  );
}
