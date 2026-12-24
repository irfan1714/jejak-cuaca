'use client';

import { useState } from 'react';
import type { HourlyWeatherPoint } from '@/types/trip';

interface HourlyTimelineChartProps {
  hourly: HourlyWeatherPoint[];
  dateDisplay: string;
}

export function HourlyTimelineChart({ hourly, dateDisplay }: HourlyTimelineChartProps) {
  const defaultIdx = hourly.findIndex((p) => p.hour === 5);
  const [selectedIndex, setSelectedIndex] = useState<number>(defaultIdx >= 0 ? defaultIdx : 0);

  if (hourly.length === 0) {
    return null;
  }

  const safeIndex = Math.min(selectedIndex, hourly.length - 1);
  const active = hourly[safeIndex];

  const width = 680;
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

  return (
    <section className="panel-card" aria-label="Grafik Cuaca Per Jam">
      <div className="chart-header">
        <div>
          <h3 className="section-title">Prakiraan Per Jam — {dateDisplay}</h3>
          <p className="section-desc">
            Klik atau arahkan kursor pada jam untuk mengecek suhu, awan sunrise (04.00–06.00), dan angin.
          </p>
        </div>
        <div className="chart-legend">
          <span>
            <i className="legend-dot" style={{ background: '#c96227' }} />
            Suhu (°C)
          </span>
          <span>
            <i className="legend-dot" style={{ background: '#25637d' }} />
            Peluang Hujan (%)
          </span>
          <span>
            <i className="legend-dot" style={{ background: 'rgba(201, 98, 39, 0.25)' }} />
            Slot Sunrise
          </span>
        </div>
      </div>

      <div className="hourly-svg-wrap">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          width="100%"
          style={{ minWidth: 520, display: 'block' }}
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
                fill="rgba(201, 98, 39, 0.12)"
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

          {/* Horizontal reference ticks */}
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
                  stroke="rgba(22, 33, 27, 0.08)"
                  strokeDasharray="3 3"
                />
                <text
                  x={padLeft - 8}
                  y={y + 3}
                  textAnchor="end"
                  fontSize="10"
                  fill="#6c7a71"
                  className="mono"
                >
                  {labelTemp}°
                </text>
              </g>
            );
          })}

          {/* Rain probability bars */}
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
                fill={idx === safeIndex ? 'rgba(37, 99, 125, 0.48)' : 'rgba(37, 99, 125, 0.2)'}
              />
            );
          })}

          {/* Temperature curve */}
          <path d={linePath} fill="none" stroke="#c96227" strokeWidth="2.4" strokeLinecap="round" />

          {/* Interactive hit points & X-axis labels */}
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
                <rect
                  x={x - 13}
                  y={padTop}
                  width={26}
                  height={plotH + 22}
                  fill="transparent"
                />
                {isSelected && (
                  <line
                    x1={x}
                    y1={padTop}
                    x2={x}
                    y2={padTop + plotH}
                    stroke="rgba(22, 48, 36, 0.35)"
                    strokeWidth="1.2"
                  />
                )}
                <circle
                  cx={x}
                  cy={y}
                  r={isSelected ? 5 : 2.8}
                  fill={isSelected ? '#163024' : '#c96227'}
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
                    fill={isSelected ? '#16211b' : '#6c7a71'}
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

      {/* Selected Hour Details */}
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
