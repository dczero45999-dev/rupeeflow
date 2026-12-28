import React, { useState, useEffect } from 'react';
import { Category, FinanceItem, Language, RecurrenceType, TransactionType } from '../types/finance';
import { TRANSLATIONS, WEEKDAYS, getCategoryLabel, getWeekdayName } from '../utils/translations';
import { X, Check, Fuel, Wallet } from 'lucide-react';

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (item: Omit<FinanceItem, 'id' | 'createdAt'> & { id?: string }) => void;
  initialItem?: FinanceItem | null;
  defaultDay?: number;
  defaultCategory?: Category;
  defaultAmount?: number;
  language?: Language;
}

const CATEGORIES_BY_TYPE: Record<TransactionType, Category[]> = {
  income: [
    'Salary',
    'Freelance',
    'Investments / Dividend',
    'Rental Income',
    'Other',
  ],
  expense: [
    'Petrol & Fuel',
    'Pocket Money',
    'Housing / Rent',
    'SIP / Mutual Funds',
    'Groceries & Provisions',
    'Utilities & Bills',
    'Fuel & Commute',
    'Subscriptions / OTT',
    'Healthcare & Medical',
    'Dining & Outing',
    'Shopping & Lifestyle',
    'Insurance',
    'Other',
  ],
  emi: ['Loan / EMI'],
};

