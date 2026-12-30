import React, { useState } from 'react';
import { Language } from '../types/finance';
import { TRANSLATIONS } from '../utils/translations';
import { Lock, Unlock, Shield, Delete, AlertCircle } from 'lucide-react';

interface PinLockScreenProps {
  correctPin: string;
  onUnlocked: () => void;
  language: Language;
}

export const PinLockScreen: React.FC<PinLockScreenProps> = ({
  correctPin,
  onUnlocked,
  language,
}) => {
  const t = TRANSLATIONS[language];
  const [pinInput, setPinInput] = useState('');
  const [hasError, setHasError] = useState(false);

  const handleKeyPress = (num: string) => {
    if (pinInput.length >= 4) return;
    const next = pinInput + num;
    setPinInput(next);
    setHasError(false);

    if (next.length === 4) {
      if (next === correctPin) {
        onUnlocked();
      } else {
        setHasError(true);
        setTimeout(() => {
          setPinInput('');
          setHasError(false);
        }, 800);
      }
    }
  };

  const handleBackspace = () => {
    setPinInput((prev) => prev.slice(0, -1));
    setHasError(false);
  };

  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center p-4 bg-slate-950 text-white select-none">
      <div className="w-full max-w-xs flex flex-col items-center space-y-6 text-center">
        {/* Brand Icon & Heading */}
        <div className="space-y-2">
          <div className="w-16 h-16 rounded-3xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 mx-auto shadow-2xl">
            <Lock className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-extrabold tracking-tight text-white">
            {t.pinSecurityTitle}
          </h2>
          <p className="text-xs text-slate-400">{t.setPinPrompt}</p>
        </div>

        {/* 4-Digit Dots */}
        <div className="flex items-center gap-4 py-2">
          {[0, 1, 2, 3].map((idx) => {
            const isFilled = pinInput.length > idx;
            return (
              <div
                key={idx}
                className={`w-4 h-4 rounded-full transition-all duration-200 ${
                  hasError
                    ? 'bg-rose-500 scale-110 shadow-lg shadow-rose-500/50'
                    : isFilled
                    ? 'bg-emerald-400 scale-110 shadow-lg shadow-emerald-500/50'
                    : 'bg-slate-800 border border-slate-700'
                }`}
              />
            );
          })}
        </div>

        {hasError && (
          <div className="text-xs text-rose-400 font-medium flex items-center gap-1.5 animate-bounce">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>{t.pinIncorrect}</span>
          </div>
        )}

        {/* Numeric Keypad */}
        <div className="grid grid-cols-3 gap-3 w-full pt-4">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
            <button
              key={digit}
              type="button"
              onClick={() => handleKeyPress(digit)}
              className="py-4 rounded-2xl bg-slate-900 hover:bg-slate-800 active:bg-slate-700 text-xl font-bold font-mono text-white border border-slate-800 shadow-md transition-all cursor-pointer min-h-[56px] flex items-center justify-center"
            >
              {digit}
            </button>
          ))}

          {/* Empty Cell */}
          <div />

          {/* 0 Button */}
          <button
            type="button"
            onClick={() => handleKeyPress('0')}
            className="py-4 rounded-2xl bg-slate-900 hover:bg-slate-800 active:bg-slate-700 text-xl font-bold font-mono text-white border border-slate-800 shadow-md transition-all cursor-pointer min-h-[56px] flex items-center justify-center"
          >
            0
          </button>

          {/* Backspace Button */}
          <button
            type="button"
            onClick={handleBackspace}
            className="py-4 rounded-2xl bg-slate-900 hover:bg-slate-800 active:bg-slate-700 text-slate-400 hover:text-white border border-slate-800 shadow-md transition-all cursor-pointer min-h-[56px] flex items-center justify-center"
            title="Delete"
          >
            <Delete className="w-6 h-6" />
          </button>
        </div>

        {/* Emergency Bypass */}
        <button
          type="button"
          onClick={onUnlocked}
          className="text-xs text-slate-500 hover:text-slate-400 underline underline-offset-4 pt-4 cursor-pointer"
        >
          {language === 'ml' ? 'സ്കിപ്പ് ചെയ്യുക (ഡെമോ മോഡ്)' : 'Bypass Lock (Demo Mode)'}
        </button>
      </div>
    </div>
  );
};
