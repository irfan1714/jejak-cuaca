'use client';

import { useState } from 'react';
import type { ActivityType, HourlyWeatherPoint } from '@/types/trip';

interface HourlyTimelineChartProps {
  hourly: HourlyWeatherPoint[];
  dateDisplay: string;
  activityType: ActivityType;
}

export function HourlyTimelineChart({
  hourly,
  dateDisplay,
  activityType,
}: HourlyTimelineChartProps) {
  const isBeach = activityType === 'beach_camp';
  const defaultHour = isBeach ? 17 : 5;
  const defaultIdx = hourly.findIndex((p) => p.hour === defaultHour);
  const [selectedIndex, setSelectedIndex] = useState<number>(defaultIdx >= 0 ? defaultIdx : 0);

  if (hourly.length === 0) {
    return null;
  }

  const safeIndex = Math.min(selectedIndex, hourly.length - 1);
  const active = hourly[safeIndex];

  const width = 660;
  const height = 185;
  const padLeft = 36;
  const padRight = 18;
  const padTop = 22;
  const padBottom = 30;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const temps = hourly.map((h) => h.temperatureC);
  const minTemp = Math.floor(Math.min(...temps) - 2);
  const maxTemp = Math.ceil(Math.max(...temps) + 2);
  const tempSpan = Math.max(1, maxTemp - minTemp);

  const xFor = (idx: number) =>
    padLeft + (hourly.length > 1 ? (idx / (hourly.length - 1)) * plotW : 0);
  const yForTemp = (temp: number) => padTop + plotH - ((temp - minTemp) / tempSpan) * plotH;

  const linePath = hourly
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${xFor(idx).toFixed(1)} ${yForTemp(pt.temperatureC).toFixed(1)}`)
    .join(' ');

  const sunriseStartIdx = hourly.findIndex((p) => p.hour === 4);
  const sunriseEndIdx = hourly.findIndex((p) => p.hour === 6);
  const sunsetStartIdx = hourly.findIndex((p) => p.hour === 16);
  const sunsetEndIdx = hourly.findIndex((p) => p.hour === 18);

  return (
    <section className="panel-card" aria-label="Grafik Cuaca Per Jam">
      <div className="chart-header">
        <div>
          <h3 className="section-title">Prakiraan Per Jam — {dateDisplay}</h3>
          <p className="section-desc">
            {isBeach
              ? 'Geser atau klik titik jam untuk mengecek suhu, hujan, awan sunset (16.00–18.00), dan angin pantai.'
              : 'Geser atau klik titik jam untuk mengecek suhu, hujan, awan sunrise (04.00–06.00), dan angin.'}
          </p>
        </div>
        <div className="chart-legend">
          <span>
            <i className="legend-dot" style={{ background: '#c75d22' }} />
            Suhu (°C)
          </span>
          <span>
            <i className="legend-dot" style={{ background: '#236582' }} />
            Peluang Hujan (%)
          </span>
          <span>
            <i className="legend-dot" style={{ background: 'rgba(199, 93, 34, 0.25)' }} />
            {isBeach ? 'Sunrise / Sunset' : 'Slot Sunrise'}
          </span>
        </div>
      </div>

      <div className="hourly-svg-wrap">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          width="100%"
          style={{ minWidth: 500, display: 'block' }}
          role="img"
          aria-label={`Grafik suhu dan peluang hujan per jam pada ${dateDisplay}`}
        >
          {/* Sunrise Window Highlight (04:00 - 06:00) */}
          {sunriseStartIdx >= 0 && sunriseEndIdx >= sunriseStartIdx && (
            <g>
              <rect
                x={xFor(sunriseStartIdx) - 8}
                y={padTop}
                width={xFor(sunriseEndIdx) - xFor(sunriseStartIdx) + 16}
                height={plotH}
                fill="rgba(199, 93, 34, 0.12)"
                rx="6"
              />
              <text
                x={(xFor(sunriseStartIdx) + xFor(sunriseEndIdx)) / 2}
                y={padTop + 13}
                textAnchor="middle"
                fontSize="10"
                fontWeight="700"
                fill="#b4531c"
              >
                SUNRISE
              </text>
            </g>
          )}

          {/* Sunset Window Highlight for Beach Camp (16:00 - 18:00) */}
          {isBeach && sunsetStartIdx >= 0 && sunsetEndIdx >= sunsetStartIdx && (
            <g>
              <rect
                x={xFor(sunsetStartIdx) - 8}
                y={padTop}
                width={xFor(sunsetEndIdx) - xFor(sunsetStartIdx) + 16}
                height={plotH}
                fill="rgba(199, 93, 34, 0.14)"
                rx="6"
              />
              <text
                x={(xFor(sunsetStartIdx) + xFor(sunsetEndIdx)) / 2}
                y={padTop + 13}
                textAnchor="middle"
                fontSize="10"
                fontWeight="700"
                fill="#b4531c"
              >
                SUNSET
              </text>
            </g>
          )}

          {[0, 0.5, 1].map((ratio) => {
            const y = padTop + ratio * plotH;
            const labelTemp = Math.round(maxTemp - ratio * tempSpan);
            return (
              <g key={ratio}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="rgba(20, 28, 23, 0.08)"
                  strokeDasharray="3 3"
                />
                <text
                  x={padLeft - 8}
                  y={y + 3}
                  textAnchor="end"
                  fontSize="10"
                  fill="#69776e"
                  className="mono"
                >
                  {labelTemp}°
                </text>
              </g>
            );
          })}

          {hourly.map((pt, idx) => {
            const barH = (Math.min(100, pt.precipProbPct) / 100) * (plotH * 0.72);
            const x = xFor(idx);
            return (
              <rect
                key={`rain-${pt.time}`}
                x={x - 6}
                y={padTop + plotH - barH}
                width={12}
                height={Math.max(0, barH)}
                rx="3"
                fill={idx === safeIndex ? 'rgba(35, 101, 130, 0.48)' : 'rgba(35, 101, 130, 0.2)'}
              />
            );
          })}

          <path d={linePath} fill="none" stroke="#c75d22" strokeWidth="2.4" strokeLinecap="round" />

          {hourly.map((pt, idx) => {
            const x = xFor(idx);
            const y = yForTemp(pt.temperatureC);
            const isSelected = idx === safeIndex;
            const tooCloseToSelected = !isSelected && Math.abs(idx - safeIndex) <= 1;
            const showLabel = isSelected || (pt.hour % 3 === 0 && !tooCloseToSelected);
            return (
              <g
                key={pt.time}
                style={{ cursor: 'pointer' }}
                onMouseEnter={() => setSelectedIndex(idx)}
                onClick={() => setSelectedIndex(idx)}
              >
                <rect x={x - 13} y={padTop} width={26} height={plotH + 22} fill="transparent" />
                {isSelected && (
                  <line
                    x1={x}
                    y1={padTop}
                    x2={x}
                    y2={padTop + plotH}
                    stroke="rgba(21, 51, 38, 0.35)"
                    strokeWidth="1.2"
                  />
                )}
                <circle
                  cx={x}
                  cy={y}
                  r={isSelected ? 5 : 2.8}
                  fill={isSelected ? '#153326' : '#c75d22'}
                  stroke="#ffffff"
                  strokeWidth={isSelected ? 2 : 1.2}
                />
                {showLabel && (
                  <text
                    x={x}
                    y={height - 8}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight={isSelected ? '700' : '500'}
                    fill={isSelected ? '#141c17' : '#69776e'}
                    className="mono"
                  >
                    {String(pt.hour).padStart(2, '0')}:00
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      <div className="hourly-inspector">
        <div className="inspector-cell">
          <span className="inspector-label">Jam Lokal</span>
          <span className="inspector-value mono">{String(active.hour).padStart(2, '0')}:00</span>
        </div>
        <div className="inspector-cell">
          <span className="inspector-label">Suhu / Terasa</span>
          <span className="inspector-value mono">
            {active.temperatureC.toFixed(1)}° / {active.apparentTempC.toFixed(1)}°C
          </span>
        </div>
        <div className="inspector-cell">
          <span className="inspector-label">Peluang Hujan</span>
          <span className="inspector-value mono">
            {Math.round(active.precipProbPct)}% ({active.precipMm.toFixed(1)} mm)
          </span>
        </div>
        <div className="inspector-cell">
          <span className="inspector-label">Tutupan Awan</span>
          <span className="inspector-value mono">{Math.round(active.cloudCoverPct)}%</span>
        </div>
        <div className="inspector-cell">
          <span className="inspector-label">Hembusan Angin</span>
          <span className="inspector-value mono">{Math.round(active.windGustsKmh)} km/j</span>
        </div>
      </div>
    </section>
  );
}
