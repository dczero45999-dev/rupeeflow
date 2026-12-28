import React, { useState } from 'react';
import { FinanceItem, Language, UserSettings } from '../types/finance';
import { calculateCategoryBreakdown, formatINR } from '../utils/finance';
import { TRANSLATIONS, getCategoryLabel, getCategoryColor } from '../utils/translations';
import { PieChart, Fuel, Wallet, Plus, CheckCircle2, Clock } from 'lucide-react';

interface CategoryBreakdownCardProps {
  items: FinanceItem[];
  settings: UserSettings;
  language: Language;
  onAddQuickPetrol: (amount: number) => void;
  onAddQuickPocketMoney: (amount: number) => void;
  onOpenAddModal: (defaultCategory?: string, defaultAmount?: number) => void;
  onTogglePaid: (id: string) => void;
}

export const CategoryBreakdownCard: React.FC<CategoryBreakdownCardProps> = ({
  items,
  settings,
  language,
  onAddQuickPetrol,
  onAddQuickPocketMoney,
  onOpenAddModal,
  onTogglePaid,
}) => {
  const t = TRANSLATIONS[language];
  const [activeTab, setActiveTab] = useState<'categories' | 'petrol' | 'pocket'>('categories');
  const hideBalances = Boolean(settings.hideBalances);

  const {
    breakdown,
    totalExpense,
    petrolEntries,
    totalPetrolSpend,
    petrolCount,
    pocketMoneyEntries,
    totalPocketMoneySpend,
    pocketMoneyCount,
  } = calculateCategoryBreakdown(items, settings.selectedYear, settings.selectedMonth);

  const topCategory = breakdown[0];
  const PETROL_PRESETS = [50, 100, 200, 500, 1000];
  const POCKET_PRESETS = [100, 200, 500, 1000, 2000];

  return (
    <div className="rounded-2xl glass-card border border-slate-700/60 p-5 md:p-6 shadow-xl">
      {/* Top Header Row with Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <div className="flex items-center gap-2">
            <PieChart className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-semibold text-white">
              {t.categoryBreakdownTitle}
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            {t.categoryBreakdownSubtitle}
          </p>
        </div>

        {/* Sub-card Tab Toggle: Categories | Petrol | Pocket Money */}
        <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg p-0.5">
          <button
            type="button"
            onClick={() => setActiveTab('categories')}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              activeTab === 'categories'
                ? 'bg-slate-800 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {t.categoryBreakdown} ({breakdown.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('petrol')}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'petrol'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Fuel className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">{t.petrolLogTitle}</span>
            <span className="sm:hidden">Fuel</span>
            {petrolCount > 0 && (
              <span className="text-[10px] font-mono px-1 rounded bg-amber-500/20 text-amber-300">
                {petrolCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('pocket')}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'pocket'
                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Wallet className="w-3.5 h-3.5 text-purple-400" />
            <span className="hidden sm:inline">{t.pocketMoneyLogTitle}</span>
            <span className="sm:hidden">Pocket</span>
            {pocketMoneyCount > 0 && (
              <span className="text-[10px] font-mono px-1 rounded bg-purple-500/20 text-purple-300">
                {pocketMoneyCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 mb-5 text-xs font-mono">
        <div>
          <span className="text-slate-400 block text-[10px] uppercase font-sans">
            {t.totalOutflow}
          </span>
          <span className="text-sm sm:text-base font-bold text-white">
            {formatINR(totalExpense, false, hideBalances)}
          </span>
        </div>

        <div>
          <span className="text-slate-400 block text-[10px] uppercase font-sans">
            {t.totalFuelSpend}
          </span>
          <span className="text-sm sm:text-base font-bold text-amber-400">
            {formatINR(totalPetrolSpend, false, hideBalances)}
          </span>
        </div>

        <div>
          <span className="text-slate-400 block text-[10px] uppercase font-sans">
            {t.totalPocketMoneySpend}
          </span>
          <span className="text-sm sm:text-base font-bold text-purple-400">
            {formatINR(totalPocketMoneySpend, false, hideBalances)}
          </span>
        </div>

        <div>
          <span className="text-slate-400 block text-[10px] uppercase font-sans">
            {t.topCategory}
          </span>
          <span className="text-xs sm:text-sm font-semibold text-emerald-300 truncate block">
            {topCategory
              ? `${getCategoryLabel(topCategory.category, language)} (${Math.round(topCategory.percentage)}%)`
              : '—'}
          </span>
        </div>
      </div>

      {/* TAB 1: ALL CATEGORIES BREAKDOWN */}
      {activeTab === 'categories' && (
        <div className="space-y-3.5">
          {breakdown.length === 0 ? (
            <div className="text-center py-8 px-4 rounded-xl border border-dashed border-slate-800 bg-slate-900/20">
              <p className="text-xs text-slate-400 mb-3">{t.noExpenseCategories}</p>
              <button
                type="button"
                onClick={() => onOpenAddModal()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 rounded-lg border border-slate-700 transition-colors cursor-pointer min-h-[44px]"
              >
                <Plus className="w-3.5 h-3.5 text-emerald-400" />
                {t.addFirstEntry}
              </button>
            </div>
          ) : (
            breakdown.map((item) => {
              const categoryColor = getCategoryColor(item.category);
              const label = getCategoryLabel(item.category, language);

              return (
                <div key={item.category} className="group">
                  {/* Category Title & Amount Row */}
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: categoryColor }}
                      />
                      <span className="font-medium text-slate-200 truncate group-hover:text-white transition-colors">
                        {label}
                      </span>
                      <span className="text-[11px] text-slate-400 font-mono">
                        ({item.count} {item.count > 1 ? 'items' : 'item'})
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0 font-mono">
                      <span className="text-sm font-bold text-white tabular-nums">
                        {formatINR(item.total, false, hideBalances)}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-400 w-12 text-right">
                        {item.percentage.toFixed(1)}%
                      </span>
                    </div>
                  </div>

                  {/* Horizontal Progress Bar */}
                  <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden border border-slate-800/80">
                    <div
                      className="h-full rounded-full transition-all duration-500 ease-out"
                      style={{
                        width: `${Math.min(100, Math.max(2, item.percentage))}%`,
                        backgroundColor: categoryColor,
                      }}
                    />
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 2: DEDICATED PETROL & FUEL SUB-CARD & QUICK LOG */}
      {activeTab === 'petrol' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-gradient-to-br from-amber-950/30 to-slate-900 border border-amber-500/30">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-semibold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                <Fuel className="w-4 h-4 text-amber-400" />
                {t.quickRefillPreset}
              </span>
              <button
                type="button"
                onClick={() => onOpenAddModal('Petrol & Fuel')}
                className="text-[11px] text-amber-400 hover:text-amber-300 flex items-center gap-1 font-medium cursor-pointer min-h-[36px]"
              >
                <Plus className="w-3 h-3" />
                <span>{t.addFuelEntry}</span>
              </button>
            </div>

            <p className="text-[11px] text-slate-400 mb-3">
              Tap any amount below to log petrol refill for today with 1 touch:
            </p>

            <div className="flex flex-wrap gap-2">
              {PETROL_PRESETS.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => onAddQuickPetrol(amt)}
                  className="px-3 py-2 rounded-lg bg-amber-500/15 hover:bg-amber-500/30 text-amber-200 hover:text-white border border-amber-500/40 text-xs font-mono font-bold transition-all transform active:scale-95 cursor-pointer shadow-sm min-h-[44px]"
                >
                  +₹{amt}
                </button>
              ))}
            </div>
          </div>

          {/* List of Petrol Refills this Month */}
          <div>
            <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              {t.recentRefills} ({petrolEntries.length})
            </h4>

            {petrolEntries.length === 0 ? (
              <div className="text-center py-6 px-4 rounded-xl border border-dashed border-slate-800 bg-slate-900/20 text-xs text-slate-400">
                {t.noPetrolEntries}
              </div>
            ) : (
              <div className="space-y-2 max-h-56 overflow-y-auto custom-scrollbar pr-1">
                {petrolEntries.map((entry) => (
                  <div
                    key={entry.id}
                    className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-amber-950/60 border border-amber-800/80 flex items-center justify-center font-mono text-amber-300 font-bold shrink-0 text-xs">
                        {entry.dayOfMonth}
                      </div>
                      <div className="min-w-0">
                        <span className="font-semibold text-white block truncate">
                          {entry.title}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          Day {entry.dayOfMonth} · {entry.note || 'Petrol Refill'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono font-bold text-amber-300 tabular-nums">
                        -{formatINR(entry.amount, false, hideBalances)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onTogglePaid(entry.id)}
                        className={`text-[10px] px-2.5 py-1.5 rounded font-medium flex items-center gap-1 transition-colors cursor-pointer min-h-[36px] ${
                          entry.isPaid
                            ? 'bg-emerald-950/70 text-emerald-300 border border-emerald-800'
                            : 'bg-slate-800 text-slate-400 border border-slate-700'
                        }`}
                        title={entry.isPaid ? 'Paid' : 'Pending'}
                      >
                        {entry.isPaid ? (
                          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                        ) : (
                          <Clock className="w-3 h-3 text-slate-400" />
                        )}
                        <span>{entry.isPaid ? t.markPaid : t.markPending}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: DEDICATED POCKET MONEY SUB-CARD */}
      {activeTab === 'pocket' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-gradient-to-br from-purple-950/30 to-slate-900 border border-purple-500/30">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-semibold text-purple-300 uppercase tracking-wider flex items-center gap-1.5">
                <Wallet className="w-4 h-4 text-purple-400" />
                {t.pocketQuickAmounts}
              </span>
              <button
                type="button"
                onClick={() => onOpenAddModal('Pocket Money')}
                className="text-[11px] text-purple-400 hover:text-purple-300 flex items-center gap-1 font-medium cursor-pointer min-h-[36px]"
              >
                <Plus className="w-3 h-3" />
                <span>{t.addPocketMoneyEntry}</span>
              </button>
            </div>

            <p className="text-[11px] text-slate-400 mb-3">
              Tap any amount below to log pocket money or personal spending with 1 touch:
            </p>

            <div className="flex flex-wrap gap-2">
              {POCKET_PRESETS.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => onAddQuickPocketMoney(amt)}
                  className="px-3 py-2 rounded-lg bg-purple-500/15 hover:bg-purple-500/30 text-purple-200 hover:text-white border border-purple-500/40 text-xs font-mono font-bold transition-all transform active:scale-95 cursor-pointer shadow-sm min-h-[44px]"
                >
                  +₹{amt}
                </button>
              ))}
            </div>
          </div>

          {/* List of Pocket Money Entries this Month */}
          <div>
            <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              {t.recentPocketMoney} ({pocketMoneyEntries.length})
            </h4>

            {pocketMoneyEntries.length === 0 ? (
              <div className="text-center py-6 px-4 rounded-xl border border-dashed border-slate-800 bg-slate-900/20 text-xs text-slate-400">
                {t.noPocketMoneyEntries}
              </div>
            ) : (
              <div className="space-y-2 max-h-56 overflow-y-auto custom-scrollbar pr-1">
                {pocketMoneyEntries.map((entry) => (
                  <div
                    key={entry.id}
                    className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-purple-950/60 border border-purple-800/80 flex items-center justify-center font-mono text-purple-300 font-bold shrink-0 text-xs">
                        {entry.dayOfMonth}
                      </div>
                      <div className="min-w-0">
                        <span className="font-semibold text-white block truncate">
                          {entry.title}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          Day {entry.dayOfMonth} · {entry.note || 'Pocket Money'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono font-bold text-purple-300 tabular-nums">
                        -{formatINR(entry.amount, false, hideBalances)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onTogglePaid(entry.id)}
                        className={`text-[10px] px-2.5 py-1.5 rounded font-medium flex items-center gap-1 transition-colors cursor-pointer min-h-[36px] ${
                          entry.isPaid
                            ? 'bg-emerald-950/70 text-emerald-300 border border-emerald-800'
                            : 'bg-slate-800 text-slate-400 border border-slate-700'
                        }`}
                        title={entry.isPaid ? 'Paid' : 'Pending'}
                      >
                        {entry.isPaid ? (
                          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                        ) : (
                          <Clock className="w-3 h-3 text-slate-400" />
                        )}
                        <span>{entry.isPaid ? t.markPaid : t.markPending}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