export const TransactionModal: React.FC<TransactionModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialItem,
  defaultDay,
  defaultCategory,
  defaultAmount,
  language = 'en',
}) => {
  const t = TRANSLATIONS[language];

  const [type, setType] = useState<TransactionType>('expense');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [recurrence, setRecurrence] = useState<RecurrenceType>('recurring');
  const [dayOfMonth, setDayOfMonth] = useState<number>(defaultDay || new Date().getDate());
  const [dayOfWeek, setDayOfWeek] = useState<number>(new Date().getDay());
  const [category, setCategory] = useState<Category>(defaultCategory || 'Petrol & Fuel');
  const [note, setNote] = useState('');
  const [isPaid, setIsPaid] = useState(false);
  const [error, setError] = useState('');

  const PETROL_PRESETS = [50, 100, 200, 500, 1000];
  const POCKET_PRESETS = [100, 200, 500, 1000, 2000];

  useEffect(() => {
    if (initialItem) {
      setType(initialItem.type);
      setTitle(initialItem.title);
      setAmount(initialItem.amount.toString());
      setRecurrence(initialItem.recurrence);
      setDayOfMonth(initialItem.dayOfMonth);
      setDayOfWeek(typeof initialItem.dayOfWeek === 'number' ? initialItem.dayOfWeek : new Date().getDay());
      setCategory(initialItem.category);
      setNote(initialItem.note || '');
      setIsPaid(Boolean(initialItem.isPaid));
    } else {
      setType('expense');
      if (defaultCategory === 'Petrol & Fuel') {
        setTitle(language === 'ml' ? 'പെട്രോൾ റീഫിൽ' : 'Petrol Refill');
        setCategory('Petrol & Fuel');
        setRecurrence('one_time');
      } else if (defaultCategory === 'Pocket Money') {
        setTitle(language === 'ml' ? 'പോക്കറ്റ് മണി' : 'Pocket Money');
        setCategory('Pocket Money');
        setRecurrence('weekly');
      } else {
        setTitle('');
        setCategory(defaultCategory || 'Groceries & Provisions');
        setRecurrence('recurring');
      }
      setAmount(defaultAmount ? defaultAmount.toString() : '');
      setDayOfMonth(defaultDay || new Date().getDate());
      setDayOfWeek(new Date().getDay());
      setNote('');
      setIsPaid(false);
    }
    setError('');
  }, [initialItem, defaultDay, defaultCategory, defaultAmount, isOpen, language]);

  // Sync category when type changes
  const handleTypeChange = (newType: TransactionType) => {
    setType(newType);
    if (newType === 'emi') {
      setCategory('Loan / EMI');
      setRecurrence('recurring');
    } else {
      const allowed = CATEGORIES_BY_TYPE[newType];
      if (!allowed.includes(category)) {
        setCategory(allowed[0]);
      }
    }
  };

  const handleSelectPetrolPreset = (val: number) => {
    setAmount(val.toString());
    setCategory('Petrol & Fuel');
    setType('expense');
    if (!title.trim() || title === 'Petrol Refill' || title === 'പെട്രോൾ റീഫിൽ') {
      setTitle(language === 'ml' ? `പെട്രോൾ (₹${val})` : `Petrol Refill (₹${val})`);
    }
  };

  const handleSelectPocketPreset = (val: number) => {
    setAmount(val.toString());
    setCategory('Pocket Money');
    setType('expense');
    if (!title.trim() || title === 'Pocket Money' || title === 'പോക്കറ്റ് മണി') {
      setTitle(language === 'ml' ? `പോക്കറ്റ് മണി (₹${val})` : `Pocket Money (₹${val})`);
    }
  };

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(amount);
    if (!title.trim()) {
      setError(language === 'ml' ? 'ദയവായി ഒരു പേര് നൽകുക.' : 'Please provide a title for this entry.');
      return;
    }
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setError(language === 'ml' ? 'ശരിയായ ഒരു തുക നൽകുക (₹0 ൽ കൂടുതൽ).' : 'Please enter a valid amount greater than ₹0.');
      return;
    }

    onSave({
      ...(initialItem ? { id: initialItem.id } : {}),
      title: title.trim(),
      amount: parsedAmount,
      type,
      recurrence,
      dayOfMonth: Math.min(31, Math.max(1, dayOfMonth)),
      dayOfWeek: recurrence === 'weekly' ? dayOfWeek : undefined,
      category,
      note: note.trim() || undefined,
      isPaid,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-150">
      <div
        className="w-full max-w-md rounded-2xl glass-card border border-slate-700 p-5 md:p-6 shadow-2xl relative max-h-[92vh] overflow-y-auto custom-scrollbar"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <h3 className="text-base font-bold text-white">
            {initialItem ? t.editCashFlowEntry : t.addCashFlowEntry}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mt-3 p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Transaction Type Segmented Toggle */}
          <div>
            <label className="text-xs font-medium text-slate-400 block mb-1.5">
              {t.entryType}
            </label>
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-900 border border-slate-800 rounded-xl">
              <button
                type="button"
                onClick={() => handleTypeChange('income')}
                className={`py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer min-h-[44px] flex items-center justify-center ${
                  type === 'income'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {t.inflowType}
              </button>
              <button
                type="button"
                onClick={() => handleTypeChange('expense')}
                className={`py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer min-h-[44px] flex items-center justify-center ${
                  type === 'expense'
                    ? 'bg-rose-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {t.outflowType}
              </button>
              <button
                type="button"
                onClick={() => handleTypeChange('emi')}
                className={`py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer min-h-[44px] flex items-center justify-center ${
                  type === 'emi'
                    ? 'bg-amber-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {t.emiType}
              </button>
            </div>
          </div>

          {/* Quick Petrol & Fuel Presets Banner */}
          {type === 'expense' && (category === 'Petrol & Fuel' || category === 'Fuel & Commute') && (
            <div className="p-3 rounded-xl bg-amber-950/30 border border-amber-500/30 space-y-1.5">
              <div className="flex items-center justify-between text-[11px] text-amber-300 font-semibold">
                <span className="flex items-center gap-1">
                  <Fuel className="w-3.5 h-3.5 text-amber-400" />
                  {t.petrolQuickAmounts}
                </span>
                <span className="text-[10px] text-slate-400">1-Tap Fill</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {PETROL_PRESETS.map((pVal) => (
                  <button
                    key={pVal}
                    type="button"
                    onClick={() => handleSelectPetrolPreset(pVal)}
                    className="px-3 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/30 text-amber-200 hover:text-white border border-amber-500/30 text-xs font-mono font-bold transition-all cursor-pointer min-h-[36px]"
                  >
                    ₹{pVal}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quick Pocket Money Presets Banner */}
          {type === 'expense' && category === 'Pocket Money' && (
            <div className="p-3 rounded-xl bg-amber-950/30 border border-amber-500/30 space-y-1.5">
              <div className="flex items-center justify-between text-[11px] text-amber-300 font-semibold">
                <span className="flex items-center gap-1">
                  <Wallet className="w-3.5 h-3.5 text-amber-400" />
                  {t.pocketQuickAmounts}
                </span>
                <span className="text-[10px] text-slate-400">1-Tap Log</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {POCKET_PRESETS.map((pVal) => (
                  <button
                    key={pVal}
                    type="button"
                    onClick={() => handleSelectPocketPreset(pVal)}
                    className="px-3 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/30 text-amber-200 hover:text-white border border-amber-500/30 text-xs font-mono font-bold transition-all cursor-pointer min-h-[36px]"
                  >
                    ₹{pVal}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Title - note font size text-base on mobile prevents iOS Safari zoom */}
          <div>
            <label className="text-xs font-medium text-slate-300 block mb-1">
              {t.titleLabel}
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Salary, Rent, Petrol Refill, Pocket Allowance"
              className="w-full px-3 py-2.5 text-base sm:text-xs bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 min-h-[44px]"
              required
            />
          </div>

          {/* Amount & Cadence in 2 cols */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-300 block mb-1">
                {t.amountLabel}
              </label>
              <div className="relative">
                <span className="absolute left-3 top-3 text-slate-400 font-mono text-sm sm:text-xs">₹</span>
                <input
                  type="number"
                  min="1"
                  step="any"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="500"
                  className="w-full pl-7 pr-3 py-2.5 text-base sm:text-xs bg-slate-900 border border-slate-700 rounded-lg text-white font-mono placeholder-slate-500 focus:outline-none focus:border-emerald-500 min-h-[44px]"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-slate-300 block mb-1">
                {t.cadenceLabel}
              </label>
              <select
                value={recurrence}
                onChange={(e) => setRecurrence(e.target.value as RecurrenceType)}
                className="w-full px-3 py-2.5 text-base sm:text-xs bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-emerald-500 min-h-[44px]"
              >
                <option value="recurring">{t.monthlyRecurring}</option>
                <option value="weekly">{t.weeklyRecurring}</option>
                <option value="one_time">{t.oneTimeOnly}</option>
              </select>
            </div>
          </div>

          {/* Conditional Date / Weekday Selector */}
          {recurrence === 'weekly' ? (
            <div>
              <label className="text-xs font-medium text-slate-300 block mb-1.5">
                {t.dayOfWeekLabel} ({getWeekdayName(dayOfWeek, language)})
              </label>
              <div className="grid grid-cols-7 gap-1">
                {WEEKDAYS.map((w) => (
                  <button
                    key={w.index}
                    type="button"
                    onClick={() => setDayOfWeek(w.index)}
                    className={`py-2 text-xs font-medium rounded-lg border transition-all cursor-pointer min-h-[44px] flex flex-col items-center justify-center ${
                      dayOfWeek === w.index
                        ? 'bg-emerald-600 border-emerald-400 text-white font-bold shadow-md shadow-emerald-950'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                    }`}
                  >
                    <span className="text-[11px]">{language === 'ml' ? w.shortMl : w.shortEn}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div>
              <label className="text-xs font-medium text-slate-300 block mb-1">
                {t.dayOfMonthLabel}
              </label>
              <input
                type="number"
                min="1"
                max="31"
                value={dayOfMonth}
                onChange={(e) => setDayOfMonth(parseInt(e.target.value) || 1)}
                className="w-full px-3 py-2.5 text-base sm:text-xs bg-slate-900 border border-slate-700 rounded-lg text-white font-mono focus:outline-none focus:border-emerald-500 min-h-[44px]"
                required
              />
            </div>
          )}

          {/* Category */}
          <div>
            <label className="text-xs font-medium text-slate-300 block mb-1">
              {t.categoryLabel}
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Category)}
              className="w-full px-3 py-2.5 text-base sm:text-xs bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-emerald-500 min-h-[44px]"
            >
              {CATEGORIES_BY_TYPE[type].map((cat) => (
                <option key={cat} value={cat}>
                  {getCategoryLabel(cat, language)}
                </option>
              ))}
            </select>
          </div>

          {/* Note */}
          <div>
            <label className="text-xs font-medium text-slate-300 block mb-1">
              {t.noteLabel}
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Shell Petrol bunk, UPI transfer, auto-debit"
              className="w-full px-3 py-2.5 text-base sm:text-xs bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 min-h-[44px]"
            />
          </div>

          {/* Paid / Cleared Status */}
          <div className="flex items-center gap-2 pt-1 min-h-[44px]">
            <input
              type="checkbox"
              id="isPaidCheckbox"
              checked={isPaid}
              onChange={(e) => setIsPaid(e.target.checked)}
              className="w-5 h-5 accent-emerald-500 rounded cursor-pointer"
            />
            <label htmlFor="isPaidCheckbox" className="text-xs text-slate-300 cursor-pointer">
              {t.alreadyPaidLabel}
            </label>
          </div>

          {/* Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-xs text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer min-h-[44px]"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 min-h-[44px]"
            >
              <Check className="w-4 h-4" />
              <span>{initialItem ? t.save : t.addEntry}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
