import React from 'react';
import { Language } from '../types/finance';
import { TRANSLATIONS } from '../utils/translations';
import { Plus, Settings, Globe, Eye, EyeOff } from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';

interface NavbarProps {
  onOpenAddModal: () => void;
  onOpenSettings: () => void;
  activeSection: string;
  onNavigate: (sectionId: string) => void;
  language: Language;
  onToggleLanguage: () => void;
  hideBalances: boolean;
  onToggleHideBalances: () => void;
  onOpenGulfConverter?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenAddModal,
  onOpenSettings,
  activeSection,
  onNavigate,
  language,
  onToggleLanguage,
  hideBalances,
  onToggleHideBalances,
  onOpenGulfConverter,
}) => {
  const t = TRANSLATIONS[language];

  return (
    <header className="sticky top-0 z-40 bg-slate-950/85 backdrop-blur-md border-b border-slate-800/80 px-4 sm:px-6 py-2.5 transition-colors">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 md:gap-8">
        {/* Zone 1: Brand Wordmark */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center font-bold text-emerald-400 text-lg">
            ₹
          </div>
          <span className="text-base sm:text-lg font-bold tracking-tight text-white whitespace-nowrap">
            {t.appName}
          </span>
        </div>

        {/* Zone 2: Navigation Links */}
        <nav className="hidden lg:flex items-center gap-4 text-xs font-medium text-slate-400 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => onNavigate('overview')}
            className={`transition-colors whitespace-nowrap cursor-pointer hover:text-white py-2 ${
              activeSection === 'overview' ? 'text-emerald-400 font-semibold' : ''
            }`}
          >
            {t.overview}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('sinking-funds')}
            className={`transition-colors whitespace-nowrap cursor-pointer hover:text-white py-2 ${
              activeSection === 'sinking-funds' ? 'text-emerald-400 font-semibold' : ''
            }`}
          >
            {language === 'ml' ? 'ഫണ്ടുകൾ' : 'Sinking Funds'}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('chitty-loans')}
            className={`transition-colors whitespace-nowrap cursor-pointer hover:text-white py-2 ${
              activeSection === 'chitty-loans' ? 'text-emerald-400 font-semibold' : ''
            }`}
          >
            {language === 'ml' ? 'ചിട്ടി & ലോൺ' : 'Chitty & Loans'}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('goals')}
            className={`transition-colors whitespace-nowrap cursor-pointer hover:text-white py-2 ${
              activeSection === 'goals' ? 'text-emerald-400 font-semibold' : ''
            }`}
          >
            {language === 'ml' ? 'ലക്ഷ്യങ്ങൾ' : 'Goals'}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('coach')}
            className={`transition-colors whitespace-nowrap cursor-pointer hover:text-white py-2 ${
              activeSection === 'coach' ? 'text-teal-400 font-semibold' : ''
            }`}
          >
            {language === 'ml' ? 'കോച്ച്' : 'Coach'}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('categories')}
            className={`transition-colors whitespace-nowrap cursor-pointer hover:text-white py-2 ${
              activeSection === 'categories' ? 'text-emerald-400 font-semibold' : ''
            }`}
          >
            {t.categoryBreakdown}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('timeline')}
            className={`transition-colors whitespace-nowrap cursor-pointer hover:text-white py-2 ${
              activeSection === 'timeline' ? 'text-emerald-400 font-semibold' : ''
            }`}
          >
            {t.timeline}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('simulator')}
            className={`transition-colors whitespace-nowrap cursor-pointer hover:text-white py-2 ${
              activeSection === 'simulator' ? 'text-emerald-400 font-semibold' : ''
            }`}
          >
            {t.simulator}
          </button>
        </nav>

        {/* Zone 3: Actions (Hide Balances, Language Toggle, Settings, Add Entry) */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Privacy / Mask Balances Eye Toggle */}
          <button
            type="button"
            onClick={onToggleHideBalances}
            className={`p-2 rounded-lg border transition-all cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center ${
              hideBalances
                ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                : 'bg-slate-900 border-slate-700/80 text-slate-300 hover:text-white hover:border-slate-600'
            }`}
            title={hideBalances ? t.showBalances : t.hideBalances}
            aria-label={hideBalances ? t.showBalances : t.hideBalances}
          >
            {hideBalances ? (
              <EyeOff className="w-4 h-4 text-amber-400" />
            ) : (
              <Eye className="w-4 h-4 text-slate-300" />
            )}
          </button>

          {/* Language Toggle Button: EN / മ */}
          <button
            type="button"
            onClick={onToggleLanguage}
            className="px-2.5 py-2 rounded-lg bg-slate-900 border border-slate-700/80 hover:border-emerald-500/80 text-xs font-medium text-slate-200 hover:text-emerald-300 transition-all cursor-pointer flex items-center gap-1.5 shadow-sm min-h-[44px]"
            title={language === 'en' ? 'മലയാളത്തിലേക്ക് മാറ്റുക' : 'Switch to English'}
            aria-label="Language Toggle"
          >
            <Globe className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span className="font-semibold text-white">
              {language === 'en' ? 'EN' : 'മല'}
            </span>
            <span className="text-[10px] text-slate-500 font-mono">/</span>
            <span className="text-[10px] text-slate-400">
              {language === 'en' ? 'മ' : 'EN'}
            </span>
          </button>

          {/* Gulf Pravasi Currency Quick Converter */}
          {onOpenGulfConverter && (
            <button
              type="button"
              onClick={onOpenGulfConverter}
              className="px-2 py-2 rounded-lg bg-slate-900 border border-slate-700/80 hover:border-cyan-500/80 text-xs font-mono font-bold text-cyan-300 hover:text-cyan-200 transition-all cursor-pointer flex items-center gap-1 shadow-sm min-h-[44px]"
              title={t.gulfSupportTitle}
              aria-label="Gulf Currency Converter"
            >
              <span className="text-sm">🇦🇪</span>
              <span className="text-[11px] font-bold">AED</span>
            </button>
          )}

          {/* PWA Install Button */}
          <PWAInstallButton language={language} variant="nav" />

          {/* Settings Button */}
          <button
            type="button"
            onClick={onOpenSettings}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-900 border border-transparent hover:border-slate-800 transition-colors cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
            title={t.settings}
            aria-label="Settings"
          >
            <Settings className="w-4 h-4" />
          </button>

          {/* Primary CTA: Add Entry */}
          <button
            type="button"
            onClick={onOpenAddModal}
            className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer shadow-sm shadow-emerald-950 whitespace-nowrap shrink-0 min-h-[44px]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{t.addEntry}</span>
            <span className="sm:hidden">+</span>
          </button>
        </div>
      </div>
    </header>
  );
};
