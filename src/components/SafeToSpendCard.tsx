import React, { useState } from 'react';
import { FinancialMetrics, Language, UserSettings } from '../types/finance';
import { formatINR } from '../utils/finance';
import { TRANSLATIONS } from '../utils/translations';
import { ShieldCheck, AlertTriangle, AlertOctagon, ChevronDown, ChevronUp, Sparkles, SlidersHorizontal, ArrowRight } from 'lucide-react';

interface SafeToSpendCardProps {
  metrics: FinancialMetrics;
  settings: UserSettings;
  onUpdateSettings: (newSettings: Partial<UserSettings>) => void;
  onOpenWhatIf: () => void;
  language?: Language;
}

export const SafeToSpendCard: React.FC<SafeToSpendCardProps> = ({
  metrics,
  settings,
  onUpdateSettings,
  onOpenWhatIf,
  language = 'en',
}) => {
  const t = TRANSLATIONS[language];
  const [showFormula, setShowFormula] = useState(false);
  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [goalDraft, setGoalDraft] = useState(settings.monthlySavingsGoal.toString());

  const handleSaveGoal = () => {
    const val = parseFloat(goalDraft);
    if (!isNaN(val) && val >= 0) {
      onUpdateSettings({ monthlySavingsGoal: val });
    }
    setIsEditingGoal(false);
  };

  const getStatusBadge = () => {
    if (metrics.safeStatus === 'healthy') {
      return {
        bg: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300',
        icon: <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />,
        label: t.healthyAllowance,
        advice: t.healthyAdvice,
      };
    }
    if (metrics.safeStatus === 'caution') {
      return {
        bg: 'bg-amber-500/10 border-amber-500/30 text-amber-300',
        icon: <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />,
        label: t.tightMargin,
        advice: t.tightAdvice,
      };
    }
    return {
      bg: 'bg-rose-500/10 border-rose-500/30 text-rose-300',
      icon: <AlertOctagon className="w-4 h-4 text-rose-400 shrink-0" />,
      label: t.deficitRisk,
      advice: t.deficitAdvice,
    };
  };

  const status = getStatusBadge();
  const rawSafe = settings.currentBalance - metrics.upcomingBillsMonth - settings.monthlySavingsGoal;
  const hideBalances = Boolean(settings.hideBalances);

  return (
    <div className="relative overflow-hidden rounded-2xl glass-card glass-card-hover border border-slate-700/60 p-5 md:p-7 shadow-xl shadow-slate-950/40">
      {/* Background ambient gradient glow */}
      <div
        className={`absolute -right-16 -top-16 w-64 h-64 rounded-full blur-3xl pointer-events-none opacity-20 ${
          metrics.safeStatus === 'healthy'
            ? 'bg-emerald-500'
            : metrics.safeStatus === 'caution'
            ? 'bg-amber-500'
            : 'bg-rose-500'
        }`}
      />

      {/* Top Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400/50" />
          <h2 className="text-xs font-semibold tracking-wider uppercase text-slate-400">
            {t.safeEngineTitle}
          </h2>
          <span className="text-xs text-slate-500">·</span>
          <span className="text-xs text-slate-400">{metrics.daysRemaining} {t.daysLeftInMonth}</span>
        </div>

        {/* Status Pill Badge */}
        <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-medium ${status.bg}`}>
          {status.icon}
          <span>{status.label}</span>
        </div>
      </div>

      {/* Main Hero Metric Area */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        <div className="md:col-span-7">
          <p className="text-sm font-medium text-slate-400 mb-1">
            {t.safelyAvailableToday}
          </p>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl md:text-5xl font-bold tracking-tight text-white font-mono tabular-nums">
              {formatINR(metrics.safeToSpendPerDay, false, hideBalances)}
            </span>
            <span className="text-sm font-medium text-slate-400">{t.perDay}</span>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-300">
            <div>
              <span className="text-slate-400 text-xs">{t.totalSafeCushion} </span>
              <span className="font-semibold text-emerald-400 font-mono tabular-nums">
                {formatINR(metrics.safeToSpendTotal, false, hideBalances)}
              </span>
            </div>
            <span className="text-slate-600 hidden sm:inline">|</span>
            <div>
              <span className="text-slate-400 text-xs">{t.upcomingBills} </span>
              <span className="font-semibold text-rose-400 font-mono tabular-nums">
                {formatINR(metrics.upcomingBillsMonth, false, hideBalances)}
              </span>
            </div>
          </div>

          <p className="mt-2 text-xs text-slate-400 leading-relaxed">
            {status.advice}
          </p>
        </div>

        {/* Quick Action / Simulator CTA and Goal Adjuster */}
        <div className="md:col-span-5 flex flex-col justify-center gap-3 bg-slate-900/60 rounded-xl p-4 border border-slate-800">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400 font-medium">{t.monthlySavingsGoal}</span>
            {isEditingGoal ? (
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  value={goalDraft}
                  onChange={(e) => setGoalDraft(e.target.value)}
                  className="w-20 px-2 py-0.5 text-xs bg-slate-800 border border-slate-600 rounded text-white font-mono focus:outline-none focus:border-emerald-500"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={handleSaveGoal}
                  className="px-2 py-0.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-xs font-medium cursor-pointer min-h-[36px]"
                >
                  {t.save}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setGoalDraft(settings.monthlySavingsGoal.toString());
                  setIsEditingGoal(true);
                }}
                className="text-emerald-400 hover:text-emerald-300 font-medium flex items-center gap-1 cursor-pointer min-h-[36px]"
              >
                <span className="font-mono">{formatINR(settings.monthlySavingsGoal, false, hideBalances)}</span>
                <SlidersHorizontal className="w-3 h-3" />
              </button>
            )}
          </div>

          <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-emerald-500 h-full rounded-full transition-all duration-300"
              style={{
                width: `${Math.min(
                  100,
                  Math.max(0, (settings.currentBalance / (settings.monthlySavingsGoal || 1)) * 100)
                )}%`,
              }}
            />
          </div>

          <button
            type="button"
            onClick={onOpenWhatIf}
            className="w-full py-2.5 px-3 bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 text-slate-200 hover:text-white rounded-lg text-xs font-medium transition-all flex items-center justify-between cursor-pointer group min-h-[44px]"
          >
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              {t.testInSimulator}
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </div>

      {/* Accordion Toggle for Math Formula Breakdown */}
      <div className="mt-5 pt-4 border-t border-slate-800/80">
        <button
          type="button"
          onClick={() => setShowFormula(!showFormula)}
          className="flex items-center justify-between w-full text-xs text-slate-400 hover:text-slate-200 transition-colors cursor-pointer min-h-[44px]"
        >
          <span className="font-medium">{t.howCalculated}</span>
          <span className="flex items-center gap-1 text-slate-400">
            {showFormula ? t.hideFormula : t.viewFormula}
            {showFormula ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </span>
        </button>

        {showFormula && (
          <div className="mt-3 p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-300 space-y-2">
            <div className="text-slate-400 font-mono text-[11px] pb-1 border-b border-slate-800">
              {t.formulaExplanation}
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 font-mono">
              <div className="flex justify-between items-center text-slate-400">
                <span>{t.currentBankBalance}</span>
                <span className="text-white font-medium">{formatINR(settings.currentBalance, false, hideBalances)}</span>
              </div>
              <div className="flex justify-between items-center text-rose-400">
                <span>{t.minusUpcomingBills}</span>
                <span className="font-medium">- {formatINR(metrics.upcomingBillsMonth, false, hideBalances)}</span>
              </div>
              <div className="flex justify-between items-center text-amber-400">
                <span>{t.minusSavingsTarget}</span>
                <span className="font-medium">- {formatINR(settings.monthlySavingsGoal, false, hideBalances)}</span>
              </div>
              <div className="flex justify-between items-center text-slate-300">
                <span>{t.dividedByDays}</span>
                <span className="font-medium">÷ {metrics.daysRemaining} {t.days}</span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-800 flex justify-between items-center font-mono">
              <span className="text-slate-300">
                {t.netSafeCushion} <strong className={rawSafe >= 0 ? 'text-emerald-400' : 'text-rose-400'}>{formatINR(rawSafe, false, hideBalances)}</strong>
              </span>
              <span className="text-emerald-400 font-bold text-sm">
                = {formatINR(metrics.safeToSpendPerDay, false, hideBalances)} {t.perDay}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
