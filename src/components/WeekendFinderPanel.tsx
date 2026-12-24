'use client';

import { useState } from 'react';
import {
  ArrowUpRight,
  Calendar,
  CloudRain,
  Sparkles,
  Sun,
  Thermometer,
  Waves,
  Wind,
} from 'lucide-react';
import { getRegionsForActivity } from '@/data/destinations';
import type { ActivityType, ScoreRating, WeekendFinderResponse } from '@/types/trip';

interface WeekendFinderPanelProps {
  activity: ActivityType;
  initialData: WeekendFinderResponse | null;
  onSelectDestinationDate: (destinationId: string, date: string) => void;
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
  activity,
  initialData,
  onSelectDestinationDate,
}: WeekendFinderPanelProps) {
  const isBeach = activity === 'beach_camp';
  const regions = getRegionsForActivity(activity);
  const [region, setRegion] = useState<string>('Semua Wilayah');
  const [filteredData, setFilteredData] = useState<WeekendFinderResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const data = region === 'Semua Wilayah' ? initialData : (filteredData ?? initialData);

  const handleRegionChange = async (nextRegion: string) => {
    setRegion(nextRegion);
    if (nextRegion === 'Semua Wilayah') {
      setFilteredData(null);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/weekend-finder?activity=${encodeURIComponent(activity)}&region=${encodeURIComponent(nextRegion)}`,
      );
      if (!res.ok) throw new Error('Gagal memuat pemindaian akhir pekan.');
      const json = (await res.json()) as WeekendFinderResponse;
      setFilteredData(json);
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
          <h2 className="section-title" style={{ fontSize: '1.35rem' }}>
            Weekend Finder — {isBeach ? 'Camp Pantai' : 'Pendakian Gunung'}
          </h2>
          <p className="section-desc">
            {isBeach
              ? 'Memindai otomatis Jumat–Minggu & libur nasional di pantai camp favorit Indonesia (termasuk Pantai Menganti) lengkap dengan gelombang laut.'
              : 'Memindai otomatis hari Jumat–Minggu dan rangkaian libur nasional di 12 gunung populer Indonesia berdasarkan elevasi area camp.'}
          </p>
        </div>
        {loading && <div className="loading-bar">Memindai cuaca akhir pekan...</div>}
      </div>

      <div className="region-filter-row" style={{ marginBottom: '1.25rem' }}>
        {regions.map((reg) => (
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
                <h3 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <Calendar size={17} />
                  {win.label}
                </h3>
                {win.holidayNames.length > 0 && (
                  <div className="holiday-banner" style={{ marginTop: '0.4rem' }}>
                    <Sparkles size={13} />
                    {win.isLongWeekend ? 'Long Weekend: ' : 'Libur Nasional: '}
                    {win.holidayNames.join(' & ')}
                  </div>
                )}
              </div>
              <span className="meta-chip mono">
                {win.rankings.length} {isBeach ? 'pantai' : 'gunung'} dipindai
              </span>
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
                        {entry.mountain.campAreaName} · {entry.mountain.province}
                      </div>
                    </div>
                    <div className="rank-score-box">
                      <div className={`rank-score-big mono ${scoreColorClass(entry.window.avgScore)}`}>
                        {entry.window.avgScore}
                      </div>
                      <span
                        className={`rating-badge ${ratingBadgeClass(entry.window.rating)}`}
                        style={{ marginTop: '0.28rem', fontSize: '0.68rem', padding: '0.16rem 0.48rem' }}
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
                        {isBeach ? 'Sunset' : 'Awan 04–06'}
                      </span>
                      <span className="rank-metric-val mono">
                        {Math.round(
                          isBeach ? entry.window.avgSunsetCloudPct : entry.window.avgSunriseCloudPct,
                        )}
                        %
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
                        {isBeach && typeof entry.window.maxWaveHeightM === 'number' ? (
                          <>
                            <Waves size={11} style={{ verticalAlign: '-1px', marginRight: 2 }} />
                            Ombak
                          </>
                        ) : (
                          <>
                            <Thermometer size={11} style={{ verticalAlign: '-1px', marginRight: 2 }} />
                            Min Malam
                          </>
                        )}
                      </span>
                      <span className="rank-metric-val mono">
                        {isBeach && typeof entry.window.maxWaveHeightM === 'number'
                          ? `${entry.window.maxWaveHeightM.toFixed(1)} m`
                          : `${entry.window.minTempC.toFixed(1)}°C`}
                      </span>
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
                    <span style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
                      Hari terbaik:{' '}
                      <strong style={{ color: 'var(--ink-primary)' }}>
                        {entry.bestDay.weekdayShort}, {entry.bestDay.dateDisplay}
                      </strong>{' '}
                      (skor {entry.bestDay.holidayScore})
                    </span>
                    <button
                      type="button"
                      className="btn-primary"
                      onClick={() => onSelectDestinationDate(entry.mountain.id, entry.bestDay.date)}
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
