import React from 'react';
import { DailyForecastPoint, FinanceItem, Language } from '../types/finance';
import { formatINR } from '../utils/finance';
import { TRANSLATIONS, getCategoryLabel } from '../utils/translations';
import { X, CheckCircle2, Clock, Plus, Tag, Repeat } from 'lucide-react';

interface DayBreakdownModalProps {
  dayPoint: DailyForecastPoint | null;
  onClose: () => void;
  onTogglePaid: (itemId: string) => void;
  onAddNewForDay: (day: number) => void;
  onDeleteItem: (itemId: string) => void;
  language?: Language;
  hideBalances?: boolean;
}

export const DayBreakdownModal: React.FC<DayBreakdownModalProps> = ({
  dayPoint,
  onClose,
  onTogglePaid,
  onAddNewForDay,
  onDeleteItem,
  language = 'en',
  hideBalances = false,
}) => {
  if (!dayPoint) return null;
  const t = TRANSLATIONS[language];

  const netDayChange = dayPoint.inflows - dayPoint.outflows;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-150">
      <div
        className="w-full max-w-lg rounded-2xl glass-card border border-slate-700/80 p-5 md:p-6 shadow-2xl relative max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-white">
                Day {dayPoint.day} ({dayPoint.dayOfWeek})
              </h3>
              {dayPoint.isToday && (
                <span className="text-[11px] font-semibold text-cyan-300 bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-800">
                  {t.today}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-0.5 font-mono">{dayPoint.dateStr}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Financial Flow Strip: Opening -> Inflow -> Outflow -> Closing */}
        <div className="py-4 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
          <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
            <span className="text-slate-400 block text-[10px] uppercase">{t.openingBalance}</span>
            <span className="text-sm font-semibold text-slate-200">
              {formatINR(dayPoint.openingBalance, false, hideBalances)}
            </span>
          </div>

          <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
            <span className="text-slate-400 block text-[10px] uppercase">+ {t.inflows}</span>
            <span className="text-sm font-semibold text-emerald-400">
              +{formatINR(dayPoint.inflows, false, hideBalances)}
            </span>
          </div>

          <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
            <span className="text-slate-400 block text-[10px] uppercase">- {t.outflows}</span>
            <span className="text-sm font-semibold text-rose-400">
              -{formatINR(dayPoint.outflows, false, hideBalances)}
            </span>
          </div>

          <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
            <span className="text-slate-400 block text-[10px] uppercase">{t.closingBalance}</span>
            <span className="text-sm font-semibold text-cyan-300">
              {formatINR(dayPoint.closingBalance, false, hideBalances)}
            </span>
          </div>
        </div>

        {/* Day's Net Flow Status */}
        <div className="mb-4 px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-800/80 flex items-center justify-between text-xs">
          <span className="text-slate-400">{t.dayNetTrajectory}</span>
          <span
            className={`font-semibold font-mono ${
              netDayChange > 0
                ? 'text-emerald-400'
                : netDayChange < 0
                ? 'text-rose-400'
                : 'text-slate-400'
            }`}
          >
            {netDayChange > 0
              ? `+${formatINR(netDayChange, false, hideBalances)}`
              : formatINR(netDayChange, false, hideBalances)}
          </span>
        </div>

        {/* Scheduled Entries List */}
        <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2.5 pr-1">
          <div className="flex items-center justify-between text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1">
            <span>
              {t.scheduledEntries} ({dayPoint.items.length})
            </span>
            <button
              type="button"
              onClick={() => onAddNewForDay(dayPoint.day)}
              className="text-emerald-400 hover:text-emerald-300 flex items-center gap-1 font-medium lowercase tracking-normal cursor-pointer min-h-[36px]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t.addEntryForDay}</span>
            </button>
          </div>

          {dayPoint.items.length === 0 ? (
            <div className="text-center py-8 px-4 rounded-xl border border-dashed border-slate-800 bg-slate-900/30">
              <p className="text-xs text-slate-400 mb-3">{t.noDayEntries}</p>
              <button
                type="button"
                onClick={() => onAddNewForDay(dayPoint.day)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 rounded-lg border border-slate-700 transition-colors cursor-pointer min-h-[44px]"
              >
                <Plus className="w-3.5 h-3.5 text-emerald-400" />
                {t.scheduleEntryForDay} {dayPoint.day}
              </button>
            </div>
          ) : (
            dayPoint.items.map((item) => {
              const isIncome = item.type === 'income';
              const isWeekly = item.recurrence === 'weekly';
              const catLabel = getCategoryLabel(item.category, language);

              return (
                <div
                  key={item.id}
                  className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-between gap-3 hover:border-slate-700 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-sm text-white truncate">
                        {item.title}
                      </span>
                      {item.type === 'emi' && (
                        <span className="text-[10px] font-mono uppercase bg-amber-950/80 text-amber-300 border border-amber-800 px-1.5 py-0.2 rounded">
                          EMI
                        </span>
                      )}
                      {isWeekly && (
                        <span className="text-[10px] font-mono uppercase bg-purple-950/80 text-purple-300 border border-purple-800 px-1.5 py-0.2 rounded flex items-center gap-1">
                          <Repeat className="w-2.5 h-2.5" />
                          {t.weeklyBadge}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                      <span className="flex items-center gap-1">
                        <Tag className="w-3 h-3 text-slate-500" />
                        {catLabel}
                      </span>
                      <span>·</span>
                      <span className="capitalize">{item.recurrence.replace('_', ' ')}</span>
                      {item.note && (
                        <>
                          <span>·</span>
                          <span className="italic truncate text-slate-400">{item.note}</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div
                      className={`text-sm font-bold font-mono tabular-nums ${
                        isIncome ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {isIncome
                        ? `+${formatINR(item.amount, false, hideBalances)}`
                        : `-${formatINR(item.amount, false, hideBalances)}`}
                    </div>

                    <div className="flex items-center justify-end gap-1.5 mt-1">
                      <button
                        type="button"
                        onClick={() => onTogglePaid(item.id)}
                        className={`text-[11px] px-2.5 py-1.5 rounded-lg font-medium flex items-center gap-1 transition-colors cursor-pointer min-h-[36px] ${
                          item.isPaid
                            ? 'bg-emerald-950/70 text-emerald-300 border border-emerald-800'
                            : 'bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-700'
                        }`}
                        title={item.isPaid ? 'Mark as Unpaid' : 'Mark as Paid'}
                      >
                        {item.isPaid ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                            <span>{t.markPaid}</span>
                          </>
                        ) : (
                          <>
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            <span>{t.markPending}</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteItem(item.id)}
                        className="text-slate-500 hover:text-rose-400 p-2 rounded hover:bg-slate-800 transition-colors cursor-pointer min-h-[36px] min-w-[36px] flex items-center justify-center"
                        title="Delete entry"
                        aria-label="Delete entry"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Action */}
        <div className="pt-4 mt-3 border-t border-slate-800 flex justify-between items-center text-xs">
          <span className="text-slate-400 font-mono">
            Day {dayPoint.day} / {dayPoint.day}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded-lg font-medium transition-colors cursor-pointer min-h-[44px]"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
};
