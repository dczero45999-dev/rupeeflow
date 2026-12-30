import React, { useState } from 'react';
import { FinancialMetrics, Language, UserSettings, FinanceItem } from '../types/finance';
import { formatINR } from '../utils/finance';
import { TRANSLATIONS } from '../utils/translations';
import { Coins, Sparkles, TrendingUp, AlertCircle, CheckCircle2 } from 'lucide-react';

interface CoinJarCardProps {
  metrics: FinancialMetrics;
  settings: UserSettings;
  items: FinanceItem[];
  language: Language;
  hideBalances: boolean;
  onUpdateSettings: (partial: Partial<UserSettings>) => void;
  onQuickSave100: () => void;
}

export const CoinJarCard: React.FC<CoinJarCardProps> = ({
  metrics,
  settings,
  items,
  language,
  hideBalances,
  onUpdateSettings,
  onQuickSave100,
}) => {
  const t = TRANSLATIONS[language];
  const [justSavedAnimation, setJustSavedAnimation] = useState(false);

  // Compute expenses logged today
  const currentDay = metrics.currentDay;
  const currentMonth = settings.selectedMonth;
  const currentYear = settings.selectedYear;

  const todayExpenses = items
    .filter((it) => {
      if (it.type !== 'expense' && it.type !== 'emi') return false;
      if (it.date) {
        const d = new Date(it.date);
        return (
          d.getDate() === currentDay &&
          d.getMonth() === currentMonth &&
          d.getFullYear() === currentYear
        );
      }
      return it.dayOfMonth === currentDay;
    })
    .reduce((sum, it) => sum + it.amount, 0);

  const initialDailySafe = Math.round(metrics.safeToSpendPerDay);
  const remainingToday = Math.max(0, initialDailySafe - todayExpenses);

  // Coin Fill % (0 to 100)
  let fillPct = 100;
  if (initialDailySafe > 0) {
    fillPct = Math.min(100, Math.max(0, (remainingToday / initialDailySafe) * 100));
  } else {
    fillPct = 0;
  }

  // Status
  let statusBadge = {
    label: t.onTrackStatus,
    color: 'text-emerald-400 bg-emerald-500/20 border-emerald-500/40',
    icon: CheckCircle2,
  };

  if (fillPct <= 0 || metrics.safeToSpendTotal <= 0) {
    statusBadge = {
      label: t.overLimitStatus,
      color: 'text-rose-400 bg-rose-500/20 border-rose-500/40',
      icon: AlertCircle,
    };
  } else if (fillPct < 40) {
    statusBadge = {
      label: t.carefulStatus,
      color: 'text-amber-400 bg-amber-500/20 border-amber-500/40',
      icon: AlertCircle,
    };
  }

  const StatusIcon = statusBadge.icon;
  const savedJarTotal = settings.dailySavingsJar ?? 1400;

  const handleSave100Click = () => {
    setJustSavedAnimation(true);
    onQuickSave100();
    setTimeout(() => {
      setJustSavedAnimation(false);
    }, 1200);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {/* 1. Today's Safe-to-Spend Coin Jar (Hero card spanning 2 cols on lg) */}
      <div className="lg:col-span-2 rounded-3xl p-5 sm:p-6 glass-card relative overflow-hidden border border-slate-800 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6">
        {/* Left Info Column */}
        <div className="space-y-3 z-10 w-full sm:w-auto text-left">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs uppercase font-mono font-bold tracking-wider text-slate-400 flex items-center gap-1.5">
              <Coins className="w-3.5 h-3.5 text-amber-400" />
              <span>{t.coinJarTitle}</span>
            </span>

            {/* Status Pill */}
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border ${statusBadge.color}`}
            >
              <StatusIcon className="w-3.5 h-3.5 shrink-0" />
              <span>{statusBadge.label}</span>
            </span>
          </div>

          <div>
            <div className="text-3xl sm:text-4xl lg:text-5xl font-black font-mono tracking-tight text-white flex items-baseline gap-1">
              <span>{formatINR(remainingToday, false, hideBalances)}</span>
              <span className="text-sm font-medium text-slate-400 font-sans">
                {language === 'ml' ? 'ഇന്ന് ബാക്കി' : 'left today'}
              </span>
            </div>

            <div className="flex items-center gap-4 mt-2 text-xs text-slate-300 font-mono">
              <div>
                <span className="text-slate-400">{t.todaySpent} </span>
                <span className="font-bold text-rose-300">
                  {formatINR(todayExpenses, false, hideBalances)}
                </span>
              </div>
              <span>·</span>
              <div>
                <span className="text-slate-400">Total safe pool: </span>
                <span className="font-bold text-emerald-400">
                  {formatINR(initialDailySafe, false, hideBalances)}
                </span>
              </div>
            </div>
          </div>

          {/* Fill percentage progress bar */}
          <div className="space-y-1 pt-1 max-w-sm">
            <div className="flex justify-between text-[11px] font-mono text-slate-400">
              <span>Jar Fill Level</span>
              <span className="font-bold text-white">{Math.round(fillPct)}%</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-slate-800/80 overflow-hidden border border-slate-700/50 p-0.5">
              <div
                className={`h-full rounded-full transition-all duration-700 ${
                  fillPct > 50
                    ? 'bg-gradient-to-r from-emerald-500 to-amber-400'
                    : fillPct > 20
                    ? 'bg-gradient-to-r from-amber-500 to-amber-400'
                    : 'bg-rose-500'
                }`}
                style={{ width: `${fillPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Right Side: Clean Inline SVG Glass Coin Jar */}
        <div className="relative shrink-0 flex items-center justify-center p-2">
          <svg
            viewBox="0 0 140 180"
            className="w-32 h-44 drop-shadow-[0_10px_25px_rgba(245,158,11,0.2)]"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              {/* Glass Gradient */}
              <linearGradient id="jarGlass" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.25" />
                <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.08" />
                <stop offset="100%" stopColor="#0f172a" stopOpacity="0.6" />
              </linearGradient>

              {/* Gold Coin Gradient */}
              <linearGradient id="goldCoin" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fef08a" />
                <stop offset="50%" stopColor="#eab308" />
                <stop offset="100%" stopColor="#b45309" />
              </linearGradient>

              {/* Cork Gradient */}
              <linearGradient id="corkLid" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#92400e" />
                <stop offset="50%" stopColor="#b45309" />
                <stop offset="100%" stopColor="#78350f" />
              </linearGradient>
            </defs>

            {/* Jar Neck & Rim */}
            <rect x="42" y="16" width="56" height="12" rx="4" fill="url(#corkLid)" />
            <rect x="36" y="24" width="68" height="8" rx="3" fill="#cbd5e1" fillOpacity="0.4" />

            {/* Glass Jar Body */}
            <path
              d="M 38 32 C 38 32, 20 45, 18 80 C 16 115, 18 150, 26 162 C 32 170, 48 172, 70 172 C 92 172, 108 170, 114 162 C 122 150, 124 115, 122 80 C 120 45, 102 32, 102 32 Z"
              fill="url(#jarGlass)"
              stroke="#94a3b8"
              strokeWidth="2"
              strokeOpacity="0.5"
            />

            {/* Inner Glass Highlights */}
            <path
              d="M 24 75 C 22 105, 24 140, 30 155"
              stroke="#ffffff"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeOpacity="0.4"
            />

            {/* Gold Coins Stack (Dynamic based on fillPct) */}
            <g
              className="transition-transform duration-700 ease-out"
              style={{
                transform: `scaleY(${Math.max(0.1, fillPct / 100)})`,
                transformOrigin: '70px 165px',
              }}
            >
              {/* Bottom Layer of Coins */}
              <ellipse cx="70" cy="158" rx="36" ry="10" fill="url(#goldCoin)" />
              <ellipse cx="50" cy="153" rx="20" ry="7" fill="url(#goldCoin)" />
              <ellipse cx="90" cy="153" rx="20" ry="7" fill="url(#goldCoin)" />

              {/* Middle Layer */}
              <ellipse cx="70" cy="144" rx="34" ry="9" fill="url(#goldCoin)" />
              <ellipse cx="46" cy="138" rx="22" ry="7" fill="url(#goldCoin)" />
              <ellipse cx="94" cy="138" rx="22" ry="7" fill="url(#goldCoin)" />

              {/* Higher Layer */}
              <ellipse cx="70" cy="128" rx="32" ry="9" fill="url(#goldCoin)" />
              <ellipse cx="48" cy="120" rx="20" ry="7" fill="url(#goldCoin)" />
              <ellipse cx="92" cy="120" rx="20" ry="7" fill="url(#goldCoin)" />

              {/* Top Layer */}
              <ellipse cx="70" cy="110" rx="28" ry="8" fill="url(#goldCoin)" />
              <ellipse cx="52" cy="100" rx="18" ry="6" fill="url(#goldCoin)" />
              <ellipse cx="88" cy="100" rx="18" ry="6" fill="url(#goldCoin)" />
              <ellipse cx="70" cy="92" rx="22" ry="7" fill="url(#goldCoin)" />

              {/* ₹ Symbol stamped on face coin */}
              <text
                x="70"
                y="114"
                textAnchor="middle"
                fontSize="12"
                fontWeight="bold"
                fill="#78350f"
                opacity="0.8"
              >
                ₹
              </text>
            </g>

            {/* Empty Watermark when 0 */}
            {fillPct <= 0 && (
              <text
                x="70"
                y="110"
                textAnchor="middle"
                fontSize="12"
                fontWeight="bold"
                fill="#f43f5e"
              >
                Empty
              </text>
            )}
          </svg>
        </div>
      </div>

      {/* 2. Dedicated "+₹100 Daily Quick-Save Jar" Card */}
      <div className="rounded-3xl p-5 sm:p-6 glass-card border border-amber-500/30 relative overflow-hidden shadow-xl flex flex-col justify-between">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase font-mono font-bold tracking-wider text-amber-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>{t.quickSaveJarTitle}</span>
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold border border-amber-500/40">
              Daily Habit
            </span>
          </div>

          <div>
            <div className="text-3xl font-extrabold font-mono text-amber-300">
              {formatINR(savedJarTotal, false, hideBalances)}
            </div>
            <p className="text-xs text-slate-300/90 mt-1">
              {t.quickSaveJarSubtitle}
            </p>
          </div>
        </div>

        {/* Action Button */}
        <div className="mt-4 pt-3 border-t border-slate-800/80">
          <button
            type="button"
            onClick={handleSave100Click}
            className={`w-full py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg min-h-[44px] ${
              justSavedAnimation
                ? 'bg-amber-400 text-slate-950 scale-105 shadow-amber-500/50'
                : 'bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 shadow-amber-950/60'
            }`}
          >
            <Coins className={`w-4 h-4 ${justSavedAnimation ? 'animate-bounce' : ''}`} />
            <span>{t.quickSaveJarBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
