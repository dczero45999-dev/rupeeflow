import React, { useState } from 'react';
import { FinancialMetrics, Language, NightCheckIn, UserSettings } from '../types/finance';
import { formatINR } from '../utils/finance';
import { TRANSLATIONS } from '../utils/translations';
import { X, MoonStar, Flame, Sparkles, Check, CheckCircle2 } from 'lucide-react';

interface NightCheckInModalProps {
  isOpen: boolean;
  onClose: () => void;
  metrics: FinancialMetrics;
  settings: UserSettings;
  language: Language;
  onCompleteCheckIn: (checkIn: NightCheckIn) => void;
}

export const NightCheckInModal: React.FC<NightCheckInModalProps> = ({
  isOpen,
  onClose,
  metrics,
  settings,
  language,
  onCompleteCheckIn,
}) => {
  const t = TRANSLATIONS[language];

  const todayStr = new Date().toISOString().slice(0, 10);
  const alreadyCheckedIn = settings.lastCheckInDate === todayStr;

  const [selectedMood, setSelectedMood] = useState<'great' | 'okay' | 'overspent'>('great');
  const [noteText, setNoteText] = useState('');

  if (!isOpen) return null;

  const handleFinish = () => {
    const checkIn: NightCheckIn = {
      date: todayStr,
      mood: selectedMood,
      note: noteText.trim(),
      spentToday: Math.round(metrics.safeToSpendPerDay),
      savedToday: 100,
      timestamp: new Date().toISOString(),
    };

    onCompleteCheckIn(checkIn);
    onClose();
  };

  const moods: {
    id: 'great' | 'okay' | 'overspent';
    label: string;
    emoji: string;
    color: string;
  }[] = [
    { id: 'great', label: t.moodGreat, emoji: '😊', color: 'border-emerald-500 bg-emerald-500/20 text-emerald-300' },
    { id: 'okay', label: t.moodOkay, emoji: '😐', color: 'border-amber-500 bg-amber-500/20 text-amber-300' },
    { id: 'overspent', label: t.moodOverspent, emoji: '😣', color: 'border-rose-500 bg-rose-500/20 text-rose-300' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-slate-950 via-teal-950/60 to-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-teal-500/20 border border-teal-500/40 flex items-center justify-center text-teal-300 shadow-md">
              <MoonStar className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <span>{t.nightCheckInTitle}</span>
              </h3>
              <p className="text-xs text-slate-400">{t.nightCheckInSubtitle}</p>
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
          {alreadyCheckedIn ? (
            <div className="p-4 rounded-2xl bg-emerald-950/50 border border-emerald-500/40 text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
              <h4 className="text-sm font-bold text-emerald-200">
                {t.alreadyCheckedIn}
              </h4>
              <p className="text-xs text-slate-300">
                {language === 'ml'
                  ? `ഇന്നത്തെ സ്ട്രീക്ക് നിലനിർത്തി: ${settings.streakCount} ദിവസങ്ങൾ 🔥`
                  : `Current Streak active: ${settings.streakCount} days 🔥`}
              </p>
            </div>
          ) : (
            <>
              {/* Daily Streak Highlight */}
              <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
                    <Flame className="w-4 h-4 fill-amber-400" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-white block">
                      {t.dailyStreak}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {language === 'ml' ? 'ഇന്ന് പൂർത്തിയാക്കിയാൽ സ്ട്രീക്ക് കൂടും' : 'Check-in to extend your streak'}
                    </span>
                  </div>
                </div>
                <span className="text-lg font-black font-mono text-amber-400">
                  {settings.streakCount} 🔥
                </span>
              </div>

              {/* Mood Selector */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300 block">
                  {t.howWasToday}
                </label>
                <div className="grid grid-cols-1 gap-2">
                  {moods.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSelectedMood(m.id)}
                      className={`p-3 rounded-2xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                        selectedMood === m.id
                          ? `${m.color} font-bold shadow-sm`
                          : 'bg-slate-950/60 hover:bg-slate-900 border-slate-800 text-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="text-lg">{m.emoji}</span>
                        <span className="text-xs">{m.label}</span>
                      </div>
                      {selectedMood === m.id && <Check className="w-4 h-4 shrink-0" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Optional Note */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300 block">
                  {language === 'ml' ? 'ഇന്നത്തെ കുറിപ്പ് (ഓപ്ഷണൽ):' : 'Daily note (optional):'}
                </label>
                <input
                  type="text"
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder={t.nightNotePlaceholder}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white text-xs placeholder:text-slate-600 focus:outline-none focus:border-teal-500"
                />
              </div>
            </>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-slate-400 hover:text-white text-xs font-medium cursor-pointer"
          >
            {t.cancel}
          </button>

          {!alreadyCheckedIn && (
            <button
              type="button"
              onClick={handleFinish}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-emerald-950 cursor-pointer min-h-[40px]"
            >
              <Sparkles className="w-4 h-4" />
              <span>{t.completeCheckInBtn}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
