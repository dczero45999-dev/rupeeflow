import React, { useState } from 'react';
import { FinanceItem, FinancialMetrics, Language, UserSettings } from '../types/finance';
import { calculateCategoryBreakdown, formatINR } from '../utils/finance';
import { TRANSLATIONS, getCategoryLabel, getCategoryColor } from '../utils/translations';
import { BarChart3, PieChart as PieIcon, TrendingUp, TrendingDown } from 'lucide-react';

interface VisualOverviewGraphProps {
  metrics: FinancialMetrics;
  items: FinanceItem[];
  settings: UserSettings;
  language: Language;
}

export const VisualOverviewGraph: React.FC<VisualOverviewGraphProps> = ({
  metrics,
  items,
  settings,
  language,
}) => {
  const t = TRANSLATIONS[language];
  const [activeChart, setActiveChart] = useState<'comparison' | 'donut'>('comparison');
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);
  const hideBalances = Boolean(settings.hideBalances);

  const { breakdown, totalExpense } = calculateCategoryBreakdown(
    items,
    settings.selectedYear,
    settings.selectedMonth
  );

  const totalIncome = metrics.totalInflowsMonth;
  const netCashFlow = totalIncome - totalExpense;
  const isSurplus = netCashFlow >= 0;

  // Bar scale calculation
  const maxBarValue = Math.max(totalIncome, totalExpense, 1);
  const incomeBarHeight = Math.round((totalIncome / maxBarValue) * 140);
  const expenseBarHeight = Math.round((totalExpense / maxBarValue) * 140);

  // Donut chart calculations: top 5 categories + others
  const topCategories = breakdown.slice(0, 5);
  const otherTotal = breakdown.slice(5).reduce((acc, cur) => acc + cur.total, 0);

  const chartSegments = [...topCategories];
  if (otherTotal > 0) {
    chartSegments.push({
      category: 'Other',
      total: otherTotal,
      percentage: totalExpense > 0 ? (otherTotal / totalExpense) * 100 : 0,
      count: breakdown.slice(5).reduce((acc, cur) => acc + cur.count, 0),
    });
  }

  // Calculate SVG arc paths for donut
  // SVG viewBox: 0 0 200 200, center (100, 100), radius 70, stroke-width 24
  let cumulativeAngle = 0;
  const radius = 64;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="rounded-2xl glass-card border border-slate-700/60 p-5 md:p-6 shadow-xl">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <BarChart3 className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">
              {t.visualGraphTitle}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {t.visualGraphSubtitle}
            </p>
          </div>
        </div>

        {/* Chart View Toggle */}
        <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg p-0.5">
          <button
            type="button"
            onClick={() => setActiveChart('comparison')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeChart === 'comparison'
                ? 'bg-slate-800 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5 text-emerald-400" />
            <span>{t.incomeVsOutflow}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveChart('donut')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeChart === 'donut'
                ? 'bg-slate-800 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <PieIcon className="w-3.5 h-3.5 text-amber-400" />
            <span>{t.spendingDistribution}</span>
          </button>
        </div>
      </div>

      {/* VIEW 1: Income vs Outflow Bar Chart */}
      {activeChart === 'comparison' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex flex-col sm:flex-row items-center justify-around gap-6">
            {/* SVG Visual Bars */}
            <div className="w-full sm:w-1/2 flex items-end justify-center gap-8 h-48 pb-6 border-b sm:border-b-0 sm:border-r border-slate-800">
              {/* Income Bar */}
              <div className="flex flex-col items-center gap-2 group cursor-pointer">
                <span className="text-[11px] font-mono font-bold text-emerald-400 group-hover:scale-110 transition-transform">
                  {formatINR(totalIncome, false, hideBalances)}
                </span>
                <div className="w-14 sm:w-16 bg-slate-950 rounded-t-xl h-36 flex items-end justify-center p-1 border border-slate-800">
                  <div
                    className="w-full bg-gradient-to-t from-emerald-600 to-emerald-400 rounded-t-lg transition-all duration-700 ease-out shadow-lg shadow-emerald-950/60"
                    style={{ height: `${Math.max(10, incomeBarHeight)}px` }}
                  />
                </div>
                <span className="text-xs font-medium text-slate-300">
                  {t.inflows}
                </span>
              </div>

              {/* Expense Bar */}
              <div className="flex flex-col items-center gap-2 group cursor-pointer">
                <span className="text-[11px] font-mono font-bold text-rose-400 group-hover:scale-110 transition-transform">
                  {formatINR(totalExpense, false, hideBalances)}
                </span>
                <div className="w-14 sm:w-16 bg-slate-950 rounded-t-xl h-36 flex items-end justify-center p-1 border border-slate-800">
                  <div
                    className="w-full bg-gradient-to-t from-rose-600 to-rose-400 rounded-t-lg transition-all duration-700 ease-out shadow-lg shadow-rose-950/60"
                    style={{ height: `${Math.max(10, expenseBarHeight)}px` }}
                  />
                </div>
                <span className="text-xs font-medium text-slate-300">
                  {t.outflows}
                </span>
              </div>
            </div>

            {/* Net Trajectory Summary Box */}
            <div className="w-full sm:w-1/2 flex flex-col justify-center space-y-3 px-2">
              <div className="text-xs text-slate-400 uppercase tracking-wider font-semibold">
                {t.netSurplusDeficit}
              </div>

              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-lg ${
                    isSurplus
                      ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                      : 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                  }`}
                >
                  {isSurplus ? (
                    <TrendingUp className="w-5 h-5" />
                  ) : (
                    <TrendingDown className="w-5 h-5" />
                  )}
                </div>

                <div>
                  <div
                    className={`text-xl sm:text-2xl font-bold font-mono ${
                      isSurplus ? 'text-emerald-300' : 'text-rose-300'
                    }`}
                  >
                    {isSurplus ? '+' : ''}
                    {formatINR(netCashFlow, false, hideBalances)}
                  </div>
                  <div className="text-xs text-slate-400">
                    {isSurplus ? t.surplus : t.deficit} ({totalIncome > 0 ? Math.round((Math.abs(netCashFlow) / totalIncome) * 100) : 0}% of income)
                  </div>
                </div>
              </div>

              <div className="pt-2 text-xs text-slate-400 leading-relaxed border-t border-slate-800/80">
                {isSurplus
                  ? language === 'ml'
                    ? 'ഈ മാസം ചെലവുകളേക്കാൾ വരുമാനം കൂടുതലാണ്. മിച്ചമുള്ള തുക സേവിങ്സ് അക്കൗണ്ടിലേക്ക് മാറ്റാം.'
                    : 'Scheduled income covers all scheduled monthly outflows with healthy surplus room.'
                  : language === 'ml'
                    ? 'ശ്രദ്ധിക്കുക: ഈ മാസം വരുമാനത്തേക്കാൾ ചെലവുകൾ കൂടുതലാണ്! വാട്ട്-ഇഫ് സിമുലേറ്റർ ഉപയോഗിച്ച് ചെലവുകൾ ക്രമീകരിക്കുക.'
                    : 'Caution: Outflows exceed monthly inflows. Adjust non-essential expenses or draw from bank reserves.'}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: Category Spending Donut Chart */}
      {activeChart === 'donut' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex flex-col md:flex-row items-center justify-around gap-6">
            {/* SVG Donut */}
            <div className="relative flex items-center justify-center shrink-0 w-48 h-48">
              <svg className="w-44 h-44 -rotate-90 transform" viewBox="0 0 160 160">
                {/* Background Ring */}
                <circle
                  cx="80"
                  cy="80"
                  r={radius}
                  fill="transparent"
                  stroke="#1e293b"
                  strokeWidth="20"
                />

                {/* Donut Slices */}
                {chartSegments.map((seg, idx) => {
                  const strokeDasharray = `${(seg.percentage / 100) * circumference} ${circumference}`;
                  const strokeDashoffset = -((cumulativeAngle / 100) * circumference);
                  cumulativeAngle += seg.percentage;
                  const color = getCategoryColor(seg.category as any);
                  const isHovered = hoveredCategory === seg.category;

                  return (
                    <circle
                      key={idx}
                      cx="80"
                      cy="80"
                      r={radius}
                      fill="transparent"
                      stroke={color}
                      strokeWidth={isHovered ? 24 : 20}
                      strokeDasharray={strokeDasharray}
                      strokeDashoffset={strokeDashoffset}
                      className="transition-all duration-300 cursor-pointer"
                      onMouseEnter={() => setHoveredCategory(seg.category)}
                      onMouseLeave={() => setHoveredCategory(null)}
                    />
                  );
                })}
              </svg>

              {/* Center Label */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-2">
                <span className="text-[10px] text-slate-400 uppercase font-sans">
                  {t.totalOutflow}
                </span>
                <span className="text-sm font-bold font-mono text-white">
                  {formatINR(totalExpense, false, hideBalances)}
                </span>
              </div>
            </div>

            {/* Category Legend & Details */}
            <div className="w-full md:w-1/2 space-y-2">
              <span className="text-xs font-semibold text-slate-300 block mb-2 uppercase tracking-wider">
                {t.topCategory}
              </span>

              {chartSegments.map((seg) => {
                const color = getCategoryColor(seg.category as any);
                const label = getCategoryLabel(seg.category as any, language);
                const isHovered = hoveredCategory === seg.category;

                return (
                  <div
                    key={seg.category}
                    onMouseEnter={() => setHoveredCategory(seg.category)}
                    onMouseLeave={() => setHoveredCategory(null)}
                    className={`flex items-center justify-between text-xs p-2 rounded-lg transition-colors cursor-pointer ${
                      isHovered ? 'bg-slate-800' : 'hover:bg-slate-900/60'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: color }}
                      />
                      <span className="text-slate-200 font-medium truncate">
                        {label}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 font-mono">
                      <span className="font-bold text-white">
                        {formatINR(seg.total, false, hideBalances)}
                      </span>
                      <span className="text-slate-400 text-[11px] w-10 text-right">
                        {Math.round(seg.percentage)}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
