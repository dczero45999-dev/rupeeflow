import React, { useState } from 'react';
import { FinancialMetrics, UserSettings, WhatIfState, FinanceItem, Language } from '../types/finance';
import { calculateFinancialMetrics, formatINR } from '../utils/finance';
import { TRANSLATIONS } from '../utils/translations';
import { Sparkles, RotateCcw, PlusCircle, CheckCircle, AlertTriangle, ShieldCheck, X } from 'lucide-react';

interface WhatIfSimulatorProps {
  currentMetrics: FinancialMetrics;
  settings: UserSettings;
  items: FinanceItem[];
  onCommitPurchase: (item: Omit<FinanceItem, 'id' | 'createdAt'>) => void;
  onClose?: () => void;
  language?: Language;
  hideBalances?: boolean;
}

export const WhatIfSimulator: React.FC<WhatIfSimulatorProps> = ({
  currentMetrics,
  settings,
  items,
  onCommitPurchase,
  onClose,
  language = 'en',
  hideBalances = false,
}) => {
  const t = TRANSLATIONS[language];

  const [whatIf, setWhatIf] = useState<WhatIfState>({
    active: true,
    mode: 'one_time',
    amount: 15000,
    emiTenureMonths: 6,
    emiMonthlyAmount: 2500,
    title: language === 'ml' ? 'പുതിയ ഫോൺ / വാങ്ങൽ' : 'New Gadget / Purchase',
  });

  const [committed, setCommitted] = useState(false);

  // Quick preset options
  const PRESETS = [
    {
      label: language === 'ml' ? 'ഭക്ഷണം / പാർട്ടി' : 'Dinner / Party',
      amount: 3500,
      mode: 'one_time' as const,
      tenure: 1,
    },
    {
      label: language === 'ml' ? 'യാത്ര / ടൂർ' : 'Weekend Trip',
      amount: 12000,
      mode: 'one_time' as const,
      tenure: 1,
    },
    {
      label: language === 'ml' ? 'സ്മാർട്ട്ഫോൺ' : 'Smartphone',
      amount: 35000,
      mode: 'one_time' as const,
      tenure: 1,
    },
    {
      label: language === 'ml' ? 'ഇലക്ട്രോണിക്സ് EMI (6m)' : 'Electronics EMI (6m)',
      amount: 18000,
      mode: 'emi' as const,
      tenure: 6,
    },
    {
      label: language === 'ml' ? 'ഫർണിച്ചർ EMI (12m)' : 'Furniture EMI (12m)',
      amount: 36000,
      mode: 'emi' as const,
      tenure: 12,
    },
  ];

  // Calculate simulated metrics dynamically
  const simulatedMetrics = calculateFinancialMetrics(items, settings, whatIf);

  const safeDelta = simulatedMetrics.safeToSpendPerDay - currentMetrics.safeToSpendPerDay;
  const monthEndDelta =
    simulatedMetrics.projectedMonthEndBalance - currentMetrics.projectedMonthEndBalance;
  const runwayDelta = simulatedMetrics.runwayDays - currentMetrics.runwayDays;

  const handleAmountChange = (newAmount: number) => {
    setWhatIf((prev) => ({
      ...prev,
      amount: newAmount,
      emiMonthlyAmount: Math.round(newAmount / (prev.emiTenureMonths || 6)),
    }));
  };

  const handleTenureChange = (newTenure: number) => {
    setWhatIf((prev) => ({
      ...prev,
      emiTenureMonths: newTenure,
      emiMonthlyAmount: Math.round(prev.amount / newTenure),
    }));
  };

  const handleCommit = () => {
    if (whatIf.mode === 'one_time') {
      onCommitPurchase({
        title: whatIf.title || (language === 'ml' ? 'സിമുലേഷൻ വാങ്ങൽ' : 'Simulated Purchase'),
        amount: whatIf.amount,
        type: 'expense',
        recurrence: 'one_time',
        dayOfMonth: Math.min(new Date().getDate(), currentMetrics.daysInMonth),
        category: 'Shopping & Lifestyle',
        note:
          language === 'ml'
            ? 'സിമുലേറ്ററിൽ നിന്ന് ചേർത്തത്'
            : 'Committed from What-If Simulator',
        isPaid: false,
      });
    } else {
      const emiAmt =
        whatIf.emiMonthlyAmount || Math.round(whatIf.amount / whatIf.emiTenureMonths);
      onCommitPurchase({
        title:
          whatIf.title ||
          (language === 'ml'
            ? `ഇഎംഐ (${whatIf.emiTenureMonths} മാസം)`
            : `Simulated EMI (${whatIf.emiTenureMonths} mo)`),
        amount: emiAmt,
        type: 'emi',
        recurrence: 'recurring',
        dayOfMonth: Math.min(Math.max(new Date().getDate(), 10), currentMetrics.daysInMonth),
        category: 'Loan / EMI',
        note: `Total ₹${whatIf.amount} across ${whatIf.emiTenureMonths} months`,
        isPaid: false,
      });
    }
    setCommitted(true);
    setTimeout(() => {
      setCommitted(false);
      if (onClose) onClose();
    }, 1200);
  };

  return (
    <div className="rounded-2xl glass-card border border-amber-500/30 p-5 md:p-6 shadow-xl relative overflow-hidden">
      {/* Subtle top indicator bar */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-500 via-amber-400 to-emerald-400" />

      {/* Header */}
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">{t.whatIfTitle}</h3>
            <p className="text-xs text-slate-400">{t.whatIfSubtitle}</p>
          </div>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Preset Quick Chips */}
      <div className="mb-4">
        <div className="text-[11px] font-medium text-slate-400 mb-1.5 uppercase tracking-wider">
          {t.quickTestScenarios}
        </div>
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
          {PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                setWhatIf({
                  active: true,
                  mode: p.mode,
                  amount: p.amount,
                  emiTenureMonths: p.tenure,
                  emiMonthlyAmount: Math.round(p.amount / p.tenure),
                  title: p.label,
                });
              }}
              className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-amber-400 text-xs text-slate-300 hover:text-white shrink-0 transition-colors cursor-pointer font-mono min-h-[36px]"
            >
              {p.label} ({formatINR(p.amount, false, hideBalances)})
            </button>
          ))}
        </div>
      </div>

      {/* Simulator Mode Selector: One-Time vs EMI */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
        <div>
          <label className="text-xs font-medium text-slate-300 block mb-1">
            {t.purchaseTitle}
          </label>
          <input
            type="text"
            value={whatIf.title}
            onChange={(e) => setWhatIf({ ...whatIf, title: e.target.value })}
            placeholder="e.g. Sony Headphones, New Phone"
            className="w-full px-3 py-2 text-base sm:text-xs bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 min-h-[44px]"
          />
        </div>

        <div>
          <label className="text-xs font-medium text-slate-300 block mb-1">
            {t.paymentMode}
          </label>
          <div className="flex items-center p-0.5 bg-slate-900 border border-slate-800 rounded-lg">
            <button
              type="button"
              onClick={() => setWhatIf({ ...whatIf, mode: 'one_time' })}
              className={`flex-1 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer min-h-[44px] flex items-center justify-center ${
                whatIf.mode === 'one_time'
                  ? 'bg-amber-500 text-slate-950 font-semibold shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {t.oneTimePurchase}
            </button>
            <button
              type="button"
              onClick={() => setWhatIf({ ...whatIf, mode: 'emi' })}
              className={`flex-1 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer min-h-[44px] flex items-center justify-center ${
                whatIf.mode === 'emi'
                  ? 'bg-amber-500 text-slate-950 font-semibold shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {t.monthlyEmiPlan}
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Slider & Value Input */}
      <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-slate-400">
            {whatIf.mode === 'one_time' ? t.totalPurchaseCost : t.totalFinancedAmount}
          </span>
          <div className="flex items-center gap-1">
            <span className="text-sm font-mono text-slate-400">₹</span>
            <input
              type="number"
              min="500"
              max="200000"
              step="500"
              value={whatIf.amount}
              onChange={(e) => handleAmountChange(parseFloat(e.target.value) || 0)}
              className="w-32 px-2.5 py-1 text-base sm:text-sm font-bold bg-slate-800 border border-slate-700 rounded text-amber-300 font-mono text-right focus:outline-none focus:border-amber-400 min-h-[44px]"
            />
          </div>
        </div>

        {/* Range Slider */}
        <input
          type="range"
          min="500"
          max="100000"
          step="500"
          value={Math.min(100000, whatIf.amount)}
          onChange={(e) => handleAmountChange(parseFloat(e.target.value))}
          className="w-full accent-amber-400 cursor-pointer h-2 bg-slate-800 rounded-lg appearance-none my-2"
        />

        <div className="flex justify-between text-[10px] text-slate-500 font-mono mt-1">
          <span>₹500</span>
          <span>₹25,000</span>
          <span>₹50,000</span>
          <span>₹75,000</span>
          <span>₹1,00,000+</span>
        </div>

        {/* If EMI: Tenure Selection */}
        {whatIf.mode === 'emi' && (
          <div className="mt-4 pt-3 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
            <div>
              <span className="text-xs text-slate-400 block mb-1">{t.tenureMonths}</span>
              <div className="flex gap-1.5 flex-wrap">
                {[3, 6, 9, 12, 18, 24].map((tnr) => (
                  <button
                    key={tnr}
                    type="button"
                    onClick={() => handleTenureChange(tnr)}
                    className={`px-3 py-1.5 rounded text-xs font-mono font-medium border cursor-pointer min-h-[36px] ${
                      whatIf.emiTenureMonths === tnr
                        ? 'bg-amber-400 text-slate-950 border-amber-300 font-bold'
                        : 'bg-slate-800 text-slate-300 border-slate-700 hover:border-slate-600'
                    }`}
                  >
                    {tnr}m
                  </button>
                ))}
              </div>
            </div>

            <div className="sm:text-right">
              <span className="text-xs text-slate-400 block">{t.monthlyOutflow}</span>
              <span className="text-base font-bold text-amber-300 font-mono">
                {formatINR(whatIf.emiMonthlyAmount, false, hideBalances)} / {language === 'ml' ? 'മാസം' : 'month'}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* LIVE IMPACT COMPARISON GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4 font-mono">
        {/* Metric 1: Safe-to-Spend per Day */}
        <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800">
          <span className="text-[10px] text-slate-400 block uppercase font-sans">
            {t.safelyAvailableToday}
          </span>
          <div className="text-lg font-bold text-white mt-0.5">
            {formatINR(simulatedMetrics.safeToSpendPerDay, false, hideBalances)}
          </div>
          <div className="text-xs text-rose-400 mt-0.5 font-medium">
            {safeDelta <= 0
              ? `${formatINR(safeDelta, false, hideBalances)} / day`
              : `+${formatINR(safeDelta, false, hideBalances)} / day`}
          </div>
        </div>

        {/* Metric 2: Month-End Balance */}
        <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800">
          <span className="text-[10px] text-slate-400 block uppercase font-sans">
            {t.projectedMonthEnd}
          </span>
          <div className="text-lg font-bold text-cyan-300 mt-0.5">
            {formatINR(simulatedMetrics.projectedMonthEndBalance, false, hideBalances)}
          </div>
          <div className="text-xs text-rose-400 mt-0.5 font-medium">
            {formatINR(monthEndDelta, false, hideBalances)} net impact
          </div>
        </div>

        {/* Metric 3: Cash Flow Runway */}
        <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800">
          <span className="text-[10px] text-slate-400 block uppercase font-sans">
            {t.emergencyRunway}
          </span>
          <div className="text-lg font-bold text-amber-300 mt-0.5">
            {simulatedMetrics.runwayDays} {t.days}
          </div>
          <div className="text-xs text-slate-400 mt-0.5">
            {runwayDelta < 0 ? `${runwayDelta} ${t.days}` : '—'}
          </div>
        </div>
      </div>

      {/* Recommendation Banner */}
      <div
        className={`p-3 rounded-xl border flex items-center justify-between gap-3 text-xs mb-4 ${
          simulatedMetrics.safeStatus === 'healthy'
            ? 'bg-emerald-950/40 border-emerald-800/80 text-emerald-300'
            : simulatedMetrics.safeStatus === 'caution'
            ? 'bg-amber-950/40 border-amber-800/80 text-amber-300'
            : 'bg-rose-950/40 border-rose-800/80 text-rose-300'
        }`}
      >
        <div className="flex items-center gap-2">
          {simulatedMetrics.safeStatus === 'healthy' ? (
            <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-400" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0" />
          )}
          <span>
            {simulatedMetrics.safeStatus === 'healthy'
              ? language === 'ml'
                ? 'സുരക്ഷിതമാണ്: നിങ്ങളുടെ സമ്പാദ്യ ലക്ഷ്യത്തെ ബാധിക്കാതെ ഈ തുക വാങ്ങാം.'
                : 'Safe to proceed: Your projected buffer covers this purchase and maintains monthly savings.'
              : simulatedMetrics.safeStatus === 'caution'
              ? language === 'ml'
                ? `ശ്രദ്ധിക്കുക: ഇത് പ്രതിദിന ചെലവ് ${formatINR(Math.round(simulatedMetrics.safeToSpendPerDay), false, hideBalances)} ലേക്ക് കുറയ്ക്കും.`
                : `Caution: This purchase lowers daily allowance to ${formatINR(Math.round(simulatedMetrics.safeToSpendPerDay), false, hideBalances)}/day.`
              : language === 'ml'
              ? 'മുന്നറിയിപ്പ്: ഇത് വരാനിരിക്കുന്ന ബില്ലുകൾ നൽകാനുള്ള തുകയെ ബാധിച്ചേക്കാം!'
              : 'Alert: This purchase exhausts uncommitted funds and threatens upcoming scheduled bills!'}
          </span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <button
          type="button"
          onClick={() =>
            setWhatIf({
              active: true,
              mode: 'one_time',
              amount: 5000,
              emiTenureMonths: 6,
              emiMonthlyAmount: 833,
              title: language === 'ml' ? 'സാമ്പിൾ വാങ്ങൽ' : 'Test Purchase',
            })
          }
          className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white transition-colors cursor-pointer min-h-[44px]"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          {t.resetSimulator}
        </button>

        <button
          type="button"
          onClick={handleCommit}
          disabled={committed}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold rounded-lg text-xs transition-colors cursor-pointer shadow-lg shadow-amber-500/20 disabled:opacity-50 min-h-[44px]"
        >
          {committed ? (
            <>
              <CheckCircle className="w-4 h-4 text-slate-950" />
              {t.committedSuccess}
            </>
          ) : (
            <>
              <PlusCircle className="w-4 h-4" />
              {t.commitToBudget}
            </>
          )}
        </button>
      </div>
    </div>
  );
};
