'use client';

import { useMemo, useState, useSyncExternalStore } from 'react';
import { Backpack, Plus, RotateCcw, Tent, Footprints } from 'lucide-react';
import { generateGearChecklist } from '@/lib/gearEngine';
import type {
  DayForecast,
  GearCategory,
  GearRecommendationItem,
  MountainDestination,
  TripStyle,
} from '@/types/trip';

interface SmartGearChecklistProps {
  day: DayForecast;
  mountain: MountainDestination;
}

interface StoredChecklistState {
  checkedIds: string[];
  customItems: GearRecommendationItem[];
}

const EMPTY_RAW_STATE = '{"checkedIds":[],"customItems":[]}';
const CHECKLIST_EVENT = 'jejakcuaca:checklist-updated';

function subscribeChecklist(callback: () => void) {
  if (typeof window === 'undefined') return () => {};
  const handler = () => callback();
  window.addEventListener('storage', handler);
  window.addEventListener(CHECKLIST_EVENT, handler);
  return () => {
    window.removeEventListener('storage', handler);
    window.removeEventListener(CHECKLIST_EVENT, handler);
  };
}

function readChecklistSnapshot(storageKey: string): string {
  if (typeof window === 'undefined') return EMPTY_RAW_STATE;
  try {
    return window.localStorage.getItem(storageKey) ?? EMPTY_RAW_STATE;
  } catch {
    return EMPTY_RAW_STATE;
  }
}

function parseChecklistSnapshot(raw: string): StoredChecklistState {
  try {
    const parsed = JSON.parse(raw) as Partial<StoredChecklistState>;
    return {
      checkedIds: Array.isArray(parsed.checkedIds) ? parsed.checkedIds : [],
      customItems: Array.isArray(parsed.customItems) ? parsed.customItems : [],
    };
  } catch {
    return { checkedIds: [], customItems: [] };
  }
}

const CATEGORY_ORDER: GearCategory[] = [
  'Tidur & Camp',
  'Pakaian & Layering',
  'Cuaca & Proteksi',
  'Navigasi & Keselamatan',
  'Logistik & Air',
];

function priorityClass(priority: GearRecommendationItem['priority']): string {
  if (priority === 'Kritis') return 'kritis';
  if (priority === 'Disarankan') return 'disarankan';
  return 'opsional';
}

