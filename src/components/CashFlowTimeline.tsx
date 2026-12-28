import React, { useState, useRef, useEffect } from 'react';
import { DailyForecastPoint, FinancialMetrics, Language } from '../types/finance';
import { formatINRCompact } from '../utils/finance';
import { TRANSLATIONS, WEEKDAYS } from '../utils/translations';
import { Calendar, ChevronRight, ChevronLeft } from 'lucide-react';

interface CashFlowTimelineProps {
  metrics: FinancialMetrics;
  onSelectDay: (dayPoint: DailyForecastPoint) => void;
  selectedDay?: number;
  language?: Language;
  hideBalances?: boolean;
}

export const CashFlowTimeline: React.FC<CashFlowTimelineProps> = ({
  metrics,
  onSelectDay,
  selectedDay,
  language = 'en',
  hideBalances = false,
}) => {
  const t = TRANSLATIONS[language];
  const [viewMode, setViewMode] = useState<'strip' | 'grid'>('strip');
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll to today in horizontal strip on mount
  useEffect(() => {
    if (scrollContainerRef.current) {
      const todayEl = scrollContainerRef.current.querySelector('[data-is-today="true"]');
      if (todayEl) {
        todayEl.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }
    }
  }, []);

  const handleScroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const offset = direction === 'left' ? -260 : 260;
      scrollContainerRef.current.scrollBy({ left: offset, behavior: 'smooth' });
    }
  };

  const points = metrics.forecastPoints;

  return (
    <div className="rounded-2xl glass-card border border-slate-700/60 p-5">
      {/* Header and View Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-semibold text-white">
              {t.timelineTitle} (1 – {metrics.daysInMonth})
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            {t.timelineSubtitle}
          </p>
        </div>

        {/* View Switcher & Legend */}
        <div className="flex items-center gap-3">
          {/* Legend */}
          <div className="hidden sm:flex items-center gap-3 text-[11px] text-slate-400 font-mono">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400" /> {t.inflows}
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-rose-400" /> {t.billsEmis}
            </span>
          </div>

          <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('strip')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer min-h-[36px] ${
                viewMode === 'strip'
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {t.stripView}
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer min-h-[36px] ${
                viewMode === 'grid'
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {t.gridView}
            </button>
          </div>
        </div>
      </div>

      {/* STRIP VIEW: Horizontal touch scrollable with navigation arrows */}
      {viewMode === 'strip' && (
        <div className="relative">
          {/* Left / Right scroll arrow controls */}
          <button
            type="button"
            onClick={() => handleScroll('left')}
            className="hidden md:flex absolute -left-3 top-1/2 -translate-y-1/2 z-10 w-7 h-7 rounded-full bg-slate-900/90 border border-slate-700 text-slate-300 hover:text-white items-center justify-center shadow-lg transition-colors cursor-pointer"
            aria-label="Scroll left"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => handleScroll('right')}
            className="hidden md:flex absolute -right-3 top-1/2 -translate-y-1/2 z-10 w-7 h-7 rounded-full bg-slate-900/90 border border-slate-700 text-slate-300 hover:text-white items-center justify-center shadow-lg transition-colors cursor-pointer"
            aria-label="Scroll right"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <div
            ref={scrollContainerRef}
            className="flex items-stretch gap-2.5 overflow-x-auto custom-scrollbar pb-3 pt-1 px-0.5"
          >
            {points.map((pt) => {
              const isSelected = selectedDay === pt.day;
              const hasInflow = pt.inflows > 0;
              const hasOutflow = pt.outflows > 0;
              const hasWeekly = pt.items.some((i) => i.recurrence === 'weekly');

              return (
                <div
                  key={pt.day}
                  data-is-today={pt.isToday ? 'true' : 'false'}
                  onClick={() => onSelectDay(pt)}
                  className={`shrink-0 w-24 p-3 rounded-xl border text-center transition-all cursor-pointer flex flex-col justify-between select-none ${
                    pt.isToday
                      ? 'border-cyan-400/80 bg-cyan-950/30 ring-1 ring-cyan-400/40 shadow-md shadow-cyan-950/50'
                      : isSelected
                      ? 'border-emerald-400/80 bg-slate-800'
                      : 'border-slate-800/80 bg-slate-900/60 hover:bg-slate-800/80 hover:border-slate-750'
                  }`}
                >
                  {/* Day Header */}
                  <div>
                    <div className="flex items-center justify-center gap-1">
                      <span className="text-[10px] uppercase font-semibold text-slate-400">
                        {pt.dayOfWeek}
                      </span>
                      {pt.isToday && (
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                      )}
                    </div>
                    <div
                      className={`text-lg font-bold font-mono mt-0.5 ${
                        pt.isToday ? 'text-cyan-300' : 'text-white'
                      }`}
                    >
                      {pt.day}
                    </div>
                  </div>

                  {/* Indicator Dots */}
                  <div className="flex items-center justify-center gap-1.5 my-2 min-h-3">
                    {hasInflow && (
                      <span
                        className="w-2 h-2 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400/50"
                        title={`Inflow: +₹${pt.inflows}`}
                      />
                    )}
                    {hasOutflow && (
                      <span
                        className="w-2 h-2 rounded-full bg-rose-400 shadow-sm shadow-rose-400/50"
                        title={`Outflow: -₹${pt.outflows}`}
                      />
                    )}
                    {!hasInflow && !hasOutflow && (
                      <span className="w-1 h-1 rounded-full bg-slate-700" />
                    )}
                  </div>

                  {/* Projected Balance & Weekly indicator */}
                  <div>
                    <div className="text-[11px] font-mono text-slate-300 tabular-nums">
                      {formatINRCompact(pt.closingBalance, hideBalances)}
                    </div>
                    <div className="text-[9px] text-slate-400 flex items-center justify-center gap-1">
                      <span>{pt.items.length > 0 ? `${pt.items.length} items` : t.noBills}</span>
                      {hasWeekly && (
                        <span className="w-1.5 h-1.5 rounded-full bg-purple-400" title={t.weeklyBadge} />
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* GRID VIEW: 7-Column Month Calendar Layout */}
      {viewMode === 'grid' && (
        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
          {/* Weekday headers */}
          {WEEKDAYS.map((wd) => (
            <div
              key={wd.index}
              className="text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400 py-1"
            >
              {language === 'ml' ? wd.shortMl : wd.shortEn}
            </div>
          ))}

          {/* First day padding offset */}
          {(() => {
            const firstDate = new Date(points[0].dateStr);
            const startDayOfWeek = firstDate.getDay();
            const pads = [];
            for (let i = 0; i < startDayOfWeek; i++) {
              pads.push(
                <div
                  key={`pad-${i}`}
                  className="p-2 rounded-xl bg-slate-950/20 border border-transparent min-h-16 opacity-30"
                />
              );
            }
            return pads;
          })()}

          {/* Calendar Days */}
          {points.map((pt) => {
            const hasInflow = pt.inflows > 0;
            const hasOutflow = pt.outflows > 0;
            const isSelected = selectedDay === pt.day;

            return (
              <div
                key={pt.day}
                onClick={() => onSelectDay(pt)}
                className={`p-2 rounded-xl border transition-all cursor-pointer flex flex-col justify-between min-h-16 ${
                  pt.isToday
                    ? 'border-cyan-400/80 bg-cyan-950/30 ring-1 ring-cyan-400/40'
                    : isSelected
                    ? 'border-emerald-400/80 bg-slate-800'
                    : 'border-slate-800 bg-slate-900/60 hover:bg-slate-800/80 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`text-xs font-bold font-mono ${
                      pt.isToday ? 'text-cyan-300' : 'text-white'
                    }`}
                  >
                    {pt.day}
                  </span>

                  <div className="flex items-center gap-1">
                    {hasInflow && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />}
                    {hasOutflow && <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />}
                  </div>
                </div>

                <div className="text-[10px] font-mono text-slate-300 tabular-nums mt-1 text-right truncate">
                  {formatINRCompact(pt.closingBalance, hideBalances)}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
