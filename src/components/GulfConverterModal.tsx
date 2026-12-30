import React, { useState } from 'react';
import { Language, UserSettings } from '../types/finance';
import { formatINR } from '../utils/finance';
import { TRANSLATIONS } from '../utils/translations';
import { X, Globe, ArrowRightLeft, PlusCircle, Check } from 'lucide-react';

interface GulfConverterModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  settings: UserSettings;
  onAddConvertedIncome: (inrAmount: number, note: string) => void;
}

type CurrencyCode = 'AED' | 'SAR' | 'QAR' | 'OMR' | 'KWD';

export const GulfConverterModal: React.FC<GulfConverterModalProps> = ({
  isOpen,
  onClose,
  language,
  settings,
  onAddConvertedIncome,
}) => {
  const t = TRANSLATIONS[language];

  const [selectedCurrency, setSelectedCurrency] = useState<CurrencyCode>('AED');
  const [foreignAmount, setForeignAmount] = useState<string>('500');

  const defaultRates: Record<CurrencyCode, number> = {
    AED: settings.customCurrencyRates?.AED || 23.2,
    SAR: settings.customCurrencyRates?.SAR || 22.6,
    QAR: settings.customCurrencyRates?.QAR || 23.3,
    OMR: settings.customCurrencyRates?.OMR || 220,
    KWD: settings.customCurrencyRates?.KWD || 275,
  };

  const [rate, setRate] = useState<number>(defaultRates.AED);

  if (!isOpen) return null;

  const currencyDetails: Record<
    CurrencyCode,
    { nameEn: string; nameMl: string; flag: string; symbol: string }
  > = {
    AED: { nameEn: 'UAE Dirham', nameMl: 'യുഎഇ ദിർഹം', flag: '🇦🇪', symbol: 'د.إ' },
    SAR: { nameEn: 'Saudi Riyal', nameMl: 'സൗദി റിയാൽ', flag: '🇸🇦', symbol: '﷼' },
    QAR: { nameEn: 'Qatari Riyal', nameMl: 'ഖത്തർ റിയാൽ', flag: '🇶🇦', symbol: 'ر.ق' },
    OMR: { nameEn: 'Omani Rial', nameMl: 'ഒമാൻ റിയാൽ', flag: '🇴🇲', symbol: 'ر.ع.' },
    KWD: { nameEn: 'Kuwaiti Dinar', nameMl: 'കുവൈറ്റ് ദിനാർ', flag: '🇰🇼', symbol: 'د.ك' },
  };

  const parsedAmt = parseFloat(foreignAmount) || 0;
  const inrAmount = Math.round(parsedAmt * rate);

  const handleCurrencySelect = (code: CurrencyCode) => {
    setSelectedCurrency(code);
    setRate(defaultRates[code]);
  };

  const handleAddDirectly = () => {
    if (inrAmount <= 0) return;
    const noteText = `${foreignAmount} ${selectedCurrency} @ ₹${rate}`;
    onAddConvertedIncome(inrAmount, noteText);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-3xl shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-4 sm:p-5 bg-slate-950/70 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-1.5">
                <span>{t.gulfSupportTitle}</span>
              </h3>
              <p className="text-xs text-slate-400">{t.gulfSupportSubtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 cursor-pointer min-h-[36px] min-w-[36px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4">
          {/* Currency Selector Chips */}
          <div className="grid grid-cols-5 gap-1.5">
            {(['AED', 'SAR', 'QAR', 'OMR', 'KWD'] as CurrencyCode[]).map((code) => {
              const info = currencyDetails[code];
              const isSelected = selectedCurrency === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => handleCurrencySelect(code)}
                  className={`p-2 rounded-xl text-center border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-cyan-500/20 text-cyan-200 border-cyan-500 shadow-sm font-bold'
                      : 'bg-slate-800/80 hover:bg-slate-800 text-slate-400 border-slate-700/60'
                  }`}
                >
                  <span className="text-base block">{info.flag}</span>
                  <span className="text-xs font-mono font-bold block mt-0.5">{code}</span>
                </button>
              );
            })}
          </div>

          {/* Foreign Currency Input */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-semibold text-slate-300">
              <span>{t.enterGulfAmount} ({selectedCurrency})</span>
              <span className="text-slate-400">
                {language === 'ml'
                  ? currencyDetails[selectedCurrency].nameMl
                  : currencyDetails[selectedCurrency].nameEn}
              </span>
            </div>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold font-mono text-cyan-400">
                {currencyDetails[selectedCurrency].symbol}
              </span>
              <input
                type="number"
                min="0"
                value={foreignAmount}
                onChange={(e) => setForeignAmount(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-slate-950 border border-slate-700 rounded-2xl text-white font-mono text-lg font-bold focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          {/* Exchange Rate Customizer */}
          <div className="flex items-center justify-between text-xs font-mono bg-slate-950/70 p-3 rounded-2xl border border-slate-800/80">
            <span className="text-slate-400">
              1 {selectedCurrency} = ₹
            </span>
            <div className="flex items-center gap-1.5">
              <span className="text-slate-400">Rate:</span>
              <input
                type="number"
                step="0.05"
                value={rate}
                onChange={(e) => setRate(parseFloat(e.target.value) || 1)}
                className="w-20 px-2 py-1 bg-slate-900 border border-slate-700 rounded-lg text-white font-mono text-xs font-bold text-right"
              />
            </div>
          </div>

          {/* Converted INR Output */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-950/60 to-slate-900 border border-emerald-500/40 text-center space-y-1 shadow-lg">
            <span className="text-xs font-mono text-slate-400 uppercase tracking-wider block">
              {t.equivalentInr}
            </span>
            <div className="text-3xl font-black font-mono text-emerald-400">
              {formatINR(inrAmount)}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-slate-400 hover:text-white text-xs font-semibold"
          >
            {t.cancel}
          </button>

          <button
            type="button"
            onClick={handleAddDirectly}
            disabled={inrAmount <= 0}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-emerald-950 cursor-pointer min-h-[40px]"
          >
            <PlusCircle className="w-4 h-4" />
            <span>
              {language === 'ml'
                ? `വരുമാനമായി ചേർക്കുക (${formatINR(inrAmount)})`
                : `Add as Inflow (${formatINR(inrAmount)})`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