export function SmartGearChecklist({ day, mountain }: SmartGearChecklistProps) {
  const [tripStyle, setTripStyle] = useState<TripStyle>('camp');
  const [newItemName, setNewItemName] = useState('');

  const storageKey = `jejakcuaca:checklist:${mountain.id}:${day.date}:${tripStyle}`;

  const rawSnapshot = useSyncExternalStore(
    subscribeChecklist,
    () => readChecklistSnapshot(storageKey),
    () => EMPTY_RAW_STATE,
  );

  const { checkedIds, customItems } = useMemo(
    () => parseChecklistSnapshot(rawSnapshot),
    [rawSnapshot],
  );

  const persist = (nextChecked: string[], nextCustom: GearRecommendationItem[]) => {
    try {
      const payload: StoredChecklistState = {
        checkedIds: nextChecked,
        customItems: nextCustom,
      };
      window.localStorage.setItem(storageKey, JSON.stringify(payload));
      window.dispatchEvent(new Event(CHECKLIST_EVENT));
    } catch {
      // ignore quota errors
    }
  };

  const baseItems = useMemo(
    () => generateGearChecklist(day, mountain, tripStyle),
    [day, mountain, tripStyle],
  );

  const allItems = useMemo(() => [...baseItems, ...customItems], [baseItems, customItems]);

  const checkedSet = useMemo(() => new Set(checkedIds), [checkedIds]);
  const completedCount = allItems.filter((item) => checkedSet.has(item.id)).length;
  const progressPct = allItems.length > 0 ? Math.round((completedCount / allItems.length) * 100) : 0;
  const totalWeightKg = (
    allItems.reduce((sum, item) => sum + item.weightGrams, 0) / 1000
  ).toFixed(1);

  const toggleItem = (id: string) => {
    const next = checkedSet.has(id)
      ? checkedIds.filter((item) => item !== id)
      : [...checkedIds, id];
    persist(next, customItems);
  };

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newItemName.trim();
    if (!trimmed) return;

    const custom: GearRecommendationItem = {
      id: `custom-${Date.now()}`,
      name: trimmed,
      category: 'Logistik & Air',
      priority: 'Opsional',
      reason: 'Ditambahkan secara manual oleh pendaki.',
      weightGrams: 250,
      isCustom: true,
    };

    const nextCustom = [...customItems, custom];
    setNewItemName('');
    persist(checkedIds, nextCustom);
  };

  const handleReset = () => {
    persist([], []);
  };

  const isBeach = mountain.activityType === 'beach_camp';

  return (
    <section className="panel-card" aria-label="Smart Gear Checklist">
      <div className="gear-header">
        <div>
          <h3 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <Backpack size={18} />
            Smart Gear Checklist
          </h3>
          <p className="section-desc">
            {isBeach
              ? `Otomatis untuk camp pantai (hujan ${Math.round(day.precipProbMaxPct)}%, UV ${day.uvIndexMax.toFixed(1)}, angin ${Math.round(day.windGustsMaxKmh)} km/j).`
              : `Otomatis untuk suhu min ${day.tempMinC.toFixed(1)}°C & hujan ${Math.round(day.precipProbMaxPct)}%. Tersimpan di browser.`}
          </p>
        </div>

        <div className="trip-style-toggle" role="group" aria-label="Gaya Perjalanan">
          <button
            type="button"
            id="trip-style-camp"
            className={`trip-style-btn ${tripStyle === 'camp' ? 'active' : ''}`}
            onClick={() => setTripStyle('camp')}
          >
            <Tent size={13} style={{ marginRight: 4, verticalAlign: '-2px' }} />
            Nge-camp
          </button>
          <button
            type="button"
            id="trip-style-tektok"
            className={`trip-style-btn ${tripStyle === 'tektok' ? 'active' : ''}`}
            onClick={() => setTripStyle('tektok')}
          >
            <Footprints size={13} style={{ marginRight: 4, verticalAlign: '-2px' }} />
            {isBeach ? 'Harian' : 'Tektok'}
          </button>
        </div>
      </div>

      <div className="gear-progress-bar-wrap">
        <div className="gear-progress-stats">
          <span>
            Kesiapan:{' '}
            <strong className="mono">
              {completedCount}/{allItems.length}
            </strong>{' '}
            item ({progressPct}%)
          </span>
          <span className="mono" style={{ color: 'var(--ink-secondary)' }}>
            Est. beban ~{totalWeightKg} kg
          </span>
        </div>
        <div className="gear-progress-track">
          <div className="gear-progress-fill" style={{ width: `${progressPct}%` }} />
        </div>
      </div>

      {CATEGORY_ORDER.map((category) => {
        const group = allItems.filter((item) => item.category === category);
        if (group.length === 0) return null;

        return (
          <div key={category} className="gear-category-group">
            <h4 className="gear-category-title">{category}</h4>
            <div className="gear-list">
              {group.map((item) => {
                const isChecked = checkedSet.has(item.id);
                return (
                  <label
                    key={item.id}
                    className={`gear-row ${isChecked ? 'checked' : ''}`}
                    htmlFor={`gear-${item.id}`}
                  >
                    <input
                      id={`gear-${item.id}`}
                      type="checkbox"
                      className="gear-checkbox"
                      checked={isChecked}
                      onChange={() => toggleItem(item.id)}
                    />
                    <div className="gear-body">
                      <div className="gear-title-line">
                        <span className="gear-name">{item.name}</span>
                        <span className={`priority-pill ${priorityClass(item.priority)}`}>
                          {item.priority}
                        </span>
                      </div>
                      {item.spec && <div className="gear-spec">{item.spec}</div>}
                      <p className="gear-reason">{item.reason}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>
        );
      })}

      <form className="custom-gear-form" onSubmit={handleAddCustom}>
        <input
          id="custom-gear-input"
          type="text"
          className="custom-gear-input"
          placeholder="Tambah perlengkapan pribadi (mis. kamera, tripod)..."
          value={newItemName}
          onChange={(e) => setNewItemName(e.target.value)}
        />
        <button id="add-custom-gear-btn" type="submit" className="btn-primary">
          <Plus size={15} />
          Tambah
        </button>
        {(checkedIds.length > 0 || customItems.length > 0) && (
          <button
            type="button"
            className="btn-secondary"
            onClick={handleReset}
            title="Reset checklist"
          >
            <RotateCcw size={14} />
          </button>
        )}
      </form>
    </section>
  );
}
