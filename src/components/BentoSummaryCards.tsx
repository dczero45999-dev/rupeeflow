import React, { useState, useRef } from 'react';
import { FinancialMetrics, Language, UserSettings } from '../types/finance';
import { formatINR } from '../utils/finance';
import { TRANSLATIONS } from '../utils/translations';
import {
  Wallet,
  TrendingUp,
  Hourglass,
  Edit3,
  Check,
  X,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  CalendarCheck,
} from 'lucide-react';

interface BentoSummaryCardsProps {
  metrics: FinancialMetrics;
  settings: UserSettings;
  onUpdateBalance: (newBalance: number) => void;
  onSelectDay?: (day: number) => void;
  language?: Language;
}

export const BentoSummaryCards: React.FC<BentoSummaryCardsProps> = ({
  metrics,
  settings,
  onUpdateBalance,
  onSelectDay,
  language = 'en',
}) => {
  const t = TRANSLATIONS[language];
  const hideBalances = Boolean(settings.hideBalances);

  // Inline balance edit state
  const [isEditingBalance, setIsEditingBalance] = useState(false);
  const [balanceInput, setBalanceInput] = useState(settings.currentBalance.toString());

  // Interactive SVG chart scrub state
  const [hoveredPointIndex, setHoveredPointIndex] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const handleSaveBalance = () => {
    const val = parseFloat(balanceInput);
    if (!isNaN(val) && val >= 0) {
      onUpdateBalance(val);
    }
    setIsEditingBalance(false);
  };

  const handleQuickAdjust = (delta: number) => {
    const next = Math.max(0, settings.currentBalance + delta);
    onUpdateBalance(next);
    setBalanceInput(next.toString());
  };

  // SVG Chart Calculations
  const points = metrics.forecastPoints;
  const chartWidth = 720;
  const chartHeight = 200;
  const paddingX = 40;
  const paddingY = 30;

  const minVal = Math.min(...points.map((p) => p.closingBalance), settings.monthlySavingsGoal, 0);
  const maxVal = Math.max(...points.map((p) => p.closingBalance), settings.currentBalance, 100000);
  const range = maxVal - minVal || 1;

  const getX = (index: number) => {
    if (points.length <= 1) return paddingX;
    return paddingX + (index / (points.length - 1)) * (chartWidth - paddingX * 2);
  };

  const getY = (val: number) => {
    const norm = (val - minVal) / range;
    return chartHeight - paddingY - norm * (chartHeight - paddingY * 2);
  };

  // Build SVG Path
  const pathD = points
    .map((p, idx) => {
      const x = getX(idx);
      const y = getY(p.closingBalance);
      return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');

  const areaD = `${pathD} L ${getX(points.length - 1)} ${chartHeight - paddingY} L ${getX(0)} ${chartHeight - paddingY} Z`;

  // Savings goal line Y
  const savingsGoalY = getY(settings.monthlySavingsGoal);

  // Handle Chart Scrubbing
  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!svgRef.current || points.length === 0) return;
    const rect = svgRef.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const svgX = (mouseX / rect.width) * chartWidth;

    let closestIdx = 0;
    let minDist = Infinity;
    points.forEach((_, idx) => {
      const ptX = getX(idx);
      const dist = Math.abs(ptX - svgX);
      if (dist < minDist) {
        minDist = dist;
        closestIdx = idx;
      }
    });
    setHoveredPointIndex(closestIdx);
  };

  const activePoint = hoveredPointIndex !== null ? points[hoveredPointIndex] : null;
  const netMonthDiff = metrics.projectedMonthEndBalance - settings.currentBalance;
  const payday = metrics.weeklyPayday;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* 1. Current Balance Bento Card */}
      <div className="rounded-2xl glass-card glass-card-hover border border-slate-700/60 p-5 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="font-semibold uppercase tracking-wider flex items-center gap-1.5">
              <Wallet className="w-4 h-4 text-emerald-400" />
              {t.currentBalance}
            </span>
            {!isEditingBalance && (
              <button
                type="button"
                onClick={() => {
                  setBalanceInput(settings.currentBalance.toString());
                  setIsEditingBalance(true);
                }}
                className="text-slate-400 hover:text-white flex items-center gap-1 text-[11px] cursor-pointer min-h-[36px]"
                title={t.edit}
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>{t.edit}</span>
              </button>
            )}
          </div>

          {isEditingBalance ? (
            <div className="space-y-2 my-2">
              <div className="flex items-center gap-1">
                <span className="text-slate-400 font-mono text-lg">₹</span>
                <input
                  type="number"
                  value={balanceInput}
                  onChange={(e) => setBalanceInput(e.target.value)}
                  className="w-full px-2.5 py-1 text-xl font-bold bg-slate-900 border border-emerald-500 rounded text-white font-mono focus:outline-none min-h-[44px]"
                  autoFocus
                />
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSaveBalance}
                  className="flex items-center gap-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-xs font-medium cursor-pointer min-h-[36px]"
                >
                  <Check className="w-3.5 h-3.5" /> {t.save}
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditingBalance(false)}
                  className="flex items-center gap-1 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-xs font-medium cursor-pointer min-h-[36px]"
                >
                  <X className="w-3.5 h-3.5" /> {t.cancel}
                </button>
              </div>
            </div>
          ) : (
            <div
              onClick={() => {
                setBalanceInput(settings.currentBalance.toString());
                setIsEditingBalance(true);
              }}
              className="cursor-pointer group py-1"
            >
              <div className="text-2xl lg:text-3xl font-bold text-white font-mono tabular-nums tracking-tight group-hover:text-emerald-300 transition-colors">
                {formatINR(settings.currentBalance, false, hideBalances)}
              </div>
              <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
                <span>{t.verifiedLiveBalance}</span>
              </div>
            </div>
          )}
        </div>

        {/* Quick Delta Adjusters */}
        <div className="pt-3 mt-3 border-t border-slate-800/80 flex items-center gap-1.5 flex-wrap">
          <span className="text-[11px] text-slate-400">{t.quickAdjust}</span>
          <button
            type="button"
            onClick={() => handleQuickAdjust(1000)}
            className="px-2.5 py-1 bg-slate-800 hover:bg-emerald-950/60 hover:text-emerald-300 border border-slate-700/60 rounded text-[11px] font-mono text-slate-300 transition-colors cursor-pointer min-h-[36px]"
          >
            +₹1k
          </button>
          <button
            type="button"
            onClick={() => handleQuickAdjust(5000)}
            className="px-2.5 py-1 bg-slate-800 hover:bg-emerald-950/60 hover:text-emerald-300 border border-slate-700/60 rounded text-[11px] font-mono text-slate-300 transition-colors cursor-pointer min-h-[36px]"
          >
            +₹5k
          </button>
          <button
            type="button"
            onClick={() => handleQuickAdjust(-1000)}
            className="px-2.5 py-1 bg-slate-800 hover:bg-rose-950/60 hover:text-rose-300 border border-slate-700/60 rounded text-[11px] font-mono text-slate-300 transition-colors cursor-pointer min-h-[36px]"
          >
            -₹1k
          </button>
          <button
            type="button"
            onClick={() => handleQuickAdjust(-5000)}
            className="px-2.5 py-1 bg-slate-800 hover:bg-rose-950/60 hover:text-rose-300 border border-slate-700/60 rounded text-[11px] font-mono text-slate-300 transition-colors cursor-pointer min-h-[36px]"
          >
            -₹5k
          </button>
        </div>
      </div>

      {/* 2. Projected Month-End Balance Bento Card + Weekly Payday Countdown */}
      <div className="rounded-2xl glass-card glass-card-hover border border-slate-700/60 p-5 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="font-semibold uppercase tracking-wider flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-cyan-400" />
              {t.projectedMonthEnd}
            </span>
            <span className="text-[11px] text-slate-400 font-mono">Day {metrics.daysInMonth}</span>
          </div>

          <div className="text-2xl lg:text-3xl font-bold text-white font-mono tabular-nums tracking-tight">
            {formatINR(metrics.projectedMonthEndBalance, false, hideBalances)}
          </div>

          <div className="flex items-center gap-1.5 mt-1.5 text-xs font-medium">
            {netMonthDiff >= 0 ? (
              <span className="text-emerald-400 flex items-center gap-0.5">
                <ArrowUpRight className="w-3.5 h-3.5" />
                +{formatINR(netMonthDiff, false, hideBalances)} {t.netSurplus}
              </span>
            ) : (
              <span className="text-rose-400 flex items-center gap-0.5">
                <ArrowDownRight className="w-3.5 h-3.5" />
                {formatINR(netMonthDiff, false, hideBalances)} {t.netOutflow}
              </span>
            )}
            <span className="text-slate-500">{t.vsNow}</span>
          </div>
        </div>

        {/* Weekly Payday Indicator or Inflow/Outflow Split */}
        <div className="pt-3 mt-3 border-t border-slate-800/80">
          {payday.enabled ? (
            <div className="p-2 rounded-lg bg-emerald-950/40 border border-emerald-500/30 flex items-center justify-between text-xs">
              <div className="flex items-center gap-1.5 text-emerald-300">
                <CalendarCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span className="font-medium">{t.weeklyPayday}:</span>
              </div>
              <div className="font-mono font-bold text-emerald-400">
                +{formatINR(payday.amount, false, hideBalances)} ({payday.daysUntilNext === 0 ? t.paydayToday : t.inDays.replace('{days}', payday.daysUntilNext.toString())})
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div>
                <span className="text-slate-400 block">{t.futureInflows}</span>
                <span className="text-emerald-400 font-mono font-semibold">
                  +{formatINR(metrics.upcomingInflowsMonth, false, hideBalances)}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">{t.pendingBills}</span>
                <span className="text-rose-400 font-mono font-semibold">
                  -{formatINR(metrics.upcomingBillsMonth, false, hideBalances)}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 3. Cash Flow Runway Bento Card */}
      <div className="rounded-2xl glass-card glass-card-hover border border-slate-700/60 p-5 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="font-semibold uppercase tracking-wider flex items-center gap-1.5">
              <Hourglass className="w-4 h-4 text-amber-400" />
              {t.cashFlowRunway}
            </span>
            <span className="text-[11px] text-slate-400">{t.zeroIncomeMode}</span>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-2xl lg:text-3xl font-bold text-white font-mono tabular-nums tracking-tight">
              {metrics.runwayDays > 365 ? '365+' : metrics.runwayDays}
            </span>
            <span className="text-sm font-medium text-slate-400">{t.days}</span>
          </div>

          <div className="text-xs text-slate-300 mt-1.5">
            {metrics.runwayDays >= 60 ? (
              <span className="text-emerald-400 font-medium">{t.runwayHigh}</span>
            ) : metrics.runwayDays >= 30 ? (
              <span className="text-amber-400 font-medium">{t.runwayMed}</span>
            ) : (
              <span className="text-rose-400 font-medium">{t.runwayLow}</span>
            )}
          </div>
        </div>

        <div className="pt-3 mt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
          <span className="text-slate-400">{t.avgDailyBurn}</span>
          <span className="font-mono text-slate-300 font-semibold">
            {formatINR(metrics.averageDailyBurn, false, hideBalances)} / day
          </span>
        </div>
      </div>

      {/* 4. Full Width Interactive Inline SVG Cash Flow Curve */}
      <div className="md:col-span-3 rounded-2xl glass-card border border-slate-700/60 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-semibold text-white">
              {t.curveTitle}
            </h3>
            <span className="text-xs text-slate-400 hidden sm:inline">
              {t.curveSubtitle}
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-0.5 bg-emerald-400 inline-block" />
              <span className="text-slate-400">
                {t.peak}: <strong className="text-emerald-300">{formatINR(metrics.highestBalance.amount, false, hideBalances)}</strong> (Day {metrics.highestBalance.day})
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-0.5 bg-amber-400 inline-block" />
              <span className="text-slate-400">
                {t.low}: <strong className="text-amber-300">{formatINR(metrics.lowestBalance.amount, false, hideBalances)}</strong> (Day {metrics.lowestBalance.day})
              </span>
            </div>
          </div>
        </div>

        {/* SVG Container */}
        <div className="relative w-full overflow-hidden">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${chartWidth} ${chartHeight}`}
            className="w-full h-44 sm:h-52 cursor-crosshair overflow-visible"
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setHoveredPointIndex(null)}
            onClick={() => {
              if (activePoint && onSelectDay) {
                onSelectDay(activePoint.day);
              }
            }}
          >
            <defs>
              <linearGradient id="balanceGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity="0.35" />
                <stop offset="60%" stopColor="#0ea5e9" stopOpacity="0.1" />
                <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
              </linearGradient>

              <linearGradient id="lineStroke" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#10b981" />
                <stop offset="50%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#10b981" />
              </linearGradient>
            </defs>

            {/* Horizontal Grid line for Savings Goal */}
            <line
              x1={paddingX}
              y1={savingsGoalY}
              x2={chartWidth - paddingX}
              y2={savingsGoalY}
              stroke="#f59e0b"
              strokeDasharray="4 4"
              strokeWidth="1.2"
              strokeOpacity="0.6"
            />
            <text
              x={chartWidth - paddingX}
              y={savingsGoalY - 5}
              fill="#f59e0b"
              fontSize="9"
              textAnchor="end"
              fontFamily="monospace"
              opacity="0.8"
            >
              {t.savingsCushion} ({formatINR(settings.monthlySavingsGoal, false, hideBalances)})
            </text>

            {/* Area Fill */}
            <path d={areaD} fill="url(#balanceGradient)" />

            {/* Main Forecast Line */}
            <path
              d={pathD}
              fill="none"
              stroke="url(#lineStroke)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Data Points */}
            {points.map((pt, idx) => {
              const x = getX(idx);
              const y = getY(pt.closingBalance);
              const isToday = pt.isToday;
              const hasActivity = pt.items.length > 0;

              return (
                <g key={pt.day}>
                  {isToday && (
                    <circle
                      cx={x}
                      cy={y}
                      r="6"
                      fill="#38bdf8"
                      fillOpacity="0.3"
                      className="animate-ping"
                    />
                  )}
                  {hasActivity && (
                    <circle
                      cx={x}
                      cy={y}
                      r={isToday ? 4.5 : 3}
                      fill={isToday ? '#38bdf8' : pt.inflows > 0 ? '#10b981' : '#f43f5e'}
                      stroke="#0f172a"
                      strokeWidth="1.5"
                    />
                  )}
                </g>
              );
            })}

            {/* Hover Scrub Indicator */}
            {activePoint && (
              <g>
                <line
                  x1={getX(hoveredPointIndex!)}
                  y1={paddingY}
                  x2={getX(hoveredPointIndex!)}
                  y2={chartHeight - paddingY}
                  stroke="#38bdf8"
                  strokeWidth="1.5"
                  strokeDasharray="2 2"
                />
                <circle
                  cx={getX(hoveredPointIndex!)}
                  cy={getY(activePoint.closingBalance)}
                  r="5"
                  fill="#ffffff"
                  stroke="#0284c7"
                  strokeWidth="2"
                />
              </g>
            )}

            {/* X-Axis Day Numbers */}
            {[1, 5, 10, 15, 20, 25, points.length].map((d) => {
              const idx = d - 1;
              if (idx >= points.length) return null;
              return (
                <text
                  key={d}
                  x={getX(idx)}
                  y={chartHeight - 10}
                  fill="#64748b"
                  fontSize="10"
                  textAnchor="middle"
                  fontFamily="monospace"
                >
                  D{d}
                </text>
              );
            })}
          </svg>

          {/* Scrub Tooltip Overlay */}
          {activePoint && (
            <div
              className="absolute top-2 pointer-events-none rounded-lg glass-card border border-slate-700 p-2.5 shadow-xl text-xs z-10 font-mono transition-transform"
              style={{
                left: `${Math.min(
                  80,
                  Math.max(10, ((hoveredPointIndex ?? 0) / points.length) * 100)
                )}%`,
                transform: 'translateX(-50%)',
              }}
            >
              <div className="font-semibold text-white flex items-center justify-between gap-3">
                <span>
                  Day {activePoint.day} ({activePoint.dayOfWeek})
                </span>
                {activePoint.isToday && (
                  <span className="text-[10px] text-cyan-400 font-bold bg-cyan-950/70 px-1.5 py-0.2 rounded border border-cyan-800">
                    {t.today}
                  </span>
                )}
              </div>
              <div className="text-emerald-400 font-bold text-sm mt-0.5">
                Balance: {formatINR(activePoint.closingBalance, false, hideBalances)}
              </div>
              {activePoint.inflows > 0 && (
                <div className="text-emerald-300 text-[11px]">
                  + Inflow: {formatINR(activePoint.inflows, false, hideBalances)}
                </div>
              )}
              {activePoint.outflows > 0 && (
                <div className="text-rose-400 text-[11px]">
                  - Outflow: {formatINR(activePoint.outflows, false, hideBalances)}
                </div>
              )}
              {activePoint.items.length > 0 && (
                <div className="text-slate-400 text-[10px] mt-1 pt-1 border-t border-slate-800">
                  {activePoint.items.length} {activePoint.items.length > 1 ? 'entries' : 'entry'}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
          <span>{t.curveTip}</span>
          <span className="hidden sm:inline font-mono">
            Low: Day {metrics.lowestBalance.day} ({formatINR(metrics.lowestBalance.amount, false, hideBalances)})
          </span>
        </div>
      </div>
    </div>
  );
};
