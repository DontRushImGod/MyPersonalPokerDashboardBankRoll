import { useMemo, useState } from 'react';
import { Flame, Lock, Crown } from 'lucide-react';
import { PokerSession } from '../lib/supabase';

interface HeatmapCalendarProps {
  sessions: PokerSession[];
  isPro: boolean;
  onUpgrade: () => void;
}

const FREE_MONTHS = 3;

function freeCutoffStart(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1);
}

function freeRangeStart(): Date {
  const cutoff = freeCutoffStart();
  cutoff.setMonth(cutoff.getMonth() - (FREE_MONTHS - 1));
  return cutoff;
}

interface DayCell {
  key: string;
  date: Date;
  profit: number;
  count: number;
  inRange: boolean;
}

const PAD = (n: number) => n.toString().padStart(2, '0');
const DAY_MS = 86400000;

function dayKey(d: Date): string {
  return `${d.getFullYear()}-${PAD(d.getMonth() + 1)}-${PAD(d.getDate())}`;
}

const MONTH_LABELS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// 5 green shades (positive) and 5 red shades (negative), plus zero.
// Class strings are static so Tailwind can detect them.
const POSITIVE_SCALE = [
  'bg-emerald-200 dark:bg-emerald-900',
  'bg-emerald-300 dark:bg-emerald-800',
  'bg-emerald-400 dark:bg-emerald-700',
  'bg-emerald-500 dark:bg-emerald-600',
  'bg-emerald-600 dark:bg-emerald-500',
];
const NEGATIVE_SCALE = [
  'bg-red-200 dark:bg-red-900',
  'bg-red-300 dark:bg-red-800',
  'bg-red-400 dark:bg-red-700',
  'bg-red-500 dark:bg-red-600',
  'bg-red-600 dark:bg-red-500',
];
const ZERO_CLASS = 'bg-gray-100 dark:bg-gray-700/60';
const FUTURE_CLASS = 'bg-transparent border border-dashed border-gray-200 dark:border-gray-800';

