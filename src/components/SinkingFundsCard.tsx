import React, { useState } from 'react';
import { FinancialMetrics, Language, SinkingFund, FinanceItem } from '../types/finance';
import { formatINR } from '../utils/finance';
import { TRANSLATIONS } from '../utils/translations';
import {
  Sparkles,
  Sun,
  GraduationCap,
  Shield,
  HeartPulse,
  Plus,
  SlidersHorizontal,
  Home,
  CheckCircle2,
} from 'lucide-react';

interface SinkingFundsCardProps {
  sinkingFunds: SinkingFund[];
  metrics: FinancialMetrics;
  language: Language;
  hideBalances: boolean;
  onUpdateSinkingFunds: (funds: SinkingFund[]) => void;
  onDepositToFund: (fundId: string, amount: number) => void;
  onApplyPaydaySplit: (split: { needs: number; savings: number; wants: number; home: number }) => void;
}

export const SinkingFundsCard: React.FC<SinkingFundsCardProps> = ({
  sinkingFunds,
  metrics,
  language,
  hideBalances,
  onUpdateSinkingFunds,
  onDepositToFund,
  onApplyPaydaySplit,
}) => {
  const t = TRANSLATIONS[language];

  // Payday Split state
  const baseSalary = metrics.totalInflowsMonth > 0 ? metrics.totalInflowsMonth : 60000;
  const [needsPct, setNeedsPct] = useState(50);
  const [savingsPct, setSavingsPct] = useState(20);
  const [wantsPct, setWantsPct] = useState(20);
  const [homePct, setHomePct] = useState(10);
  const [showSplitSuccess, setShowSplitSuccess] = useState(false);

  const needsAmount = Math.round((baseSalary * needsPct) / 100);
  const savingsAmount = Math.round((baseSalary * savingsPct) / 100);
  const wantsAmount = Math.round((baseSalary * wantsPct) / 100);
  const homeAmount = Math.round((baseSalary * homePct) / 100);

  const handleApplySplit = () => {
    onApplyPaydaySplit({
      needs: needsAmount,
      savings: savingsAmount,
      wants: wantsAmount,
      home: homeAmount,
    });
    setShowSplitSuccess(true);
    setTimeout(() => setShowSplitSuccess(false), 2500);
  };

  const getFundIcon = (iconName: string) => {
    switch (iconName) {
      case 'Sun':
        return Sun;
      case 'GraduationCap':
        return GraduationCap;
      case 'Shield':
        return Shield;
      case 'HeartPulse':
        return HeartPulse;
      default:
        return Sparkles;
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Payday Split: Today's One Move Banner */}
      <div className="rounded-3xl p-5 sm:p-6 bg-gradient-to-r from-emerald-950/80 via-slate-900 to-teal-950/70 border border-emerald-500/40 shadow-2xl relative overflow-hidden space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <span className="text-xs uppercase font-mono font-bold tracking-wider text-emerald-400 flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-300" />
              <span>{t.paydaySplitTitle}</span>
            </span>
            <p className="text-xs text-slate-300">{t.paydaySplitSubtitle}</p>
          </div>

          <div className="text-right">
            <span className="text-xs text-slate-400 font-mono">Incoming Paycheck: </span>
            <span className="text-lg font-bold font-mono text-white">
              {formatINR(baseSalary, false, hideBalances)}
            </span>
          </div>
        </div>

        {/* 4 Buckets Visual Representation */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {/* Needs */}
          <div className="p-3 rounded-2xl bg-slate-950/80 border border-emerald-500/30 space-y-1">
            <div className="text-[11px] font-mono font-bold text-emerald-400 flex justify-between">
              <span>{t.needsShare}</span>
              <span>{needsPct}%</span>
            </div>
            <div className="text-base font-black font-mono text-white">
              {formatINR(needsAmount, false, hideBalances)}
            </div>
            <p className="text-[10px] text-slate-400">Rent, bills, food, fuel</p>
          </div>

          {/* Savings */}
          <div className="p-3 rounded-2xl bg-slate-950/80 border border-teal-500/30 space-y-1">
            <div className="text-[11px] font-mono font-bold text-teal-400 flex justify-between">
              <span>{t.savingsShare}</span>
              <span>{savingsPct}%</span>
            </div>
            <div className="text-base font-black font-mono text-white">
              {formatINR(savingsAmount, false, hideBalances)}
            </div>
            <p className="text-[10px] text-slate-400">SIPs, gold, emergency</p>
          </div>

          {/* Wants */}
          <div className="p-3 rounded-2xl bg-slate-950/80 border border-amber-500/30 space-y-1">
            <div className="text-[11px] font-mono font-bold text-amber-400 flex justify-between">
              <span>{t.wantsShare}</span>
              <span>{wantsPct}%</span>
            </div>
            <div className="text-base font-black font-mono text-white">
              {formatINR(wantsAmount, false, hideBalances)}
            </div>
            <p className="text-[10px] text-slate-400">Outings, movies, lifestyle</p>
          </div>

          {/* Home / Family */}
          <div className="p-3 rounded-2xl bg-slate-950/80 border border-purple-500/30 space-y-1">
            <div className="text-[11px] font-mono font-bold text-purple-400 flex justify-between">
              <span className="flex items-center gap-1">
                <Home className="w-3 h-3 text-purple-300" />
                <span>{t.homeShare}</span>
              </span>
              <span>{homePct}%</span>
            </div>
            <div className="text-base font-black font-mono text-white">
              {formatINR(homeAmount, false, hideBalances)}
            </div>
            <p className="text-[10px] text-slate-400">To parents / family care</p>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex items-center justify-end pt-1">
          <button
            type="button"
            onClick={handleApplySplit}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-950 cursor-pointer min-h-[40px]"
          >
            {showSplitSuccess ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-200" />
                <span>{t.paydaySplitSuccess}</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>{t.applyPaydaySplit}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 2. Visual Sinking-Fund Jars for Festivals & Annual Costs */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span>{t.sinkingFundsTitle}</span>
            </h3>
            <p className="text-xs text-slate-400">{t.sinkingFundsSubtitle}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sinkingFunds.map((fund) => {
            const Icon = getFundIcon(fund.icon);
            const remaining = Math.max(0, fund.targetAmount - fund.savedAmount);
            const pct = Math.min(100, Math.round((fund.savedAmount / (fund.targetAmount || 1)) * 100));

            return (
              <div
                key={fund.id}
                className="rounded-3xl p-5 glass-card border border-slate-800 shadow-xl flex flex-col justify-between space-y-4 hover:border-slate-700 transition-all"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div
                        className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-md"
                        style={{
                          backgroundColor: `${fund.color}20`,
                          borderColor: `${fund.color}40`,
                          borderWidth: '1px',
                          color: fund.color,
                        }}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-white leading-tight">
                          {language === 'ml' ? fund.titleMl : fund.title}
                        </h4>
                        <span className="text-[11px] text-slate-400 font-mono">
                          {fund.targetMonth}
                        </span>
                      </div>
                    </div>

                    <span
                      className="text-[10px] font-bold font-mono px-2 py-0.5 rounded-full"
                      style={{
                        backgroundColor: `${fund.color}20`,
                        color: fund.color,
                      }}
                    >
                      {pct}%
                    </span>
                  </div>

                  {/* Amounts & Progress */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-baseline text-xs font-mono">
                      <span className="text-slate-400">Saved:</span>
                      <span className="font-bold text-white">
                        {formatINR(fund.savedAmount, false, hideBalances)} / {formatINR(fund.targetAmount, false, hideBalances)}
                      </span>
                    </div>

                    <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: fund.color,
                        }}
                      />
                    </div>

                    <div className="text-[11px] font-mono text-slate-400 text-right">
                      {remaining > 0
                        ? `${formatINR(remaining, false, hideBalances)} left`
                        : 'Fully Funded! 🎉'}
                    </div>
                  </div>
                </div>

                {/* Quick Deposit Actions */}
                <div className="flex items-center gap-2 pt-2 border-t border-slate-800/80">
                  <button
                    type="button"
                    onClick={() => onDepositToFund(fund.id, 500)}
                    className="flex-1 py-1.5 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold font-mono border border-slate-700/60 cursor-pointer text-center"
                  >
                    {t.quickDeposit}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDepositToFund(fund.id, 1000)}
                    className="flex-1 py-1.5 px-2 rounded-lg bg-emerald-950/60 hover:bg-emerald-900/60 text-emerald-300 text-xs font-semibold font-mono border border-emerald-500/30 cursor-pointer text-center"
                  >
                    {t.quickDeposit1k}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
