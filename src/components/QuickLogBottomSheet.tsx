import React, { useState } from 'react';
import { Category, FinanceItem, Language, TransactionType } from '../types/finance';
import { TRANSLATIONS } from '../utils/translations';
import {
  X,
  Fuel,
  Coffee,
  Utensils,
  Car,
  ShoppingCart,
  Zap,
  Wallet,
  ShoppingBag,
  Film,
  Building2,
  Briefcase,
  FileText,
  Delete,
  Check,
} from 'lucide-react';

interface QuickLogBottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveItem: (item: Omit<FinanceItem, 'id' | 'createdAt'>) => void;
  onOpenSmsModal: () => void;
  language: Language;
}

export const QuickLogBottomSheet: React.FC<QuickLogBottomSheetProps> = ({
  isOpen,
  onClose,
  onSaveItem,
  onOpenSmsModal,
  language,
}) => {
  const t = TRANSLATIONS[language];

  const [activeTab, setActiveTab] = useState<'spend' | 'income' | 'save'>('spend');
  const [amountStr, setAmountStr] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<Category>('Chai & Snacks');
  const [note, setNote] = useState<string>('');

  if (!isOpen) return null;

  const categoriesConfig: {
    category: Category;
    icon: React.ComponentType<{ className?: string }>;
    labelEn: string;
    labelMl: string;
    color: string;
  }[] = [
    { category: 'Chai & Snacks', icon: Coffee, labelEn: 'Chai & Snacks', labelMl: 'ചായ & സ്നാക്സ്', color: 'from-amber-600 to-amber-700' },
    { category: 'Petrol & Fuel', icon: Fuel, labelEn: 'Petrol / Fuel', labelMl: 'പെട്രോൾ / ഇന്ധനം', color: 'from-yellow-600 to-amber-600' },
    { category: 'Auto & Bus', icon: Car, labelEn: 'Auto & Bus', labelMl: 'ഓട്ടോ & ബസ്', color: 'from-orange-600 to-amber-600' },
    { category: 'Food Out', icon: Utensils, labelEn: 'Food Out', labelMl: 'ഭക്ഷണം പുറത്തുനിന്ന്', color: 'from-rose-600 to-red-600' },
    { category: 'Groceries & Provisions', icon: ShoppingCart, labelEn: 'Groceries', labelMl: 'പലചരക്ക്', color: 'from-pink-600 to-rose-600' },
    { category: 'Utilities & Bills', icon: Zap, labelEn: 'Bills & Recharge', labelMl: 'ബില്ലുകൾ & റീചാർജ്', color: 'from-indigo-600 to-blue-600' },
    { category: 'Pocket Money', icon: Wallet, labelEn: 'Pocket Money', labelMl: 'പോക്കറ്റ് മണി', color: 'from-amber-500 to-orange-500' },
    { category: 'Shopping & Lifestyle', icon: ShoppingBag, labelEn: 'Shopping', labelMl: 'ഷോപ്പിംഗ്', color: 'from-purple-600 to-pink-600' },
    { category: 'Movies & Fun', icon: Film, labelEn: 'Movies & Fun', labelMl: 'സിനിമ & വിനോദം', color: 'from-red-600 to-rose-700' },
    { category: 'KSFE / Chitty', icon: Building2, labelEn: 'KSFE / Chitty', labelMl: 'ചിട്ടി / ലോൺ', color: 'from-emerald-600 to-teal-700' },
    { category: 'Salary', icon: Briefcase, labelEn: 'Salary', labelMl: 'ശമ്പളം', color: 'from-emerald-600 to-green-600' },
  ];

  const handleKeyPress = (num: string) => {
    if (num === '.') {
      if (amountStr.includes('.')) return;
      setAmountStr((prev) => (prev ? prev + '.' : '0.'));
      return;
    }
    if (amountStr.length >= 8) return;
    setAmountStr((prev) => prev + num);
  };

  const handleBackspace = () => {
    setAmountStr((prev) => prev.slice(0, -1));
  };

  const handleClear = () => {
    setAmountStr('');
  };

  const handleCommit = () => {
    const val = parseFloat(amountStr);
    if (isNaN(val) || val <= 0) return;

    let type: TransactionType = 'expense';
    let cat = selectedCategory;

    if (activeTab === 'income') {
      type = 'income';
      if (cat !== 'Salary' && cat !== 'Freelance') cat = 'Salary';
    } else if (activeTab === 'save') {
      type = 'expense';
      cat = 'SIP / Mutual Funds';
    }

    const today = new Date();
    onSaveItem({
      title:
        cat === 'Chai & Snacks'
          ? language === 'ml'
            ? 'ചായ & ലഘുഭക്ഷണം'
            : 'Chai & Snacks'
          : cat === 'Petrol & Fuel'
          ? language === 'ml'
            ? 'പെട്രോൾ റീഫിൽ'
            : 'Petrol Refill'
          : language === 'ml'
          ? `${cat} (ദ്രുത ലോഗ്)`
          : `${cat} (Quick Log)`,
      amount: val,
      type,
      recurrence: 'one_time',
      dayOfMonth: today.getDate(),
      date: today.toISOString().slice(0, 10),
      category: cat,
      note: note || (language === 'ml' ? 'ദ്രുത ലോഗ് (2-ടാപ്പ്)' : 'Quick Log (2-Tap)'),
      isPaid: true,
    });

    setAmountStr('');
    setNote('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full sm:max-w-lg bg-slate-900 border border-slate-700/80 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] sm:max-h-[85vh]">
        {/* Modal Header & Tabs */}
        <div className="p-4 bg-slate-950/60 border-b border-slate-800 flex items-center justify-between">
          {/* Tab Selector */}
          <div className="flex items-center gap-1 p-1 bg-slate-800/80 rounded-xl">
            <button
              type="button"
              onClick={() => {
                setActiveTab('spend');
                setSelectedCategory('Chai & Snacks');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'spend'
                  ? 'bg-rose-500 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {t.spendTab}
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('income');
                setSelectedCategory('Salary');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'income'
                  ? 'bg-emerald-500 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {t.incomeTab}
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('save');
                setSelectedCategory('SIP / Mutual Funds');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'save'
                  ? 'bg-cyan-500 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {t.saveTab}
            </button>
          </div>

          <div className="flex items-center gap-2">
            {/* Paste SMS Shortcut */}
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenSmsModal();
              }}
              className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs font-medium text-emerald-300 rounded-lg border border-emerald-500/30 flex items-center gap-1.5 cursor-pointer"
              title={t.pasteSmsBtn}
            >
              <FileText className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">SMS</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 cursor-pointer min-h-[36px] min-w-[36px] flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content: Amount & Categories & Keypad */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
          {/* Big Amount Display */}
          <div className="text-center py-3 bg-slate-950/70 rounded-2xl border border-slate-800 shadow-inner">
            <span className="text-xs font-mono text-slate-400 uppercase tracking-wider block mb-1">
              {t.enterAmount}
            </span>
            <div className="text-4xl sm:text-5xl font-black font-mono tracking-tight text-white flex items-center justify-center gap-1">
              <span className="text-emerald-400">₹</span>
              <span>{amountStr || '0'}</span>
            </div>
            <div className="text-xs text-slate-400 mt-1 font-medium">
              {selectedCategory}
            </div>
          </div>

          {/* 1-Tap Category Grid */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">
              1-Tap Category Selection:
            </span>
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
              {categoriesConfig.map((cat) => {
                const Icon = cat.icon;
                const isSelected = selectedCategory === cat.category;
                return (
                  <button
                    key={cat.category}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(cat.category);
                    }}
                    className={`p-2 rounded-xl flex flex-col items-center justify-center gap-1 border transition-all cursor-pointer min-h-[64px] ${
                      isSelected
                        ? `bg-gradient-to-b ${cat.color} text-white border-white/40 shadow-lg scale-102`
                        : 'bg-slate-800/80 hover:bg-slate-800 text-slate-300 border-slate-700/60'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="text-[10px] font-medium leading-tight text-center line-clamp-1">
                      {language === 'ml' ? cat.labelMl : cat.labelEn}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Large On-Screen Numeric Keypad */}
          <div className="space-y-2">
            <div className="grid grid-cols-3 gap-2">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0'].map((digit) => (
                <button
                  key={digit}
                  type="button"
                  onClick={() => handleKeyPress(digit)}
                  className="py-3.5 rounded-xl bg-slate-800/90 hover:bg-slate-700/90 active:bg-slate-600 text-lg sm:text-xl font-bold font-mono text-white transition-all cursor-pointer shadow-sm border border-slate-700/50 min-h-[50px] flex items-center justify-center"
                >
                  {digit}
                </button>
              ))}

              {/* Backspace Button */}
              <button
                type="button"
                onClick={handleBackspace}
                className="py-3.5 rounded-xl bg-slate-800/90 hover:bg-slate-700/90 active:bg-slate-600 text-rose-300 hover:text-white transition-all cursor-pointer shadow-sm border border-slate-700/50 min-h-[50px] flex items-center justify-center"
                title="Backspace"
              >
                <Delete className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Actions: Clear & Commit */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center gap-3">
          <button
            type="button"
            onClick={handleClear}
            className="px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs uppercase font-mono tracking-wider cursor-pointer min-h-[48px]"
          >
            {t.keypadClear}
          </button>

          <button
            type="button"
            onClick={handleCommit}
            disabled={!amountStr || parseFloat(amountStr) <= 0}
            className={`flex-1 py-3 px-5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg min-h-[48px] ${
              amountStr && parseFloat(amountStr) > 0
                ? 'bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white shadow-emerald-950'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed opacity-60'
            }`}
          >
            <Check className="w-5 h-5" />
            <span>
              {language === 'ml'
                ? `രേഖപ്പെടുത്തുക (₹${amountStr || '0'})`
                : `Save Entry (₹${amountStr || '0'})`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