export function HeatmapCalendar({ sessions, isPro, onUpgrade }: HeatmapCalendarProps) {
  const [tooltip, setTooltip] = useState<{
    cell: DayCell;
    x: number;
    y: number;
  } | null>(null);

  const grid = useMemo(() => {
    // Aggregate profit per day
    const byDay = new Map<string, { profit: number; count: number }>();
    for (const s of sessions) {
      const d = new Date(s.session_date);
      const key = dayKey(d);
      const entry = byDay.get(key) ?? { profit: 0, count: 0 };
      entry.profit += parseFloat(s.profit.toString());
      entry.count += 1;
      byDay.set(key, entry);
    }

    const today = new Date();
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());

    // Rolling year: start on the Sunday on/before (today - 364 days)
    const start = new Date(todayStart.getTime() - 364 * DAY_MS);
    start.setDate(start.getDate() - start.getDay()); // back to Sunday

    const weeks: DayCell[][] = [];
    let cursor = new Date(start);
    while (cursor <= todayStart) {
      const week: DayCell[] = [];
      for (let dow = 0; dow < 7; dow++) {
        const cellDate = new Date(cursor);
        const key = dayKey(cellDate);
        const entry = byDay.get(key);
        week.push({
          key,
          date: cellDate,
          profit: entry?.profit ?? 0,
          count: entry?.count ?? 0,
          inRange: cellDate <= todayStart,
        });
        cursor = new Date(cursor.getTime() + DAY_MS);
      }
      weeks.push(week);
    }
    return weeks;
  }, [sessions]);

  const scaleFor = (cell: DayCell): string => {
    if (!cell.inRange) return FUTURE_CLASS;
    if (cell.count === 0) return ZERO_CLASS;
    const magnitude = Math.abs(cell.profit);
    // Log-ish scale tiers: $1, $50, $150, $400, $1000+
    const tier =
      magnitude >= 1000 ? 5 : magnitude >= 400 ? 4 : magnitude >= 150 ? 3 : magnitude >= 50 ? 2 : magnitude >= 1 ? 1 : 0;
    if (tier === 0) return ZERO_CLASS;
    return cell.profit > 0 ? POSITIVE_SCALE[tier - 1] : NEGATIVE_SCALE[tier - 1];
  };

  // Month labels: place under the first week where a new month starts
  const monthLabels = useMemo(() => {
    const labels: { col: number; label: string }[] = [];
    let lastMonth = -1;
    grid.forEach((week, col) => {
      const first = week[0].date;
      if (first.getMonth() !== lastMonth) {
        lastMonth = first.getMonth();
        labels.push({ col, label: MONTH_LABELS[lastMonth] });
      }
    });
    return labels;
  }, [grid]);

  const totals = useMemo(() => {
    const days = grid.flat().filter((c) => c.count > 0);
    const activeDays = days.length;
    const netProfit = days.reduce((sum, c) => sum + c.profit, 0);
    const winningDays = days.filter((c) => c.profit > 0).length;
    return { activeDays, netProfit, winningDays };
  }, [grid]);

  const freeStart = useMemo(() => freeRangeStart(), []);
  const isLockedCell = (cell: DayCell) => !isPro && cell.date < freeStart;
  const lockedCellCount = useMemo(
    () => grid.flat().filter((c) => c.inRange && isLockedCell(c)).length,
    [grid, freeStart, isPro] // eslint-disable-line react-hooks/exhaustive-deps
  );

  const CELL = 13;
  const GAP = 3;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-2">
          <Flame className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">
            Session Heatmap
          </h3>
          <span className="text-xs text-gray-400 dark:text-gray-500 hidden sm:inline">
            Last 12 months
          </span>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <div className="text-right">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {totals.activeDays} active day{totals.activeDays === 1 ? '' : 's'}
            </p>
            <p
              className={`text-sm font-semibold ${
                totals.netProfit >= 0
                  ? 'text-green-600 dark:text-green-400'
                  : 'text-red-600 dark:text-red-400'
              }`}
            >
              {totals.netProfit >= 0 ? '+' : '-'}${Math.abs(totals.netProfit).toFixed(2)}
            </p>
          </div>
        </div>
      </div>

      <div className="p-6 overflow-x-auto">
        {sessions.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400 text-center py-8">
            Log sessions to fill your heatmap.
          </p>
        ) : (
          <div className="inline-block min-w-full">
            <div className="relative" style={{ height: 20, marginLeft: 36 }}>
              {monthLabels.map((m) => (
                <span
                  key={`${m.label}-${m.col}`}
                  className="absolute text-[11px] text-gray-500 dark:text-gray-400"
                  style={{ left: m.col * (CELL + GAP) }}
                >
                  {m.label}
                </span>
              ))}
            </div>
            <div className="flex">
              <div
                className="flex flex-col justify-between pr-2 flex-shrink-0"
                style={{ height: 7 * (CELL + GAP), width: 36 }}
              >
                {WEEKDAY_LABELS.map((d, i) => (
                  <span
                    key={d}
                    className="text-[10px] leading-none text-gray-400 dark:text-gray-500"
                    style={{ height: CELL, lineHeight: `${CELL}px` }}
                  >
                    {i % 2 === 1 ? d : ''}
                  </span>
                ))}
              </div>
              <div className="flex gap-[3px]">
                {grid.map((week, wi) => (
                  <div key={wi} className="flex flex-col gap-[3px]">
                    {week.map((cell) => (
                      <div
                        key={cell.key}
                        className={`rounded-[3px] ${
                          isLockedCell(cell)
                            ? 'bg-gray-100 dark:bg-gray-800/40'
                            : scaleFor(cell)
                        } ${
                          cell.inRange && !isLockedCell(cell) ? 'hover:ring-2 hover:ring-blue-400 cursor-pointer' : ''
                        } transition-shadow`}
                        style={{ width: CELL, height: CELL }}
                        onMouseEnter={(e) => {
                          if (!cell.inRange || isLockedCell(cell)) return;
                          const rect = (e.target as HTMLElement).getBoundingClientRect();
                          setTooltip({ cell, x: rect.left, y: rect.top });
                        }}
                        onMouseLeave={() => setTooltip(null)}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-1.5 mt-4 text-[11px] text-gray-500 dark:text-gray-400">
              <span>Loss</span>
              {[...NEGATIVE_SCALE].reverse().map((c, i) => (
                <div key={`n${i}`} className={`w-3 h-3 rounded-[3px] ${c}`} />
              ))}
              <div className={`w-3 h-3 rounded-[3px] ${ZERO_CLASS}`} />
              {POSITIVE_SCALE.map((c, i) => (
                <div key={`p${i}`} className={`w-3 h-3 rounded-[3px] ${c}`} />
              ))}
              <span>Profit</span>
            </div>

            {lockedCellCount > 0 && (
              <div className="mt-4 flex items-center justify-between gap-4 p-4 rounded-lg bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/40 dark:to-indigo-950/40 border border-blue-200 dark:border-blue-800">
                <div className="flex items-center gap-3">
                  <Lock className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                      Unlock your full year of history
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      {lockedCellCount} more days are waiting. Pro reveals your entire 12-month heatmap.
                    </p>
                  </div>
                </div>
                <button
                  onClick={onUpgrade}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors flex-shrink-0"
                >
                  <Crown className="w-4 h-4" />
                  Upgrade
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {tooltip && (
        <div
          className="fixed z-50 pointer-events-none bg-gray-900 dark:bg-gray-950 text-white px-3 py-2 rounded-lg shadow-lg border border-gray-700 text-xs"
          style={{ left: tooltip.x - 60, top: tooltip.y - 56 }}
        >
          <p className="font-medium">
            {WEEKDAY_LABELS[tooltip.cell.date.getDay()]}, {MONTH_LABELS[tooltip.cell.date.getMonth()]}{' '}
            {tooltip.cell.date.getDate()}, {tooltip.cell.date.getFullYear()}
          </p>
          {tooltip.cell.count > 0 ? (
            <>
              <p
                className={`font-bold ${
                  tooltip.cell.profit >= 0 ? 'text-green-400' : 'text-red-400'
                }`}
              >
                {tooltip.cell.profit >= 0 ? '+' : '-'}$
                {Math.abs(tooltip.cell.profit).toFixed(2)}
              </p>
              <p className="text-gray-400">
                {tooltip.cell.count} session{tooltip.cell.count === 1 ? '' : 's'}
              </p>
            </>
          ) : (
            <p className="text-gray-400">No sessions</p>
          )}
        </div>
      )}
    </div>
  );
}
