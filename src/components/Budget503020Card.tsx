import React, { useState } from 'react';
import { Budget503020Metrics, Language, UserSettings } from '../types/finance';
import { formatINR } from '../utils/finance';
import { TRANSLATIONS } from '../utils/translations';
import { Target, ShieldCheck, AlertCircle, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';

interface Budget503020CardProps {
  metrics: Budget503020Metrics;
  settings: UserSettings;
  language: Language;
}

export const Budget503020Card: React.FC<Budget503020CardProps> = ({
  metrics,
  settings,
  language,
}) => {
  const t = TRANSLATIONS[language];
  const [showDetails, setShowDetails] = useState(false);
  const hideBalances = Boolean(settings.hideBalances);

  const buckets = [
    {
      id: 'needs',
      name: t.needs50,
      description: t.needsDescription,
      target: metrics.needsBudget,
      actual: metrics.needsActual,
      percent: metrics.needsPercent,
      color: '#3B82F6', // Blue
      barBg: 'bg-blue-500',
      isOver: metrics.needsActual > metrics.needsBudget && metrics.needsBudget > 0,
      overAmount: Math.max(0, metrics.needsActual - metrics.needsBudget),
    },
    {
      id: 'wants',
      name: t.wants30,
      description: t.wantsDescription,
      target: metrics.wantsBudget,
      actual: metrics.wantsActual,
      percent: metrics.wantsPercent,
      color: '#F43F5E', // Rose/Coral
      barBg: 'bg-rose-500',
      isOver: metrics.wantsActual > metrics.wantsBudget && metrics.wantsBudget > 0,
      overAmount: Math.max(0, metrics.wantsActual - metrics.wantsBudget),
    },
    {
      id: 'savings',
      name: t.savings20,
      description: t.savingsDescription,
      target: metrics.savingsBudget,
      actual: metrics.savingsActual,
      percent: metrics.savingsPercent,
      color: '#10B981', // Emerald
      barBg: 'bg-emerald-500',
      isOver: false, // For savings, more is usually good
      overAmount: 0,
    },
  ];

  return (
    <div className="rounded-2xl glass-card border border-slate-700/60 p-5 md:p-6 shadow-xl">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400">
            <Target className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <span>{t.budget503020Title}</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 font-mono">
                50 · 30 · 20
              </span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {t.budget503020Subtitle}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowDetails(!showDetails)}
          className="text-xs text-slate-400 hover:text-white flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 transition-colors cursor-pointer"
        >
          <span>{showDetails ? (language === 'ml' ? 'കുറയ്ക്കുക' : 'Less') : (language === 'ml' ? 'വിശദാംശങ്ങൾ' : 'Details')}</span>
          {showDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Target Base Banner */}
      <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 mb-5 flex flex-wrap items-center justify-between gap-3 text-xs">
        <span className="text-slate-400 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-blue-400" />
          {t.recommendedShare}:
        </span>
        <div className="flex items-center gap-3 font-mono font-bold">
          <span className="text-blue-400">50% {formatINR(metrics.needsBudget, false, hideBalances)}</span>
          <span className="text-slate-600">|</span>
          <span className="text-rose-400">30% {formatINR(metrics.wantsBudget, false, hideBalances)}</span>
          <span className="text-slate-600">|</span>
          <span className="text-emerald-400">20% {formatINR(metrics.savingsBudget, false, hideBalances)}</span>
        </div>
      </div>

      {/* 3 Progress Bars */}
      <div className="space-y-4">
        {buckets.map((bucket) => {
          const clampedPercent = Math.min(100, Math.max(0, bucket.percent));
          return (
            <div key={bucket.id} className="p-3.5 rounded-xl bg-slate-900/40 border border-slate-800/70 hover:border-slate-700 transition-colors">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: bucket.color }}
                  />
                  <span className="text-xs font-bold text-white">
                    {bucket.name}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-xs font-mono">
                  <span className="text-slate-400">{t.actual}:</span>
                  <strong className="text-white">
                    {formatINR(bucket.actual, false, hideBalances)}
                  </strong>
                  <span className="text-slate-500">/</span>
                  <span className="text-slate-400">
                    {formatINR(bucket.target, false, hideBalances)}
                  </span>

                  {bucket.isOver ? (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 font-semibold border border-rose-500/30 flex items-center gap-1">
                      <AlertCircle className="w-2.5 h-2.5" />
                      +{formatINR(bucket.overAmount, false, hideBalances)}
                    </span>
                  ) : (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-semibold border border-emerald-500/30 flex items-center gap-1">
                      <ShieldCheck className="w-2.5 h-2.5" />
                      {t.onTrack}
                    </span>
                  )}
                </div>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-slate-950 rounded-full h-2.5 overflow-hidden border border-slate-800">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    bucket.isOver ? 'bg-rose-500' : bucket.barBg
                  }`}
                  style={{ width: `${Math.min(100, Math.max(3, clampedPercent))}%` }}
                />
              </div>

              {/* Description & Subtext */}
              <div className="flex items-center justify-between text-[11px] text-slate-400 mt-2">
                <span>{bucket.description}</span>
                <span className="font-mono text-slate-400 font-medium">
                  {Math.round(bucket.percent)}% of target
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Expanded Breakdown Info */}
      {showDetails && (
        <div className="mt-4 pt-4 border-t border-slate-800 text-xs text-slate-400 space-y-2">
          <p className="leading-relaxed">
            {language === 'ml'
              ? '50/30/20 നിയമം പ്രകാരം നിങ്ങളുടെ വരുമാനം 50% അത്യാവശ്യങ്ങൾക്കും (Needs), 30% ആഗ്രഹങ്ങൾക്കും (Wants), 20% സമ്പാദ്യത്തിനുമായി (Savings) വിഭജിക്കുന്നു. ആഗ്രഹങ്ങളോ അത്യാവശ്യങ്ങളോ നിശ്ചിത ശതമാനത്തിൽ കൂടുതൽ ആയാൽ ഓവർസ്പെൻഡിംഗ് അലേർട്ട് ലഭിക്കും.'
              : 'The 50/30/20 rule balances your financial life by budgeting 50% for essential needs, 30% for discretionary wants (including pocket money and dining), and 20% for future savings and investments. Exceeding wants or needs triggers an overspending alert.'}
          </p>
        </div>
      )}
    </div>
  );
};
