import React, { useState } from 'react';
import { Category, FinanceItem, Language, ParsedSMS } from '../types/finance';
import { parseBankOrQuickSMS, formatINR } from '../utils/finance';
import { TRANSLATIONS } from '../utils/translations';
import {
  X,
  FileText,
  Sparkles,
  Check,
  Trash2,
  PlusCircle,
  Copy,
} from 'lucide-react';

interface SmartSmsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveItems: (items: Omit<FinanceItem, 'id' | 'createdAt'>[]) => void;
  language: Language;
}

export const SmartSmsModal: React.FC<SmartSmsModalProps> = ({
  isOpen,
  onClose,
  onSaveItems,
  language,
}) => {
  const t = TRANSLATIONS[language];
  const [inputText, setInputText] = useState('');
  const [parsedEntries, setParsedEntries] = useState<ParsedSMS[]>([]);
  const [hasAttemptedParse, setHasAttemptedParse] = useState(false);

  if (!isOpen) return null;

  const sampleSnippets = [
    {
      title: 'HDFC UPI',
      text: 'Paid Rs. 160.00 to Chai & Bakery on 29-Dec-26 via UPI. Ref 49219482',
    },
    {
      title: 'SBI Petrol',
      text: 'Debited INR 450.00 at IndianOil Petrol Pump on 29-12-26 via UPI.',
    },
    {
      title: 'Federal Bank',
      text: 'A/c XX402 debited by Rs 2,500.00 on 29-12-26 to KSFE CHITTY MANDATE.',
    },
    {
      title: 'Quick Shorthand',
      text: 'chai 15, petrol 100, auto 40, lunch 120',
    },
  ];

  const handleParse = () => {
    setHasAttemptedParse(true);
    const results = parseBankOrQuickSMS(inputText);
    setParsedEntries(results);
  };

  const handleSaveAll = () => {
    if (parsedEntries.length === 0) return;

    const itemsToSave: Omit<FinanceItem, 'id' | 'createdAt'>[] = parsedEntries.map((p) => {
      const today = new Date();
      return {
        title: p.merchant,
        amount: p.amount,
        type: p.type === 'credit' ? 'income' : 'expense',
        recurrence: 'one_time',
        dayOfMonth: today.getDate(),
        date: p.date,
        category: p.category,
        note: `Parsed from SMS: "${p.rawText.slice(0, 40)}..."`,
        isPaid: true,
      };
    });

    onSaveItems(itemsToSave);
    setInputText('');
    setParsedEntries([]);
    setHasAttemptedParse(false);
    onClose();
  };

  const handleRemoveEntry = (index: number) => {
    setParsedEntries((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpdateEntryCategory = (index: number, newCat: Category) => {
    setParsedEntries((prev) =>
      prev.map((entry, i) => (i === index ? { ...entry, category: newCat } : entry))
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-xl bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 sm:p-5 bg-slate-950/70 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <span>{t.pasteSmsTitle}</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono font-bold">
                  On-Device
                </span>
              </h3>
              <p className="text-xs text-slate-400">{t.pasteSmsDesc}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer min-h-[36px] min-w-[36px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
          {/* Text Input Area */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">
              {language === 'ml' ? 'എസ്.എം.എസ് അല്ലെങ്കിൽ കുറിപ്പുകൾ ഇവിടെ പേസ്റ്റ് ചെയ്യുക:' : 'Paste SMS or shorthand list here:'}
            </label>
            <textarea
              rows={3}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={t.pasteSmsPlaceholder}
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white text-xs sm:text-sm focus:outline-none focus:border-emerald-500 font-mono placeholder:text-slate-600"
            />
          </div>

          {/* Quick Sample Chips for fast testing */}
          <div className="space-y-1">
            <span className="text-[11px] font-mono text-slate-400">
              {language === 'ml' ? 'ഉദാഹരണങ്ങൾ പരിശോധിക്കാൻ ടാപ്പ് ചെയ്യുക:' : 'Tap to test sample:'}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {sampleSnippets.map((sample) => (
                <button
                  key={sample.title}
                  type="button"
                  onClick={() => {
                    setInputText(sample.text);
                    const results = parseBankOrQuickSMS(sample.text);
                    setParsedEntries(results);
                    setHasAttemptedParse(true);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700/80 text-[11px] font-medium text-slate-300 hover:text-white flex items-center gap-1 cursor-pointer"
                >
                  <Copy className="w-3 h-3 text-emerald-400" />
                  <span>{sample.title}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Parse Button */}
          <button
            type="button"
            onClick={handleParse}
            disabled={!inputText.trim()}
            className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-white font-bold text-xs flex items-center justify-center gap-2 border border-slate-700 cursor-pointer min-h-[40px]"
          >
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span>{t.parseBtn}</span>
          </button>

          {/* Parsed Preview Cards */}
          {hasAttemptedParse && (
            <div className="space-y-2 pt-2 border-t border-slate-800">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white uppercase font-mono tracking-wider flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{t.parsedItemsFound} ({parsedEntries.length})</span>
                </span>
              </div>

              {parsedEntries.length === 0 ? (
                <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 text-center text-xs text-amber-300">
                  {t.noItemsParsed}
                </div>
              ) : (
                <div className="space-y-2 max-h-56 overflow-y-auto">
                  {parsedEntries.map((entry, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-3"
                    >
                      <div className="space-y-0.5 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold font-mono text-emerald-400">
                            {formatINR(entry.amount)}
                          </span>
                          <span className="text-xs font-semibold text-white truncate">
                            {entry.merchant}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono">
                          <span>{entry.category}</span> · <span>{entry.date}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleRemoveEntry(idx)}
                          className="p-1.5 text-slate-400 hover:text-rose-400 rounded-lg hover:bg-slate-800 cursor-pointer"
                          title="Remove"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-slate-400 hover:text-white text-xs font-medium cursor-pointer"
          >
            {t.cancel}
          </button>

          <button
            type="button"
            onClick={handleSaveAll}
            disabled={parsedEntries.length === 0}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-emerald-950 cursor-pointer min-h-[40px]"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{t.saveAllParsed}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
