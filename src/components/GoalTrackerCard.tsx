import React, { useState } from 'react';
import { FinancialGoal, FinancialMetrics, Language } from '../types/finance';
import { formatINR } from '../utils/finance';
import { TRANSLATIONS } from '../utils/translations';
import {
  Target,
  Calendar,
  Coffee,
  Coins,
  Bike,
  Compass,
  Home,
  Clock,
  ArrowRight,
  Calculator,
  Plus,
} from 'lucide-react';

interface GoalTrackerCardProps {
  goals: FinancialGoal[];
  metrics: FinancialMetrics;
  language: Language;
  hideBalances: boolean;
  onUpdateGoals: (goals: FinancialGoal[]) => void;
}

export const GoalTrackerCard: React.FC<GoalTrackerCardProps> = ({
  goals,
  metrics,
  language,
  hideBalances,
  onUpdateGoals,
}) => {
  const t = TRANSLATIONS[language];

  const [selectedGoalId, setSelectedGoalId] = useState<string>(goals[0]?.id || 'goal-gold');
  const [selectedTimeframe, setSelectedTimeframe] = useState<number>(6); // 6 months
  const [testSpendAmount, setTestSpendAmount] = useState<number>(540); // default Swiggy

  const activeGoal = goals.find((g) => g.id === selectedGoalId) || goals[0];

  const targetAmount = activeGoal?.targetAmount || 58000;
  const savedAmount = activeGoal?.savedAmount || 24000;
  const remainingAmount = Math.max(0, targetAmount - savedAmount);
  const progressPercent = Math.min(100, Math.round((savedAmount / (targetAmount || 1)) * 100));

  // Timeframe calculation
  const totalDaysInTimeframe = selectedTimeframe * 30.4;
  const dailySavingsNeeded = Math.round(remainingAmount / (totalDaysInTimeframe || 1));

  // Exact Goal Reach Date
  const targetDate = new Date();
  targetDate.setDate(targetDate.getDate() + Math.round(totalDaysInTimeframe));
  const targetDateFormatted = targetDate.toLocaleDateString(language === 'ml' ? 'ml-IN' : 'en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  // Impulse "Before You Buy" spend delay impact
  const dailyRate = Math.max(100, dailySavingsNeeded);
  const daysDelayed = Math.round(testSpendAmount / dailyRate);

  const delayedDate = new Date(targetDate);
  delayedDate.setDate(delayedDate.getDate() + daysDelayed);
  const delayedDateFormatted = delayedDate.toLocaleDateString(
    language === 'ml' ? 'ml-IN' : 'en-US',
    { month: 'short', day: 'numeric', year: 'numeric' }
  );

  const presetImpulseItems = [
    { label: 'Chai', labelMl: 'ചായ', amount: 60 },
    { label: 'Swiggy', labelMl: 'സ്വിഗ്ഗി', amount: 540 },
    { label: 'Movie', labelMl: 'സിനിമ', amount: 900 },
    { label: 'Shoes', labelMl: 'ഷൂസ്', amount: 2499 },
    { label: 'Phone', labelMl: 'ഫോൺ', amount: 18000 },
  ];

  return (
    <div className="space-y-4">
      {/* 1. Main Goal Card */}
      <div className="rounded-3xl p-5 sm:p-6 glass-card border border-slate-800 shadow-xl space-y-5">
        {/* Header & Goal Selector Chips */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase font-mono font-bold tracking-wider text-emerald-400 flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-emerald-400" />
                <span>{t.myGoalTitle}</span>
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/40 font-mono">
                {progressPercent}% Saved
              </span>
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-white">
              {language === 'ml' ? activeGoal?.titleMl : activeGoal?.title}
            </h3>
          </div>

          {/* Goal Selector Switcher */}
          <div className="flex flex-wrap items-center gap-1.5">
            {goals.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setSelectedGoalId(g.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  selectedGoalId === g.id
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-slate-800/80 hover:bg-slate-800 text-slate-300 border border-slate-700/60'
                }`}
              >
                {language === 'ml' ? g.titleMl : g.title}
              </button>
            ))}
          </div>
        </div>

        {/* Target Amount Progress */}
        <div className="space-y-2">
          <div className="flex items-baseline justify-between">
            <div className="text-2xl sm:text-3xl font-black font-mono text-white">
              {formatINR(savedAmount, false, hideBalances)}{' '}
              <span className="text-xs sm:text-sm font-normal text-slate-400 font-sans">
                / {formatINR(targetAmount, false, hideBalances)}
              </span>
            </div>
            <div className="text-xs font-mono text-emerald-400 font-bold">
              {formatINR(remainingAmount, false, hideBalances)} to go
            </div>
          </div>

          <div className="w-full h-3 rounded-full bg-slate-800/80 overflow-hidden border border-slate-700 p-0.5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-teal-500 via-emerald-400 to-amber-400 transition-all duration-700"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Timeframe Chips & Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-800/80">
          {/* Timeframe Chips */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block">
              {t.goalTimeframe}:
            </span>
            <div className="flex items-center gap-1.5">
              {[3, 6, 12, 24].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setSelectedTimeframe(m)}
                  className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer text-center ${
                    selectedTimeframe === m
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/50'
                      : 'bg-slate-800/60 hover:bg-slate-800 text-slate-400 border border-slate-700/50'
                  }`}
                >
                  {m}M
                </button>
              ))}
            </div>
          </div>

          {/* Daily Needed */}
          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 flex flex-col justify-center">
            <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
              <Clock className="w-3 h-3 text-emerald-400" />
              <span>{t.dailyNeeded}</span>
            </span>
            <span className="text-base sm:text-lg font-bold font-mono text-emerald-300 mt-0.5">
              {formatINR(dailySavingsNeeded, false, hideBalances)} / day
            </span>
          </div>

          {/* Goal Reach Date */}
          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 flex flex-col justify-center">
            <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
              <Calendar className="w-3 h-3 text-cyan-400" />
              <span>{t.goalReachDate}</span>
            </span>
            <span className="text-base sm:text-lg font-bold font-mono text-cyan-300 mt-0.5">
              {targetDateFormatted}
            </span>
          </div>
        </div>
      </div>

      {/* 2. "Before You Buy" Impulse Test Card & Chai Math */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Impulse Test Card */}
        <div className="rounded-3xl p-5 sm:p-6 glass-card border border-rose-500/20 shadow-xl space-y-4">
          <div className="flex items-center gap-2">
            <Calculator className="w-4 h-4 text-rose-400" />
            <h4 className="text-sm font-bold text-white">{t.beforeYouBuyTitle}</h4>
          </div>
          <p className="text-xs text-slate-300/80">{t.beforeYouBuySubtitle}</p>

          {/* Preset Buttons */}
          <div className="flex flex-wrap gap-1.5">
            {presetImpulseItems.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => setTestSpendAmount(p.amount)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-medium transition-all cursor-pointer ${
                  testSpendAmount === p.amount
                    ? 'bg-rose-500/30 text-rose-200 border border-rose-500/60 font-bold'
                    : 'bg-slate-800/60 hover:bg-slate-800 text-slate-300 border border-slate-700/50'
                }`}
              >
                {language === 'ml' ? p.labelMl : p.label} (₹{p.amount})
              </button>
            ))}
          </div>

          {/* Custom Slider */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-mono text-slate-400">
              <span>{t.testSpendAmount}</span>
              <span className="font-bold text-rose-300">{formatINR(testSpendAmount)}</span>
            </div>
            <input
              type="range"
              min="50"
              max="25000"
              step="50"
              value={testSpendAmount}
              onChange={(e) => setTestSpendAmount(Number(e.target.value))}
              className="w-full accent-rose-500 cursor-pointer"
            />
          </div>

          {/* Calculated Impact Banner */}
          <div className="p-3 rounded-2xl bg-gradient-to-r from-rose-950/60 to-slate-900 border border-rose-500/30 flex items-center justify-between gap-3">
            <div>
              <span className="text-xs font-bold text-rose-300 block">
                {t.goalDelayResult.replace('{days}', daysDelayed.toString())}
              </span>
              <span className="text-[11px] text-slate-400 font-mono">
                Date moves to {delayedDateFormatted}
              </span>
            </div>
            <span className="text-lg font-black font-mono text-rose-400">
              +{daysDelayed}d
            </span>
          </div>
        </div>

        {/* Small-Spend Visualizer (Chai Math) */}
        <div className="rounded-3xl p-5 sm:p-6 glass-card border border-amber-500/20 shadow-xl space-y-4">
          <div className="flex items-center gap-2">
            <Coffee className="w-4 h-4 text-amber-400" />
            <h4 className="text-sm font-bold text-white">{t.chaiCalculatorTitle}</h4>
          </div>
          <p className="text-xs text-slate-300/80">{t.chaiCalculatorSubtitle}</p>

          <div className="space-y-2.5">
            <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800/80 flex items-center justify-between">
              <span className="text-xs text-slate-200 font-medium">{t.chaiMath1}</span>
              <span className="text-xs font-bold font-mono text-amber-300">₹8,640 / yr</span>
            </div>
            <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800/80 flex items-center justify-between">
              <span className="text-xs text-slate-200 font-medium">{t.chaiMath2}</span>
              <span className="text-xs font-bold font-mono text-amber-300">₹18,000 / yr</span>
            </div>
            <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800/80 flex items-center justify-between">
              <span className="text-xs text-slate-200 font-medium">{t.chaiMath3}</span>
              <span className="text-xs font-bold font-mono text-amber-300">₹19,200 / yr</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
