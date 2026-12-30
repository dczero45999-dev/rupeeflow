import React, { useState, useRef, useEffect } from 'react';
import { FinanceItem, FinancialMetrics, Language, UserSettings } from '../types/finance';
import { exportToCSV, exportToJSON, TemplateId } from '../utils/finance';
import { TRANSLATIONS, WEEKDAYS, getWeekdayName } from '../utils/translations';
import {
  X,
  Download,
  Upload,
  RefreshCw,
  Trash2,
  Shield,
  HardDrive,
  Check,
  Sparkles,
  AlertTriangle,
  Globe,
  CalendarCheck,
} from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: UserSettings;
  items: FinanceItem[];
  metrics: FinancialMetrics;
  onUpdateSettings: (newSettings: Partial<UserSettings>) => void;
  onResetAll: () => void;
  onRestoreSampleData: (templateId?: TemplateId) => void;
  onImportJSON: (importedItems: FinanceItem[], importedSettings: UserSettings) => void;
  language?: Language;
  onToggleLanguage?: () => void;
  onOpenGulfConverter?: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  items,
  metrics,
  onUpdateSettings,
  onResetAll,
  onRestoreSampleData,
  onImportJSON,
  language = 'en',
  onToggleLanguage,
  onOpenGulfConverter,
}) => {
  const t = TRANSLATIONS[language];
  const [balanceDraft, setBalanceDraft] = useState(settings.currentBalance.toString());
  const [savingsDraft, setSavingsDraft] = useState(settings.monthlySavingsGoal.toString());
  const [userNameDraft, setUserNameDraft] = useState(settings.userName || 'Friend');
  const [largeText, setLargeText] = useState(Boolean(settings.largeText));
  const [pinEnabled, setPinEnabled] = useState(Boolean(settings.pinEnabled));
  const [pinCodeDraft, setPinCodeDraft] = useState(settings.pinCode || '');
  const [weeklyPaydayEnabled, setWeeklyPaydayEnabled] = useState(Boolean(settings.weeklyPaydayEnabled));
  const [weeklyPaydayDay, setWeeklyPaydayDay] = useState(
    typeof settings.weeklyPaydayDay === 'number' ? settings.weeklyPaydayDay : 5
  );
  const [weeklyPaydayAmount, setWeeklyPaydayAmount] = useState(
    (settings.weeklyPaydayAmount || 5000).toString()
  );

  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [importError, setImportError] = useState('');
  const [isConfirmingReset, setIsConfirmingReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Sync inputs when settings change from outside or template load
  useEffect(() => {
    setBalanceDraft(settings.currentBalance.toString());
    setSavingsDraft(settings.monthlySavingsGoal.toString());
    setUserNameDraft(settings.userName || 'Friend');
    setLargeText(Boolean(settings.largeText));
    setPinEnabled(Boolean(settings.pinEnabled));
    setPinCodeDraft(settings.pinCode || '');
    setWeeklyPaydayEnabled(Boolean(settings.weeklyPaydayEnabled));
    setWeeklyPaydayDay(typeof settings.weeklyPaydayDay === 'number' ? settings.weeklyPaydayDay : 5);
    setWeeklyPaydayAmount((settings.weeklyPaydayAmount || 5000).toString());
  }, [
    settings.currentBalance,
    settings.monthlySavingsGoal,
    settings.userName,
    settings.largeText,
    settings.pinEnabled,
    settings.pinCode,
    settings.weeklyPaydayEnabled,
    settings.weeklyPaydayDay,
    settings.weeklyPaydayAmount,
    isOpen,
  ]);

  if (!isOpen) return null;

  const handleSavePreferences = (e: React.FormEvent) => {
    e.preventDefault();
    const balance = parseFloat(balanceDraft);
    const savings = parseFloat(savingsDraft);
    const paydayAmt = parseFloat(weeklyPaydayAmount) || 0;

    if (!isNaN(balance) && !isNaN(savings)) {
      onUpdateSettings({
        currentBalance: balance,
        monthlySavingsGoal: savings,
        userName: userNameDraft.trim() || 'Friend',
        largeText,
        pinEnabled,
        pinCode: pinCodeDraft.trim(),
        weeklyPaydayEnabled,
        weeklyPaydayDay,
        weeklyPaydayAmount: paydayAmt,
      });
      setSavedNotice(
        language === 'ml'
          ? 'വിവരങ്ങൾ സേവ് ചെയ്തു.'
          : 'Preferences updated and saved to localStorage.'
      );
      setTimeout(() => setSavedNotice(null), 2500);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError('');
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const parsed = JSON.parse(text);
        if (parsed && Array.isArray(parsed.items) && parsed.settings) {
          onImportJSON(parsed.items, parsed.settings);
          setSavedNotice(
            language === 'ml'
              ? 'ബാക്കപ്പ് വിജയകരമായി തിരിച്ചെടുത്തു.'
              : 'Backup file imported successfully.'
          );
          setTimeout(() => setSavedNotice(null), 2500);
        } else {
          setImportError(
            language === 'ml'
              ? 'തെറ്റായ ഫയൽ ഫോർമാറ്റ്.'
              : 'Invalid backup file format. Expected a valid RupeeFlow JSON backup.'
          );
        }
      } catch (err) {
        setImportError(
          language === 'ml' ? 'ഫയൽ വായിക്കാൻ കഴിഞ്ഞില്ല.' : 'Failed to parse the uploaded JSON file.'
        );
      }
    };
    reader.readAsText(file);
  };

  const handleApplyTemplate = (templateId: TemplateId, name: string) => {
    onRestoreSampleData(templateId);
    setSavedNotice(
      language === 'ml' ? `"${name}" നൽകി.` : `Loaded "${name}" template successfully.`
    );
    setTimeout(() => setSavedNotice(null), 2500);
  };

  const handleExecuteReset = () => {
    onResetAll();
    setIsConfirmingReset(false);
    setSavedNotice(
      language === 'ml'
        ? 'എല്ലാം മായ്ച്ചു. ₹0 ബാലൻസ്.'
        : 'All entries cleared. Fresh start active (₹0 balance).'
    );
    setTimeout(() => setSavedNotice(null), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-150">
      <div
        className="w-full max-w-lg rounded-2xl glass-card border border-slate-700 p-5 md:p-6 shadow-2xl relative max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div>
            <h3 className="text-base font-bold text-white">{t.settingsTitle}</h3>
            <p className="text-xs text-slate-400">{t.settingsSubtitle}</p>
          </div>
          <div className="flex items-center gap-2">
            {onToggleLanguage && (
              <button
                type="button"
                onClick={onToggleLanguage}
                className="px-2.5 py-1.5 bg-slate-900 border border-slate-700 hover:border-emerald-500 rounded-lg text-xs text-emerald-400 flex items-center gap-1 cursor-pointer min-h-[36px]"
                title="Switch Language"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>{language === 'en' ? 'മലയാളം' : 'English'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {savedNotice && (
          <div className="mt-3 p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-1.5 animate-in fade-in">
            <Check className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{savedNotice}</span>
          </div>
        )}

        {importError && (
          <div className="mt-3 p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
            {importError}
          </div>
        )}

        <div className="flex-1 overflow-y-auto custom-scrollbar space-y-5 py-4">
          {/* Section 1: Financial Constants & Weekly Payday */}
          <form onSubmit={handleSavePreferences} className="space-y-4">
            <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
              {t.coreConfiguration}
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-slate-400 block mb-1">
                  {t.currentBalance} (₹)
                </label>
                <input
                  type="number"
                  value={balanceDraft}
                  onChange={(e) => setBalanceDraft(e.target.value)}
                  className="w-full px-3 py-2 text-base sm:text-xs bg-slate-900 border border-slate-700 rounded-lg text-white font-mono focus:outline-none focus:border-emerald-500 min-h-[44px]"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-slate-400 block mb-1">
                  {t.monthlySavingsGoal} (₹)
                </label>
                <input
                  type="number"
                  value={savingsDraft}
                  onChange={(e) => setSavingsDraft(e.target.value)}
                  className="w-full px-3 py-2 text-base sm:text-xs bg-slate-900 border border-slate-700 rounded-lg text-white font-mono focus:outline-none focus:border-emerald-500 min-h-[44px]"
                />
              </div>
            </div>

            {/* Weekly Payday Configuration Box */}
            <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-emerald-300 flex items-center gap-1.5">
                  <CalendarCheck className="w-4 h-4 text-emerald-400" />
                  {t.weeklyPaydaySettingsTitle}
                </span>
                <label className="relative inline-flex items-center cursor-pointer min-h-[36px]">
                  <input
                    type="checkbox"
                    checked={weeklyPaydayEnabled}
                    onChange={(e) => setWeeklyPaydayEnabled(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
                </label>
              </div>

              {weeklyPaydayEnabled && (
                <div className="space-y-3 pt-2 border-t border-slate-800">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs text-slate-400 block mb-1">
                        {t.paydayAmountLabel}
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="100"
                        value={weeklyPaydayAmount}
                        onChange={(e) => setWeeklyPaydayAmount(e.target.value)}
                        className="w-full px-3 py-2 text-base sm:text-xs bg-slate-950 border border-slate-700 rounded-lg text-white font-mono min-h-[44px]"
                      />
                    </div>

                    <div>
                      <label className="text-xs text-slate-400 block mb-1">
                        {t.paydayDayLabel}
                      </label>
                      <select
                        value={weeklyPaydayDay}
                        onChange={(e) => setWeeklyPaydayDay(parseInt(e.target.value))}
                        className="w-full px-3 py-2 text-base sm:text-xs bg-slate-950 border border-slate-700 rounded-lg text-white min-h-[44px]"
                      >
                        {WEEKDAYS.map((w) => (
                          <option key={w.index} value={w.index}>
                            {getWeekdayName(w.index, language)}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    {t.paydayAutoScheduled}
                  </p>
                </div>
              )}
            </div>

            {/* User Name & Personalization */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-slate-400 block mb-1">
                  {t.namePrompt}
                </label>
                <input
                  type="text"
                  value={userNameDraft}
                  onChange={(e) => setUserNameDraft(e.target.value)}
                  placeholder="e.g. Rahul / അനന്യ"
                  className="w-full px-3 py-2 text-base sm:text-xs bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-emerald-500 min-h-[44px]"
                />
              </div>

              {/* Gulf Currency Quick Action */}
              <div className="flex flex-col justify-end">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenGulfConverter?.();
                  }}
                  className="w-full py-2.5 px-3 bg-slate-900 hover:bg-slate-800 text-cyan-300 text-xs font-semibold rounded-lg border border-cyan-500/30 flex items-center justify-center gap-2 cursor-pointer min-h-[44px]"
                >
                  <Globe className="w-4 h-4 text-cyan-400" />
                  <span>{t.gulfSupportTitle}</span>
                </button>
              </div>
            </div>

            {/* Accessibility & Security Controls Box */}
            <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-3">
              {/* Large Text Accessibility Toggle */}
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-slate-200 block">
                    {t.largeTextLabel}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    High contrast & increased font size
                  </span>
                </div>
                <label className="relative inline-flex items-center cursor-pointer min-h-[36px]">
                  <input
                    type="checkbox"
                    checked={largeText}
                    onChange={(e) => setLargeText(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
                </label>
              </div>

              {/* 4-Digit PIN Security Lock */}
              <div className="pt-2 border-t border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-semibold text-amber-300 block">
                      {t.pinSecurityTitle}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {t.pinSecuritySubtitle}
                    </span>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer min-h-[36px]">
                    <input
                      type="checkbox"
                      checked={pinEnabled}
                      onChange={(e) => setPinEnabled(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-amber-600"></div>
                  </label>
                </div>

                {pinEnabled && (
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">
                      {t.setPinPrompt} (4 Digits)
                    </label>
                    <input
                      type="password"
                      maxLength={4}
                      value={pinCodeDraft}
                      onChange={(e) => setPinCodeDraft(e.target.value.replace(/\D/g, ''))}
                      placeholder="e.g. 1234"
                      className="w-32 px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white font-mono text-center tracking-widest text-lg focus:outline-none focus:border-amber-500"
                    />
                  </div>
                )}
              </div>
            </div>

            <button
              type="submit"
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 hover:text-white rounded-lg border border-slate-700 transition-colors cursor-pointer min-h-[44px]"
            >
              {t.updatePreferences}
            </button>
          </form>

          {/* Section 2: Templates & Starter Kits */}
          <div className="pt-4 border-t border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                {t.templatesTitle}
              </h4>
              <span className="text-[11px] text-slate-400">1-Tap Load</span>
            </div>
            <p className="text-xs text-slate-400">{t.templatesSubtitle}</p>

            <div className="grid grid-cols-1 gap-2">
              {/* Template 1: Salaried */}
              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-white flex items-center gap-1.5">
                    <span>
                      {language === 'ml'
                        ? 'ശമ്പള ജീവനക്കാരൻ (Tech Job)'
                        : 'Salaried Tech Professional'}
                    </span>
                    <span className="text-[10px] text-emerald-400 bg-emerald-950/60 border border-emerald-800 px-1.5 py-0.2 rounded font-mono">
                      ₹95k
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 truncate mt-0.5">
                    {language === 'ml'
                      ? 'വാടക, കാർ ഇഎംഐ, എസ്ഐപി, പെട്രോൾ, പലചരക്ക്'
                      : 'Apartment Rent, Car EMI, SIP, Petrol & Fuel, Blinkit, OTT'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    handleApplyTemplate(
                      'salaried',
                      language === 'ml' ? 'ശമ്പള ജീവനക്കാരൻ' : 'Salaried Tech Professional'
                    )
                  }
                  className="shrink-0 px-3.5 py-2 bg-emerald-600/90 hover:bg-emerald-500 text-white rounded-lg text-xs font-medium transition-colors cursor-pointer flex items-center gap-1 min-h-[44px]"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Load</span>
                </button>
              </div>

              {/* Template 2: Freelancer */}
              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-white flex items-center gap-1.5">
                    <span>
                      {language === 'ml' ? 'ഫ്രീലാൻസർ / കൺസൾട്ടന്റ്' : 'Freelancer / Consultant'}
                    </span>
                    <span className="text-[10px] text-cyan-400 bg-cyan-950/60 border border-cyan-800 px-1.5 py-0.2 rounded font-mono">
                      ₹95k
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 truncate mt-0.5">
                    {language === 'ml'
                      ? 'ക്ലയന്റ് വരുമാനം, കോവർക്കിങ് ഡെസ്ക്, സോഫ്റ്റ്‌വെയർ'
                      : 'Two client retainers, WeWork desk, software cloud tools'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    handleApplyTemplate(
                      'freelancer',
                      language === 'ml' ? 'ഫ്രീലാൻസർ' : 'Freelancer / Consultant'
                    )
                  }
                  className="shrink-0 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700 rounded-lg text-xs font-medium transition-colors cursor-pointer flex items-center gap-1 min-h-[44px]"
                >
                  <RefreshCw className="w-3 h-3 text-cyan-400" />
                  <span>Load</span>
                </button>
              </div>

              {/* Template 3: Minimalist / Early Career */}
              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-white flex items-center gap-1.5">
                    <span>
                      {language === 'ml' ? 'ചെറിയ ബജറ്റ് / തുടക്കക്കാർ' : 'Early Career / Minimalist'}
                    </span>
                    <span className="text-[10px] text-amber-400 bg-amber-950/60 border border-amber-800 px-1.5 py-0.2 rounded font-mono">
                      ₹38k
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 truncate mt-0.5">
                    {language === 'ml'
                      ? 'സ്റ്റൈപ്പന്റ്, പിജി വാടക, ഭക്ഷണം, യാത്ര'
                      : 'Stipend/salary, shared PG rent, mess food, metro pass'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    handleApplyTemplate(
                      'minimal',
                      language === 'ml' ? 'ചെറിയ ബജറ്റ്' : 'Early Career / Minimalist'
                    )
                  }
                  className="shrink-0 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700 rounded-lg text-xs font-medium transition-colors cursor-pointer flex items-center gap-1 min-h-[44px]"
                >
                  <RefreshCw className="w-3 h-3 text-amber-400" />
                  <span>Load</span>
                </button>
              </div>
            </div>
          </div>

          {/* Section 3: Reset / Start Fresh with Inline Confirmation */}
          <div className="pt-4 border-t border-slate-800 space-y-3">
            <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider text-rose-400 flex items-center gap-1.5">
              <Trash2 className="w-3.5 h-3.5" />
              {t.resetSectionTitle}
            </h4>

            {isConfirmingReset ? (
              <div className="p-3.5 rounded-xl bg-rose-950/40 border border-rose-800/80 space-y-2.5">
                <div className="flex items-start gap-2 text-xs text-rose-300">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{t.confirmResetPrompt}</span>
                </div>
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleExecuteReset}
                    className="flex-1 py-2 px-3 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-xs font-medium transition-colors cursor-pointer shadow-sm shadow-rose-950 min-h-[44px]"
                  >
                    {t.confirmResetBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsConfirmingReset(false)}
                    className="py-2 px-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-medium transition-colors cursor-pointer min-h-[44px]"
                  >
                    {t.cancel}
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                <span className="text-xs text-slate-400">
                  {language === 'ml'
                    ? 'എല്ലാ ഇടപാടുകളും മായ്ച്ച് പുതിയ തുടക്കം കുറിക്കുക.'
                    : 'Wipe all transactions and start with a completely empty budget.'}
                </span>
                <button
                  type="button"
                  onClick={() => setIsConfirmingReset(true)}
                  className="shrink-0 px-3.5 py-2 bg-rose-950/60 hover:bg-rose-900/80 text-rose-300 border border-rose-800/80 rounded-lg text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5 min-h-[44px]"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{t.resetSectionTitle}</span>
                </button>
              </div>
            )}
          </div>

          {/* Section 3B: Progressive Web App (PWA) Install */}
          <div className="pt-4 border-t border-slate-800 space-y-2">
            <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
              {t.installApp}
            </h4>
            <PWAInstallButton language={language} variant="settings" />
          </div>

          {/* Section 4: Export & Backup */}
          <div className="pt-4 border-t border-slate-800 space-y-3">
            <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
              {t.dataExportBackup}
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => exportToCSV(items, metrics, settings.hideBalances)}
                className="flex items-center justify-center gap-2 p-3 bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-200 hover:text-white rounded-xl text-xs font-medium transition-colors cursor-pointer min-h-[44px]"
              >
                <Download className="w-4 h-4 text-emerald-400" />
                <span>{t.exportCsv}</span>
              </button>

              <button
                type="button"
                onClick={() => exportToJSON(items, settings)}
                className="flex items-center justify-center gap-2 p-3 bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-200 hover:text-white rounded-xl text-xs font-medium transition-colors cursor-pointer min-h-[44px]"
              >
                <HardDrive className="w-4 h-4 text-cyan-400" />
                <span>{t.downloadJsonBackup}</span>
              </button>
            </div>

            {/* Restore from JSON */}
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-3 bg-slate-900/60 border border-dashed border-slate-700 hover:border-slate-500 text-slate-400 hover:text-slate-200 rounded-xl text-xs transition-colors cursor-pointer min-h-[44px]"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{t.restoreJson}</span>
              </button>
            </div>
          </div>

          {/* Privacy Note */}
          <div className="p-3 rounded-xl bg-slate-900/40 border border-slate-800 flex items-start gap-2.5 text-[11px] text-slate-400">
            <Shield className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>{t.offlineNotice}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
