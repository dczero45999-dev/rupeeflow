import React, { useState } from 'react';
import { ChittyLoanItem, FinancialMetrics, Language } from '../types/finance';
import { formatINR } from '../utils/finance';
import { TRANSLATIONS } from '../utils/translations';
import {
  Building2,
  Coins,
  Zap,
  Car,
  Calendar,
  CheckCircle2,
  Clock,
  Plus,
  AlertCircle,
  X,
} from 'lucide-react';

interface ChittyLoanTrackerCardProps {
  loans: ChittyLoanItem[];
  metrics: FinancialMetrics;
  language: Language;
  hideBalances: boolean;
  onTogglePaid: (id: string) => void;
  onAddLoan: (item: ChittyLoanItem) => void;
}

export const ChittyLoanTrackerCard: React.FC<ChittyLoanTrackerCardProps> = ({
  loans,
  metrics,
  language,
  hideBalances,
  onTogglePaid,
  onAddLoan,
}) => {
  const t = TRANSLATIONS[language];
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // New item form state
  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState<'chitty' | 'gold_loan' | 'emi' | 'bill'>('chitty');
  const [newAmount, setNewAmount] = useState('');
  const [newDividend, setNewDividend] = useState('');
  const [newDueDay, setNewDueDay] = useState('10');
  const [newInstitution, setNewInstitution] = useState('');
  const [newPrincipal, setNewPrincipal] = useState('');

  const currentDay = metrics.currentDay;

  // Total monthly commitments
  const totalMonthlyCommitment = loans.reduce((sum, item) => {
    const net = item.monthlyAmount - (item.dividendDiscount || 0);
    return sum + Math.max(0, net);
  }, 0);

  const handleAddNew = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(newAmount);
    if (!newTitle.trim() || isNaN(amt) || amt <= 0) return;

    const newItem: ChittyLoanItem = {
      id: `custom-${Date.now()}`,
      title: newTitle.trim(),
      titleMl: newTitle.trim(),
      type: newType,
      monthlyAmount: amt,
      dividendDiscount: parseFloat(newDividend) || undefined,
      dueDay: parseInt(newDueDay) || 10,
      principalAmount: parseFloat(newPrincipal) || undefined,
      institution: newInstitution.trim() || 'Institution',
      isPaidThisMonth: false,
    };

    onAddLoan(newItem);
    setIsAddModalOpen(false);
    setNewTitle('');
    setNewAmount('');
    setNewDividend('');
    setNewInstitution('');
    setNewPrincipal('');
  };

  const getIconForType = (type: string) => {
    switch (type) {
      case 'chitty':
        return Building2;
      case 'gold_loan':
        return Coins;
      case 'bill':
        return Zap;
      default:
        return Car;
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-3xl p-5 sm:p-6 glass-card border border-slate-800 shadow-xl space-y-4">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase font-mono font-bold tracking-wider text-amber-400 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-amber-400" />
                <span>{t.chittyLoansTitle}</span>
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-mono">
                {loans.length} Items
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">{t.chittyLoansSubtitle}</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <span className="text-[11px] text-slate-400 font-mono">Total Monthly: </span>
              <span className="text-base font-bold font-mono text-white">
                {formatINR(totalMonthlyCommitment, false, hideBalances)}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t.addChittyLoan}</span>
            </button>
          </div>
        </div>

        {/* List of Chitty & Loan Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-2">
          {loans.map((item) => {
            const Icon = getIconForType(item.type);
            const netAmount = Math.max(0, item.monthlyAmount - (item.dividendDiscount || 0));

            // Due Day Calculation
            let dueStatus = '';
            let dueColor = 'text-slate-400 bg-slate-800/80 border-slate-700';

            if (item.isPaidThisMonth) {
              dueStatus = language === 'ml' ? 'ഈ മാസം നൽകി' : 'Paid for this month';
              dueColor = 'text-emerald-300 bg-emerald-950/60 border-emerald-500/40';
            } else if (item.dueDay === currentDay) {
              dueStatus = t.dueTodayAlert;
              dueColor = 'text-rose-300 bg-rose-950/80 border-rose-500/60 animate-pulse';
            } else if (item.dueDay > currentDay) {
              const daysLeft = item.dueDay - currentDay;
              dueStatus = t.dueInDaysCount.replace('{days}', daysLeft.toString());
              dueColor = daysLeft <= 3
                ? 'text-amber-300 bg-amber-950/60 border-amber-500/50'
                : 'text-slate-300 bg-slate-800/80 border-slate-700';
            } else {
              dueStatus = language === 'ml' ? `തീയതി കഴിഞ്ഞു (${item.dueDay}-ാം തീയതി)` : `Due was on Day ${item.dueDay}`;
              dueColor = 'text-rose-300 bg-rose-950/60 border-rose-500/40';
            }

            return (
              <div
                key={item.id}
                className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/90 shadow-md flex flex-col justify-between space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-amber-400 shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white leading-tight">
                        {language === 'ml' ? item.titleMl : item.title}
                      </h4>
                      <span className="text-[11px] text-slate-400 font-mono">
                        {item.institution} · {t.dueOnDay.replace('{day}', item.dueDay.toString())}
                      </span>
                    </div>
                  </div>

                  <span className={`text-[10px] font-bold font-mono px-2 py-0.5 rounded-full border ${dueColor}`}>
                    {dueStatus}
                  </span>
                </div>

                {/* Amount & Dividend Details */}
                <div className="space-y-1 bg-slate-900/60 p-2.5 rounded-xl border border-slate-800/80 text-xs font-mono">
                  <div className="flex justify-between items-baseline">
                    <span className="text-slate-400">{t.netPayable}</span>
                    <span className="text-sm font-bold text-white">
                      {formatINR(netAmount, false, hideBalances)}
                    </span>
                  </div>

                  {item.dividendDiscount && item.dividendDiscount > 0 && (
                    <div className="flex justify-between text-[11px] text-emerald-400">
                      <span>{t.dividendDiscountApplied.replace('{amount}', item.dividendDiscount.toString())}</span>
                      <span className="line-through text-slate-500">
                        {formatINR(item.monthlyAmount, false, hideBalances)}
                      </span>
                    </div>
                  )}

                  {item.interestRatePerMonth && (
                    <div className="text-[11px] text-amber-300">
                      {t.monthlyInterestRate.replace('{rate}', item.interestRatePerMonth.toString())} (Pledged: {formatINR(item.principalAmount || 0, false, hideBalances)})
                    </div>
                  )}

                  {item.totalMonths && (
                    <div className="text-[11px] text-slate-400">
                      {t.tenureProgress
                        .replace('{paid}', (item.paidMonths || 0).toString())
                        .replace('{total}', item.totalMonths.toString())}
                    </div>
                  )}
                </div>

                {/* Mark Paid Action */}
                <div className="flex items-center justify-end pt-1">
                  <button
                    type="button"
                    onClick={() => onTogglePaid(item.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                      item.isPaidThisMonth
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30'
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{item.isPaidThisMonth ? t.markedPaidSuccess : t.markAsPaid}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Add Custom Chitty / Loan Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-3xl shadow-2xl p-5 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Building2 className="w-4 h-4 text-emerald-400" />
                <span>{t.addChittyLoan}</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddNew} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  Title (പേര്)
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. KSFE 50M Chitty or Gold Loan Muthoot"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">
                    Type (ഇനം)
                  </label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white text-xs"
                  >
                    <option value="chitty">KSFE / Chitty (ചിട്ടി)</option>
                    <option value="gold_loan">Gold Loan (സ്വർണ്ണപ്പണയം)</option>
                    <option value="emi">Loan / EMI</option>
                    <option value="bill">Utility Bill (ബിൽ)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">
                    Monthly Amount (₹)
                  </label>
                  <input
                    type="number"
                    required
                    placeholder="4500"
                    value={newAmount}
                    onChange={(e) => setNewAmount(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white text-xs font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">
                    Due Day of Month (1-31)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="31"
                    value={newDueDay}
                    onChange={(e) => setNewDueDay(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">
                    Dividend Discount (₹)
                  </label>
                  <input
                    type="number"
                    placeholder="Optional: e.g. 750"
                    value={newDividend}
                    onChange={(e) => setNewDividend(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white text-xs font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  Institution (സ്ഥാപനം)
                </label>
                <input
                  type="text"
                  placeholder="e.g. KSFE Aluva Branch / Muthoot"
                  value={newInstitution}
                  onChange={(e) => setNewInstitution(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-3 py-2 rounded-xl text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs"
                >
                  Save Chitty / Loan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
