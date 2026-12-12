import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { CalendarDays } from 'lucide-react';
import type { Snapshot, YearSummary } from '../types';
import { MONTHS, compactNumber, tsToDate } from '../utils/time';

interface Props {
  year: number;
  yearSummary?: YearSummary;
  snapshots: Snapshot[];
  current: Snapshot | null;
  onPick: (s: Snapshot) => void;
  onDate: (isoDate: string) => void;
}

/** Month activity bars + captured-day chips + a native date picker for the selected year. */
export function SnapshotCalendar({ year, yearSummary, snapshots, current, onPick, onDate }: Props) {
  const curMonth = current ? Number(current.timestamp.slice(4, 6)) - 1 : 0;
  const [month, setMonth] = useState(curMonth);
  useEffect(() => setMonth(curMonth), [curMonth, year]);

  const byMonth = useMemo(() => {
    const m: Snapshot[][] = Array.from({ length: 12 }, () => []);
    for (const s of snapshots) m[Number(s.timestamp.slice(4, 6)) - 1].push(s);
    return m;
  }, [snapshots]);

  const monthCounts = yearSummary?.months ?? byMonth.map((x) => x.length);
  const maxCount = Math.max(1, ...monthCounts);
  const days = byMonth[month] ?? [];

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <div className="label">Captures by month · {year}</div>
        <label className="relative flex cursor-pointer items-center gap-1.5 rounded-full border border-line px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] text-soft hover:border-violet/60 hover:text-white">
          <CalendarDays size={12} /> Pick date
          <input
            type="date"
            min={`${year}-01-01`}
            max={`${year}-12-31`}
            value={current ? tsToDate(current.timestamp).toISOString().slice(0, 10) : ''}
            onChange={(e) => e.target.value && onDate(e.target.value)}
            className="absolute inset-0 cursor-pointer opacity-0 [color-scheme:dark]"
            aria-label={`Pick a date in ${year}`}
          />
        </label>
      </div>

      <div className="grid grid-cols-12 items-end gap-1" role="tablist" aria-label="Months">
        {MONTHS.map((m, i) => {
          const count = monthCounts[i] ?? 0;
          const available = byMonth[i].length > 0;
          const h = count ? 8 + (Math.log10(count + 1) / Math.log10(maxCount + 1)) * 44 : 3;
          const active = i === month;
          return (
            <button
              key={m}
              role="tab"
              aria-selected={active}
              aria-label={`${m} ${year}: ${count} captures`}
              disabled={!available}
              onClick={() => setMonth(i)}
              className="group flex flex-col items-center gap-1.5 disabled:cursor-not-allowed"
            >
              <div className="flex h-[52px] w-full items-end justify-center">
                <motion.div
                  className={`w-full max-w-[14px] rounded-[4px] ${active ? 'bg-gradient-to-t from-volt to-violet-2 shadow-[0_0_14px_#a3121e]' : available ? 'bg-violet/40 group-hover:bg-violet/70' : 'bg-white/5'}`}
                  initial={{ height: 0 }}
                  animate={{ height: h }}
                  transition={{ type: 'spring', stiffness: 200, damping: 22, delay: i * 0.02 }}
                />
              </div>
              <span className={`text-[9px] uppercase ${active ? 'text-white' : 'text-mute'}`}>{m[0]}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex items-center justify-between">
        <div className="label">
          {MONTHS[month]} · {days.length} day{days.length === 1 ? '' : 's'} captured
        </div>
        {monthCounts[month] > 0 && <div className="text-[10px] text-mute">{compactNumber(monthCounts[month])} total captures</div>}
      </div>
      <div className="mt-2 flex max-h-[132px] flex-wrap gap-1.5 overflow-y-auto pr-1">
        {days.length === 0 && <p className="text-xs text-mute">No loadable captures this month.</p>}
        {days.map((s) => {
          const active = current?.timestamp === s.timestamp;
          return (
            <button
              key={s.timestamp}
              onClick={() => onPick(s)}
              aria-pressed={active}
              title={`${s.timestamp} · HTTP ${s.status}`}
              className={`h-8 min-w-8 rounded-lg border px-1.5 font-mono text-[11px] tabular-nums transition-all ${
                active ? 'border-violet-2 bg-violet/30 text-white shadow-[0_0_16px_-2px_#a3121e]' : 'border-line text-soft hover:border-violet/50 hover:bg-violet/10'
              }`}
            >
              {Number(s.timestamp.slice(6, 8))}
            </button>
          );
        })}
      </div>
    </div>
  );
}
