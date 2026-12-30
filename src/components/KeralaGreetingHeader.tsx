import React, { useState } from 'react';
import { Language, ThemeMode, UserSettings } from '../types/finance';
import { TRANSLATIONS } from '../utils/translations';
import {
  Sun,
  Moon,
  Flame,
  Edit2,
  Check,
  MoonStar,
  Sparkles,
} from 'lucide-react';

interface KeralaGreetingHeaderProps {
  settings: UserSettings;
  language: Language;
  onUpdateSettings: (partial: Partial<UserSettings>) => void;
  onOpenNightCheckIn: () => void;
}

export const KeralaGreetingHeader: React.FC<KeralaGreetingHeaderProps> = ({
  settings,
  language,
  onUpdateSettings,
  onOpenNightCheckIn,
}) => {
  const t = TRANSLATIONS[language];
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState(settings.userName || 'Friend');

  const theme = settings.theme || 'dark';
  const streak = settings.streakCount ?? 6;

  // Time of day greeting
  const hour = new Date().getHours();
  let timeGreeting = t.greetingHello;
  if (language === 'ml') {
    timeGreeting = t.greetingNamaskaram;
  } else {
    if (hour < 12) timeGreeting = 'Good Morning';
    else if (hour < 17) timeGreeting = 'Good Afternoon';
    else timeGreeting = 'Good Evening';
  }

  const handleToggleTheme = () => {
    const nextTheme: ThemeMode = theme === 'dark' ? 'light' : 'dark';
    onUpdateSettings({ theme: nextTheme });
  };

  const handleSaveName = () => {
    const trimmed = tempName.trim() || 'Friend';
    onUpdateSettings({ userName: trimmed });
    setIsEditingName(false);
  };

  return (
    <div className="relative overflow-hidden rounded-3xl p-5 sm:p-6 bg-gradient-to-r from-emerald-950/70 via-slate-900/90 to-teal-950/60 border border-emerald-500/30 shadow-2xl backdrop-blur-xl">
      {/* Subtle Kerala-Themed Inline SVG Illustration (Palms, Vallam Boat, Backwater Waves) */}
      <div className="absolute right-0 bottom-0 top-0 w-64 sm:w-80 pointer-events-none opacity-20 dark:opacity-25 flex items-end justify-end overflow-hidden">
        <svg
          viewBox="0 0 320 160"
          className="w-full h-full text-emerald-400"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Backwater ripples */}
          <path
            d="M 10 140 Q 60 135 110 140 T 210 140 T 310 140"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeOpacity="0.4"
          />
          <path
            d="M 30 150 Q 80 145 130 150 T 230 150 T 320 150"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeOpacity="0.3"
          />

          {/* Kerala Snake Boat / Vallam Silhouette */}
          <path
            d="M 130 138 C 145 138, 220 137, 270 128 C 280 126, 290 115, 298 96 C 294 118, 275 138, 250 141 C 210 143, 150 143, 130 138 Z"
            fill="currentColor"
            fillOpacity="0.5"
          />
          {/* Vallam Oarsmen silhouettes */}
          <circle cx="160" cy="133" r="2.5" fill="currentColor" fillOpacity="0.6" />
          <circle cx="180" cy="132" r="2.5" fill="currentColor" fillOpacity="0.6" />
          <circle cx="200" cy="131" r="2.5" fill="currentColor" fillOpacity="0.6" />
          <circle cx="220" cy="130" r="2.5" fill="currentColor" fillOpacity="0.6" />
          <circle cx="240" cy="128" r="2.5" fill="currentColor" fillOpacity="0.6" />

          {/* Coconut Palm Tree 1 */}
          <path
            d="M 285 145 Q 282 85 275 40"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
          />
          {/* Palm Fronds */}
          <path
            d="M 275 40 Q 250 25 230 35 M 275 40 Q 245 42 225 55 M 275 40 Q 295 18 315 28 M 275 40 Q 305 38 318 55 M 275 40 Q 275 10 270 0"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* Coconut Palm Tree 2 (Smaller) */}
          <path
            d="M 255 145 Q 252 95 245 60"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M 245 60 Q 225 48 210 56 M 245 60 Q 220 62 205 75 M 245 60 Q 262 44 278 52 M 245 60 Q 270 60 282 72"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </div>

      <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        {/* Left Side: Greeting & Editable Name */}
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xs uppercase tracking-widest font-bold text-emerald-400/90 flex items-center gap-1.5 font-mono">
              <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
              <span>{timeGreeting}</span>
            </span>

            {/* Daily Streak Badge */}
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-[11px] font-bold text-amber-300 shadow-sm">
              <Flame className="w-3.5 h-3.5 text-amber-400 fill-amber-400 animate-pulse" />
              <span>{t.streakDays.replace('{count}', streak.toString())}</span>
            </span>
          </div>

          {/* Name Display / Inline Edit */}
          <div className="flex items-center gap-2">
            {isEditingName ? (
              <div className="flex items-center gap-1.5 mt-1">
                <input
                  type="text"
                  value={tempName}
                  onChange={(e) => setTempName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSaveName()}
                  className="px-2.5 py-1 bg-slate-900 border border-emerald-500 rounded-lg text-white font-bold text-lg sm:text-2xl focus:outline-none"
                  autoFocus
                  maxLength={24}
                />
                <button
                  type="button"
                  onClick={handleSaveName}
                  className="p-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg cursor-pointer"
                  title="Save Name"
                >
                  <Check className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div
                onClick={() => {
                  setTempName(settings.userName || 'Friend');
                  setIsEditingName(true);
                }}
                className="group flex items-center gap-2 cursor-pointer"
                title="Click to edit name"
              >
                <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-white tracking-tight">
                  {language === 'ml' ? 'നമസ്കാരം, ' : 'Hello, '}
                  <span className="text-emerald-300 underline decoration-emerald-500/40 underline-offset-4 decoration-dashed group-hover:decoration-emerald-400">
                    {settings.userName || (language === 'ml' ? 'സുഹൃത്തേ' : 'Friend')}
                  </span>
                </h1>
                <Edit2 className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-300 opacity-60 group-hover:opacity-100 transition-opacity" />
              </div>
            )}
          </div>

          <p className="text-xs text-slate-300/80 max-w-md">
            {language === 'ml'
              ? 'ഇന്നത്തെ ബജറ്റും ചെലവുകളും സുരക്ഷിതമായി നിരീക്ഷിക്കൂ.'
              : 'Keep your cash flow disciplined and safe-to-spend on track.'}
          </p>
        </div>

        {/* Right Side: Theme Toggle & Night Check-in Action */}
        <div className="flex items-center gap-2.5 self-stretch sm:self-auto justify-end">
          {/* Day / Night Theme Toggle */}
          <button
            type="button"
            onClick={handleToggleTheme}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900/80 hover:bg-slate-800/90 border border-slate-700/80 hover:border-emerald-500/50 text-xs font-semibold text-slate-200 transition-all cursor-pointer shadow-lg min-h-[40px]"
            title={theme === 'dark' ? t.dayTheme : t.nightTheme}
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-4 h-4 text-amber-400" />
                <span>{t.dayTheme}</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-cyan-300" />
                <span>{t.nightTheme}</span>
              </>
            )}
          </button>

          {/* Night Check-in Button */}
          <button
            type="button"
            onClick={onOpenNightCheckIn}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white text-xs font-bold transition-all cursor-pointer shadow-md shadow-emerald-950/60 min-h-[40px]"
          >
            <MoonStar className="w-4 h-4 text-emerald-100" />
            <span className="hidden sm:inline">{t.nightCheckInTitle}</span>
            <span className="sm:hidden">Check-in</span>
          </button>
        </div>
      </div>
    </div>
  );
};
