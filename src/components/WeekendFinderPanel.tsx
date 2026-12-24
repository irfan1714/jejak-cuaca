'use client';

import { useState } from 'react';
import { ArrowUpRight, Calendar, CloudRain, Sparkles, Sun, Thermometer, Wind } from 'lucide-react';
import { MOUNTAIN_REGIONS } from '@/data/mountains';
import type { ScoreRating, WeekendFinderResponse } from '@/types/trip';

interface WeekendFinderPanelProps {
  initialData: WeekendFinderResponse | null;
  onSelectMountainDate: (mountainId: string, date: string) => void;
}

function ratingBadgeClass(rating: ScoreRating): string {
  if (rating === 'Sangat Disarankan') return 'good';
  if (rating === 'Waspada') return 'warn';
  return 'bad';
}

function scoreColorClass(score: number): string {
  if (score >= 72) return 'score-good';
  if (score >= 45) return 'score-warn';
  return 'score-bad';
}

export function WeekendFinderPanel({
  initialData,
  onSelectMountainDate,
}: WeekendFinderPanelProps) {
  const [region, setRegion] = useState<string>('Semua Wilayah');
  const [data, setData] = useState<WeekendFinderResponse | null>(initialData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRegionChange = async (nextRegion: string) => {
    setRegion(nextRegion);
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/weekend-finder?region=${encodeURIComponent(nextRegion)}`);
      if (!res.ok) throw new Error('Gagal memuat pemindaian akhir pekan.');
      const json = (await res.json()) as WeekendFinderResponse;
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan saat memindai cuaca.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section aria-label="Weekend Finder">
      <div className="finder-toolbar">
        <div>
          <h2 className="section-title" style={{ fontSize: '1.5rem' }}>
            Weekend Finder — 2 Minggu ke Depan
          </h2>
          <p className="section-desc">
            Memindai otomatis hari Jumat–Minggu dan rangkaian libur nasional di 12 gunung populer Indonesia berdasarkan elevasi area camp.
          </p>
        </div>
        {loading && <div className="loading-bar">Memindai cuaca lintas gunung...</div>}
      </div>

      <div className="region-filter-row" style={{ marginBottom: '1.35rem' }}>
        {MOUNTAIN_REGIONS.map((reg) => (
          <button
            key={reg}
            type="button"
            className={`region-pill ${region === reg ? 'active' : ''}`}
            onClick={() => handleRegionChange(reg)}
          >
            {reg}
          </button>
        ))}
      </div>

      {error && <div className="error-box">{error}</div>}

      {!data || data.windows.length === 0 ? (
        <div className="panel-card">
          <p style={{ margin: 0, color: 'var(--ink-secondary)' }}>
            Data pemindaian akhir pekan belum tersedia. Coba muat ulang halaman.
          </p>
        </div>
      ) : (
        data.windows.map((win) => (
          <div key={win.windowId} className="weekend-window-block">
            <div className="weekend-window-header">
              <div>
                <h3 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Calendar size={18} />
                  {win.label}
                </h3>
                {win.holidayNames.length > 0 && (
                  <div className="holiday-banner" style={{ marginTop: '0.4rem' }}>
                    <Sparkles size={14} />
                    {win.isLongWeekend ? 'Long Weekend: ' : 'Libur Nasional: '}
                    {win.holidayNames.join(' & ')}
                  </div>
                )}
              </div>
              <span className="meta-chip mono">{win.rankings.length} gunung dipindai</span>
            </div>

            <div className="ranking-grid">
              {win.rankings.map((entry, idx) => (
                <article key={`${win.windowId}-${entry.mountain.id}`} className="rank-card">
                  <div className="rank-card-head">
                    <div>
                      <div className="rank-position">
                        Peringkat #{idx + 1} · {entry.mountain.campElevationM} mdpl
                      </div>
                      <h4 className="rank-mountain-name">{entry.mountain.name}</h4>
                      <div className="rank-region">
                        {entry.mountain.campAreaName} · {entry.mountain.region}
                      </div>
                    </div>
                    <div className="rank-score-box">
                      <div className={`rank-score-big mono ${scoreColorClass(entry.window.avgScore)}`}>
                        {entry.window.avgScore}
                      </div>
                      <span
                        className={`rating-badge ${ratingBadgeClass(entry.window.rating)}`}
                        style={{ marginTop: '0.3rem', fontSize: '0.7rem', padding: '0.18rem 0.52rem' }}
                      >
                        {entry.window.rating}
                      </span>
                    </div>
                  </div>

                  <div className="rank-metrics-row">
                    <div className="rank-metric">
                      <span className="rank-metric-label">
                        <CloudRain size={11} style={{ verticalAlign: '-1px', marginRight: 2 }} />
                        Hujan
                      </span>
                      <span className="rank-metric-val mono">
                        {Math.round(entry.window.maxRainProbPct)}%
                      </span>
                    </div>
                    <div className="rank-metric">
                      <span className="rank-metric-label">
                        <Sun size={11} style={{ verticalAlign: '-1px', marginRight: 2 }} />
                        Awan 04–06
                      </span>
                      <span className="rank-metric-val mono">
                        {Math.round(entry.window.avgSunriseCloudPct)}%
                      </span>
                    </div>
                    <div className="rank-metric">
                      <span className="rank-metric-label">
                        <Wind size={11} style={{ verticalAlign: '-1px', marginRight: 2 }} />
                        Angin
                      </span>
                      <span className="rank-metric-val mono">
                        {Math.round(entry.window.maxWindGustsKmh)} km/j
                      </span>
                    </div>
                    <div className="rank-metric">
                      <span className="rank-metric-label">
                        <Thermometer size={11} style={{ verticalAlign: '-1px', marginRight: 2 }} />
                        Min Malam
                      </span>
                      <span className="rank-metric-val mono">{entry.window.minTempC.toFixed(1)}°C</span>
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.5rem',
                    }}
                  >
                    <span style={{ fontSize: '0.77rem', color: 'var(--ink-muted)' }}>
                      Hari terbaik:{' '}
                      <strong style={{ color: 'var(--ink-primary)' }}>
                        {entry.bestDay.weekdayShort}, {entry.bestDay.dateDisplay}
                      </strong>{' '}
                      (skor {entry.bestDay.holidayScore})
                    </span>
                    <button
                      type="button"
                      className="btn-primary"
                      onClick={() => onSelectMountainDate(entry.mountain.id, entry.bestDay.date)}
                    >
                      Buka Persiapan
                      <ArrowUpRight size={14} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        ))
      )}
    </section>
  );
}
