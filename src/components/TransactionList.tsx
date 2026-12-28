import React, { useState } from 'react';
import { FinanceItem, Language } from '../types/finance';
import { formatINR, TemplateId } from '../utils/finance';
import { TRANSLATIONS, getCategoryLabel, getWeekdayName } from '../utils/translations';
import { Search, Plus, CheckCircle2, Clock, Edit2, Trash2, Tag, Sparkles, Repeat } from 'lucide-react';

interface TransactionListProps {
  items: FinanceItem[];
  onTogglePaid: (id: string) => void;
  onEditItem: (item: FinanceItem) => void;
  onDeleteItem: (id: string) => void;
  onOpenAddModal: () => void;
  onLoadTemplate?: (templateId: TemplateId) => void;
  language?: Language;
  hideBalances?: boolean;
}

export const TransactionList: React.FC<TransactionListProps> = ({
  items,
  onTogglePaid,
  onEditItem,
  onDeleteItem,
  onOpenAddModal,
  onLoadTemplate,
  language = 'en',
  hideBalances = false,
}) => {
  const t = TRANSLATIONS[language];
  const [filterTab, setFilterTab] = useState<'all' | 'recurring' | 'weekly' | 'income' | 'expense'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Filtering
  const filteredItems = items
    .filter((item) => {
      if (filterTab === 'recurring') return item.recurrence === 'recurring';
      if (filterTab === 'weekly') return item.recurrence === 'weekly';
      if (filterTab === 'income') return item.type === 'income';
      if (filterTab === 'expense') return item.type === 'expense' || item.type === 'emi';
      return true;
    })
    .filter((item) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      const catLabel = getCategoryLabel(item.category, language).toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        catLabel.includes(q) ||
        (item.note && item.note.toLowerCase().includes(q))
      );
    })
    .sort((a, b) => a.dayOfMonth - b.dayOfMonth);

  const totalMonthlyBills = items
    .filter((i) => i.type === 'expense' || i.type === 'emi')
    .reduce((sum, i) => sum + i.amount, 0);

  const totalMonthlyIncome = items
    .filter((i) => i.type === 'income')
    .reduce((sum, i) => sum + i.amount, 0);

  return (
    <div className="rounded-2xl glass-card border border-slate-700/60 p-5">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-sm font-semibold text-white">
            {t.scheduleManagerTitle}
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            {t.scheduleManagerSubtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAddModal}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-medium transition-colors cursor-pointer shadow-sm shadow-emerald-950 min-h-[44px]"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{t.addEntry}</span>
        </button>
      </div>

      {/* Tabs and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-4">
        {/* Tabs */}
        <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg p-0.5 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setFilterTab('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors cursor-pointer min-h-[36px] ${
              filterTab === 'all'
                ? 'bg-slate-800 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {t.allEntries} ({items.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterTab('weekly')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors cursor-pointer min-h-[36px] ${
              filterTab === 'weekly'
                ? 'bg-purple-900/60 text-purple-200 border border-purple-700 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {t.weeklyBadge}
          </button>
          <button
            type="button"
            onClick={() => setFilterTab('recurring')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors cursor-pointer min-h-[36px] ${
              filterTab === 'recurring'
                ? 'bg-slate-800 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {t.recurringFilter}
          </button>
          <button
            type="button"
            onClick={() => setFilterTab('income')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors cursor-pointer min-h-[36px] ${
              filterTab === 'income'
                ? 'bg-slate-800 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {t.inflowFilter}
          </button>
          <button
            type="button"
            onClick={() => setFilterTab('expense')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors cursor-pointer min-h-[36px] ${
              filterTab === 'expense'
                ? 'bg-slate-800 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {t.outflowFilter}
          </button>
        </div>

        {/* Search */}
        <div className="relative min-w-48">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full pl-8 pr-3 py-2 text-base sm:text-xs bg-slate-900 border border-slate-800 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 min-h-[44px]"
          />
        </div>
      </div>

      {/* Mini Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 p-2.5 rounded-xl bg-slate-900/60 border border-slate-800/80 mb-4 text-xs font-mono">
        <div>
          <span className="text-slate-400 block text-[10px] uppercase font-sans">{t.totalIncome}</span>
          <span className="text-emerald-400 font-semibold">+{formatINR(totalMonthlyIncome, false, hideBalances)}</span>
        </div>
        <div>
          <span className="text-slate-400 block text-[10px] uppercase font-sans">{t.totalCommitments}</span>
          <span className="text-rose-400 font-semibold">-{formatINR(totalMonthlyBills, false, hideBalances)}</span>
        </div>
        <div className="col-span-2 sm:col-span-1">
          <span className="text-slate-400 block text-[10px] uppercase font-sans">{t.netForecast}</span>
          <span className={totalMonthlyIncome >= totalMonthlyBills ? 'text-cyan-300 font-semibold' : 'text-amber-400 font-semibold'}>
            {formatINR(totalMonthlyIncome - totalMonthlyBills, false, hideBalances)}
          </span>
        </div>
      </div>

      {/* Entries List */}
      <div className="space-y-2">
        {filteredItems.length === 0 ? (
          <div className="text-center py-10 px-4 rounded-xl border border-dashed border-slate-800 bg-slate-900/20">
            <p className="text-xs text-slate-400 mb-3">{t.noEntriesFound}</p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={onOpenAddModal}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-xs font-medium text-white rounded-lg shadow-sm transition-colors cursor-pointer min-h-[44px]"
              >
                <Plus className="w-3.5 h-3.5" />
                {t.addFirstEntry}
              </button>
              {onLoadTemplate && (
                <button
                  type="button"
                  onClick={() => onLoadTemplate('salaried')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 rounded-lg border border-slate-700 transition-colors cursor-pointer min-h-[44px]"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  {t.loadSampleData}
                </button>
              )}
            </div>
          </div>
        ) : (
          filteredItems.map((item) => {
            const isIncome = item.type === 'income';
            const isWeekly = item.recurrence === 'weekly';
            const catLabel = getCategoryLabel(item.category, language);
            const weekdayShort = typeof item.dayOfWeek === 'number' ? getWeekdayName(item.dayOfWeek, language, true) : '';

            return (
              <div
                key={item.id}
                className="p-3 rounded-xl bg-slate-900/80 border border-slate-800/80 hover:border-slate-700 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                {/* Left zone: Day badge + title + category metadata */}
                <div className="flex items-start sm:items-center gap-3 min-w-0">
                  <div className={`shrink-0 w-11 h-11 rounded-lg border flex flex-col items-center justify-center font-mono ${
                    isWeekly
                      ? 'bg-purple-950/40 border-purple-800/80 text-purple-300'
                      : 'bg-slate-800 border-slate-700/80 text-white'
                  }`}>
                    <span className="text-[9px] uppercase text-slate-400 leading-none">
                      {isWeekly ? 'WEEK' : 'DAY'}
                    </span>
                    <span className="text-xs font-bold leading-tight mt-0.5">
                      {isWeekly ? weekdayShort : item.dayOfMonth}
                    </span>
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-sm text-white truncate">
                        {item.title}
                      </span>
                      {item.type === 'emi' && (
                        <span className="text-[10px] font-mono uppercase bg-amber-950/80 text-amber-300 border border-amber-800 px-1.5 py-0.2 rounded shrink-0">
                          EMI
                        </span>
                      )}
                      {isWeekly && (
                        <span className="text-[10px] font-mono uppercase bg-purple-950/80 text-purple-300 border border-purple-800 px-1.5 py-0.2 rounded shrink-0 flex items-center gap-1">
                          <Repeat className="w-2.5 h-2.5" />
                          {t.weeklyBadge} ({weekdayShort})
                        </span>
                      )}
                      {item.recurrence === 'recurring' && (
                        <span className="text-[10px] text-slate-400 border border-slate-700 px-1.5 py-0.2 rounded shrink-0 hidden sm:inline">
                          {t.monthlyRecurring}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 text-xs text-slate-400 mt-1">
                      <span className="flex items-center gap-1">
                        <Tag className="w-3 h-3 text-slate-500 shrink-0" />
                        <span className="truncate">{catLabel}</span>
                      </span>
                      {item.note && (
                        <>
                          <span className="hidden sm:inline">·</span>
                          <span className="italic text-slate-400 truncate hidden sm:inline">
                            {item.note}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right zone: Amount + Status toggle + Actions */}
                <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pt-2 sm:pt-0 border-t border-slate-800/60 sm:border-0">
                  <div
                    className={`text-sm md:text-base font-bold font-mono tabular-nums ${
                      isIncome ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {isIncome ? `+${formatINR(item.amount, false, hideBalances)}` : `-${formatINR(item.amount, false, hideBalances)}`}
                  </div>

                  {/* Paid / Pending Status Toggle */}
                  <button
                    type="button"
                    onClick={() => onTogglePaid(item.id)}
                    className={`text-[11px] px-2.5 py-1.5 rounded-lg font-medium flex items-center gap-1.5 transition-colors cursor-pointer min-h-[36px] ${
                      item.isPaid
                        ? 'bg-emerald-950/70 text-emerald-300 border border-emerald-800'
                        : 'bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-700'
                    }`}
                    title={item.isPaid ? t.markPending : t.markPaid}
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

                  {/* Edit & Delete Action Buttons */}
                  <div className="flex items-center gap-1 text-slate-400">
                    <button
                      type="button"
                      onClick={() => onEditItem(item)}
                      className="p-2 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
                      title={t.edit}
                      aria-label="Edit"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteItem(item.id)}
                      className="p-2 hover:text-rose-400 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
                      title="Delete Entry"
                      aria-label="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
