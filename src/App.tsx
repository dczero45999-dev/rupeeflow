import React, { useState, useEffect, useMemo } from 'react';
import { FinanceItem, UserSettings, DailyForecastPoint, Language, Category } from './types/finance';
import {
  loadFinanceItems,
  saveFinanceItems,
  loadUserSettings,
  saveUserSettings,
  calculateFinancialMetrics,
  formatINR,
  TemplateId,
  getTemplateData,
} from './utils/finance';
import { TRANSLATIONS } from './utils/translations';
import { Navbar } from './components/Navbar';
import { SafeToSpendCard } from './components/SafeToSpendCard';
import { BentoSummaryCards } from './components/BentoSummaryCards';
import { VisualOverviewGraph } from './components/VisualOverviewGraph';
import { Budget503020Card } from './components/Budget503020Card';
import { CategoryBreakdownCard } from './components/CategoryBreakdownCard';
import { CashFlowTimeline } from './components/CashFlowTimeline';
import { WhatIfSimulator } from './components/WhatIfSimulator';
import { TransactionList } from './components/TransactionList';
import { TransactionModal } from './components/TransactionModal';
import { DayBreakdownModal } from './components/DayBreakdownModal';
import { SettingsModal } from './components/SettingsModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import {
  Plus,
  ShieldCheck,
  AlertTriangle,
  Bell,
  X,
  CalendarCheck,
} from 'lucide-react';

export default function App() {
  // 1. Persistent State
  const [items, setItems] = useState<FinanceItem[]>(() => loadFinanceItems());
  const [settings, setSettings] = useState<UserSettings>(() => loadUserSettings());
  const [language, setLanguage] = useState<Language>(() => settings.language || 'en');
  const [hideBalances, setHideBalances] = useState<boolean>(() => Boolean(settings.hideBalances));

  // 2. Modals & UI View State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<FinanceItem | null>(null);
  const [defaultDayForAdd, setDefaultDayForAdd] = useState<number | undefined>(undefined);
  const [defaultCategoryForAdd, setDefaultCategoryForAdd] = useState<Category | undefined>(undefined);
  const [defaultAmountForAdd, setDefaultAmountForAdd] = useState<number | undefined>(undefined);
  const [selectedDayPoint, setSelectedDayPoint] = useState<DailyForecastPoint | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [showWhatIfSection, setShowWhatIfSection] = useState(true);
  const [activeSection, setActiveSection] = useState('overview');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [dismissedOverspendingAlert, setDismissedOverspendingAlert] = useState(false);

  const t = TRANSLATIONS[language];

  // Sync with LocalStorage whenever items or settings change
  useEffect(() => {
    saveFinanceItems(items);
  }, [items]);

  useEffect(() => {
    saveUserSettings(settings);
  }, [settings]);

  // Recalculate financial metrics live
  const metrics = useMemo(() => {
    return calculateFinancialMetrics(items, settings);
  }, [items, settings]);

  // Keep selectedDayPoint synced if an item changes
  useEffect(() => {
    if (selectedDayPoint) {
      const updated = metrics.forecastPoints.find((p) => p.day === selectedDayPoint.day);
      if (updated) {
        setSelectedDayPoint(updated);
      }
    }
  }, [metrics, selectedDayPoint]);

  // Toast feedback helper
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  };

  // Language Toggle Handler (persists in settings)
  const handleToggleLanguage = () => {
    const nextLang: Language = language === 'en' ? 'ml' : 'en';
    setLanguage(nextLang);
    setSettings((prev) => {
      const updated = { ...prev, language: nextLang };
      saveUserSettings(updated);
      return updated;
    });
    showToast(nextLang === 'ml' ? 'മലയാളം ഭാഷ തിരഞ്ഞെടുത്തു' : 'Switched to English');
  };

  // Privacy / Mask Balances Toggle Handler
  const handleToggleHideBalances = () => {
    const nextState = !hideBalances;
    setHideBalances(nextState);
    setSettings((prev) => {
      const updated = { ...prev, hideBalances: nextState };
      saveUserSettings(updated);
      return updated;
    });
    showToast(
      nextState
        ? language === 'ml'
          ? 'തുകകൾ മറച്ചു (₹••••)'
          : 'Balances masked for privacy'
        : language === 'ml'
        ? 'തുകകൾ കാണിക്കുന്നു'
        : 'Balances unmasked'
    );
  };

  // Browser Notification Trigger with in-app fallback
  const handleRequestNotification = async () => {
    if ('Notification' in window) {
      try {
        const perm = await Notification.requestPermission();
        if (perm === 'granted') {
          new Notification(t.overspendingAlertTitle, {
            body: metrics.overspendingReason || t.overspendingAlertDesc,
            icon: '/favicon.ico',
          });
          showToast(t.notificationsEnabled);
        } else {
          showToast(
            language === 'ml'
              ? 'അലേർട്ടുകൾ അനുവദിച്ചില്ല (ഇൻ-ആപ്പ് അലേർട്ടുകൾ സജീവമാണ്)'
              : 'Browser notifications restricted; in-app alerts active.'
          );
        }
      } catch (err) {
        showToast(
          language === 'ml' ? 'ഇൻ-ആപ്പ് അലേർട്ടുകൾ സജീവമാണ്' : 'In-app alert fallback active'
        );
      }
    } else {
      showToast(
        language === 'ml'
          ? 'ഇൻ-ആപ്പ് അലേർട്ടുകൾ സജീവമാണ്'
          : 'Browser notifications not supported; in-app alert active.'
      );
    }
  };

  // Handlers
  const handleSaveItem = (itemData: Omit<FinanceItem, 'id' | 'createdAt'> & { id?: string }) => {
    if (itemData.id) {
      // Edit
      setItems((prev) =>
        prev.map((i) => (i.id === itemData.id ? { ...i, ...itemData } : i))
      );
      showToast(
        language === 'ml'
          ? `"${itemData.title}" മാറ്റങ്ങൾ സേവ് ചെയ്തു`
          : `Updated "${itemData.title}"`
      );
    } else {
      // Create new
      const newItem: FinanceItem = {
        ...itemData,
        id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        createdAt: new Date().toISOString(),
      };
      setItems((prev) => [newItem, ...prev]);
      showToast(language === 'ml' ? `"${newItem.title}" ചേർത്തു` : `Added "${newItem.title}"`);
    }
    setEditingItem(null);
    setDefaultCategoryForAdd(undefined);
    setDefaultAmountForAdd(undefined);
    setIsAddModalOpen(false);
  };

  const handleDeleteItem = (id: string) => {
    const item = items.find((i) => i.id === id);
    setItems((prev) => prev.filter((i) => i.id !== id));
    showToast(
      language === 'ml'
        ? `"${item?.title || 'ഇടപാട്'}" നീക്കം ചെയ്തു`
        : `Removed "${item?.title || 'entry'}"`
    );
  };

  const handleTogglePaid = (id: string) => {
    setItems((prev) =>
      prev.map((i) => {
        if (i.id === id) {
          const nextPaid = !i.isPaid;
          const statusTxt = nextPaid
            ? language === 'ml'
              ? 'നൽകി'
              : 'Paid'
            : language === 'ml'
            ? 'ബാക്കി'
            : 'Pending';
          showToast(`"${i.title}": ${statusTxt}`);
          return { ...i, isPaid: nextPaid };
        }
        return i;
      })
    );
  };

  const handleUpdateSettings = (partial: Partial<UserSettings>) => {
    setSettings((prev) => {
      const updated = { ...prev, ...partial };
      if (partial.language) {
        setLanguage(partial.language);
      }
      if (typeof partial.hideBalances === 'boolean') {
        setHideBalances(partial.hideBalances);
      }
      saveUserSettings(updated);
      return updated;
    });
    showToast(language === 'ml' ? 'വിവരങ്ങൾ സേവ് ചെയ്തു' : 'Settings updated');
  };

  const handleResetAll = () => {
    const blankSettings: UserSettings = {
      currentBalance: 0,
      monthlySavingsGoal: 0,
      selectedMonth: new Date().getMonth(),
      selectedYear: new Date().getFullYear(),
      language,
      hideBalances: false,
      weeklyPaydayEnabled: false,
      weeklyPaydayDay: 5,
      weeklyPaydayAmount: 0,
    };
    setItems([]);
    setSettings(blankSettings);
    setHideBalances(false);
    saveFinanceItems([]);
    saveUserSettings(blankSettings);
    setSelectedDayPoint(null);
    showToast(
      language === 'ml'
        ? 'എല്ലാം മായ്ച്ചു. ₹0 ബാലൻസ്.'
        : 'Reset all data. Fresh start active (₹0 balance).'
    );
  };

  const handleRestoreSampleData = (templateId: TemplateId = 'salaried') => {
    const template = getTemplateData(templateId);
    const newSettings: UserSettings = {
      ...settings,
      ...template.settings,
      language,
      hideBalances: false,
    };
    setItems(template.items);
    setSettings(newSettings);
    setHideBalances(false);
    saveFinanceItems(template.items);
    saveUserSettings(newSettings);
    setSelectedDayPoint(null);
    const name =
      templateId === 'freelancer'
        ? language === 'ml'
          ? 'ഫ്രീലാൻസർ'
          : 'Freelancer'
        : templateId === 'minimal'
        ? language === 'ml'
          ? 'ചെറിയ ബജറ്റ്'
          : 'Early Career Minimal'
        : language === 'ml'
        ? 'ശമ്പള ജീവനക്കാരൻ'
        : 'Salaried Pro';
    showToast(language === 'ml' ? `"${name}" മാതൃക നൽകി.` : `Loaded "${name}" template.`);
  };

  const handleImportJSON = (importedItems: FinanceItem[], importedSettings: UserSettings) => {
    setItems(importedItems);
    setSettings(importedSettings);
    if (importedSettings.language) {
      setLanguage(importedSettings.language);
    }
    if (typeof importedSettings.hideBalances === 'boolean') {
      setHideBalances(importedSettings.hideBalances);
    }
    showToast(language === 'ml' ? 'ഡാറ്റ വിജയകരമായി തിരിച്ചെടുത്തു!' : 'Data imported successfully!');
  };

  const handleCommitWhatIf = (newItem: Omit<FinanceItem, 'id' | 'createdAt'>) => {
    const created: FinanceItem = {
      ...newItem,
      id: `item-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setItems((prev) => [created, ...prev]);
    showToast(
      language === 'ml'
        ? `"${created.title}" (${formatINR(created.amount, false, hideBalances)}) ബജറ്റിലേക്ക് ചേർത്തു!`
        : `Committed "${created.title}" (${formatINR(created.amount, false, hideBalances)}) to budget!`
    );
  };

  // Dedicated Quick Petrol Preset Action (1-Tap)
  const handleAddQuickPetrol = (amount: number) => {
    const today = new Date();
    const newItem: FinanceItem = {
      id: `petrol-${Date.now()}`,
      title: language === 'ml' ? `പെട്രോൾ റീഫിൽ (₹${amount})` : `Petrol Refill (₹${amount})`,
      amount,
      type: 'expense',
      recurrence: 'one_time',
      dayOfMonth: Math.min(today.getDate(), metrics.daysInMonth),
      category: 'Petrol & Fuel',
      note: language === 'ml' ? 'പെട്ടെന്ന് ചേർത്തത് (1-ടാപ്പ്)' : 'Quick Refill (1-Tap)',
      isPaid: true,
      createdAt: today.toISOString(),
    };
    setItems((prev) => [newItem, ...prev]);
    showToast(
      language === 'ml'
        ? `ഇന്ധന ചെലവ് ₹${amount} ചേർത്തു!`
        : `Logged ₹${amount} for Petrol / Fuel!`
    );
  };

  // Dedicated Quick Pocket Money Preset Action (1-Tap)
  const handleAddQuickPocketMoney = (amount: number) => {
    const today = new Date();
    const newItem: FinanceItem = {
      id: `pocket-${Date.now()}`,
      title: language === 'ml' ? `പോക്കറ്റ് മണി (₹${amount})` : `Pocket Money (₹${amount})`,
      amount,
      type: 'expense',
      recurrence: 'one_time',
      dayOfMonth: Math.min(today.getDate(), metrics.daysInMonth),
      category: 'Pocket Money',
      note: language === 'ml' ? 'പെട്ടെന്ന് ചേർത്തത് (1-ടാപ്പ്)' : 'Quick Log (1-Tap)',
      isPaid: true,
      createdAt: today.toISOString(),
    };
    setItems((prev) => [newItem, ...prev]);
    showToast(
      language === 'ml'
        ? `പോക്കറ്റ് മണി ₹${amount} ചേർത്തു!`
        : `Logged ₹${amount} for Pocket Money!`
    );
  };

  const handleNavigate = (sectionId: string) => {
    setActiveSection(sectionId);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Current month formatting (supports Malayalam locale)
  const monthName = new Date(settings.selectedYear, settings.selectedMonth, 1).toLocaleDateString(
    language === 'ml' ? 'ml-IN' : 'en-US',
    { month: 'long', year: 'numeric' }
  );

  const isOverspending = metrics.isOverspending && !dismissedOverspendingAlert;
  const payday = metrics.weeklyPayday;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans pb-28 md:pb-16 selection:bg-emerald-500/30 selection:text-emerald-200">
      {/* Top Navbar */}
      <Navbar
        onOpenAddModal={() => {
          setEditingItem(null);
          setDefaultCategoryForAdd(undefined);
          setDefaultAmountForAdd(undefined);
          setDefaultDayForAdd(new Date().getDate());
          setIsAddModalOpen(true);
        }}
        onOpenSettings={() => setIsSettingsOpen(true)}
        activeSection={activeSection}
        onNavigate={handleNavigate}
        language={language}
        onToggleLanguage={handleToggleLanguage}
        hideBalances={hideBalances}
        onToggleHideBalances={handleToggleHideBalances}
      />

      {/* Main Content Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 space-y-6">
        {/* Month Context Bar with Payday indicator */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-slate-800/60">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs uppercase font-semibold tracking-wider text-slate-400">
              {t.activeForecastCycle}
            </span>
            <span className="text-sm font-bold text-white font-mono bg-slate-900 border border-slate-800 px-2.5 py-1 rounded-lg">
              {monthName}
            </span>

            {/* Weekly Payday Header Pill */}
            {payday.enabled && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-950/50 border border-emerald-500/40 text-xs font-mono text-emerald-300">
                <CalendarCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>
                  {t.nextPayday}: {payday.daysUntilNext === 0 ? t.paydayToday : t.inDays.replace('{days}', payday.daysUntilNext.toString())} ({formatINR(payday.amount, false, hideBalances)})
                </span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-4 text-xs font-mono text-slate-400">
            <div>
              <span>{t.currentBank} </span>
              <strong className="text-white">
                {formatINR(settings.currentBalance, false, hideBalances)}
              </strong>
            </div>
            <span>·</span>
            <div>
              <span>{t.monthSavingsTarget} </span>
              <strong className="text-emerald-400">
                {formatINR(settings.monthlySavingsGoal, false, hideBalances)}
              </strong>
            </div>
          </div>
        </div>

        {/* FEATURE 2: Overspending In-App Alert Banner */}
        {isOverspending && (
          <div className="p-4 rounded-2xl bg-gradient-to-r from-rose-950/80 via-slate-900 to-amber-950/70 border border-rose-500/50 shadow-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-in slide-in-from-top-2 duration-200">
            <div className="flex items-start sm:items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400 shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-rose-200 flex items-center gap-2">
                  <span>{t.overspendingAlertTitle}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/30 text-rose-200 font-mono">
                    Warning
                  </span>
                </h4>
                <p className="text-xs text-rose-300/90 mt-0.5">
                  {metrics.overspendingReason || t.overspendingAlertDesc}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
              <button
                type="button"
                onClick={handleRequestNotification}
                className="px-3 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-xs font-medium text-rose-200 hover:text-white flex items-center gap-1.5 cursor-pointer min-h-[36px]"
              >
                <Bell className="w-3.5 h-3.5 text-rose-300" />
                <span>{t.enableNotifications}</span>
              </button>
              <button
                type="button"
                onClick={() => setDismissedOverspendingAlert(true)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer min-h-[36px] min-w-[36px] flex items-center justify-center"
                title={t.dismiss}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* SECTION 1: Safe-to-Spend Hero Engine */}
        <section id="overview" className="scroll-mt-20">
          <SafeToSpendCard
            metrics={metrics}
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onOpenWhatIf={() => {
              setShowWhatIfSection(true);
              handleNavigate('simulator');
            }}
            language={language}
          />
        </section>

        {/* SECTION 2: Bento Grid Summary Cards & Cash Flow Curve */}
        <section className="space-y-4">
          <BentoSummaryCards
            metrics={metrics}
            settings={settings}
            onUpdateBalance={(newBal) => handleUpdateSettings({ currentBalance: newBal })}
            onSelectDay={(dayNum) => {
              const pt = metrics.forecastPoints.find((p) => p.day === dayNum);
              if (pt) setSelectedDayPoint(pt);
            }}
            language={language}
          />
        </section>

        {/* SECTION 2A: Simple Interactive Graph (Visual Overview) */}
        <section id="visual-graph" className="scroll-mt-20">
          <VisualOverviewGraph
            metrics={metrics}
            items={items}
            settings={settings}
            language={language}
          />
        </section>

        {/* SECTION 2B: 50/30/20 Budget Rule Card */}
        <section id="budget-503020" className="scroll-mt-20">
          <Budget503020Card
            metrics={metrics.budget503020}
            settings={settings}
            language={language}
          />
        </section>

        {/* SECTION 2C: Category Breakdown Card with Dedicated Petrol & Pocket Money Logs */}
        <section id="categories" className="scroll-mt-20">
          <CategoryBreakdownCard
            items={items}
            settings={settings}
            language={language}
            onAddQuickPetrol={handleAddQuickPetrol}
            onAddQuickPocketMoney={handleAddQuickPocketMoney}
            onOpenAddModal={(defaultCat, defaultAmt) => {
              setEditingItem(null);
              setDefaultCategoryForAdd(defaultCat as Category);
              setDefaultAmountForAdd(defaultAmt);
              setDefaultDayForAdd(new Date().getDate());
              setIsAddModalOpen(true);
            }}
            onTogglePaid={handleTogglePaid}
          />
        </section>

        {/* SECTION 3: Interactive Cash Flow Timeline (Days 1–31) */}
        <section id="timeline" className="scroll-mt-20">
          <CashFlowTimeline
            metrics={metrics}
            onSelectDay={(dayPt) => setSelectedDayPoint(dayPt)}
            selectedDay={selectedDayPoint?.day}
            language={language}
            hideBalances={hideBalances}
          />
        </section>

        {/* SECTION 4: What-If Purchase Simulator */}
        <section id="simulator" className="scroll-mt-20">
          {showWhatIfSection && (
            <WhatIfSimulator
              currentMetrics={metrics}
              settings={settings}
              items={items}
              onCommitPurchase={handleCommitWhatIf}
              language={language}
              hideBalances={hideBalances}
            />
          )}
        </section>

        {/* SECTION 5: Schedule & Recurring Manager */}
        <section id="manager" className="scroll-mt-20">
          <TransactionList
            items={items}
            onTogglePaid={handleTogglePaid}
            onEditItem={(item) => {
              setEditingItem(item);
              setDefaultCategoryForAdd(item.category);
              setDefaultAmountForAdd(item.amount);
              setIsAddModalOpen(true);
            }}
            onDeleteItem={handleDeleteItem}
            onOpenAddModal={() => {
              setEditingItem(null);
              setDefaultCategoryForAdd(undefined);
              setDefaultAmountForAdd(undefined);
              setDefaultDayForAdd(new Date().getDate());
              setIsAddModalOpen(true);
            }}
            onLoadTemplate={handleRestoreSampleData}
            language={language}
            hideBalances={hideBalances}
          />
        </section>
      </main>

      {/* Floating Bottom Quick Bar for Mobile (iOS safe area inset supported) */}
      <div className="fixed bottom-0 left-0 right-0 z-30 md:hidden bg-slate-950/95 backdrop-blur-lg border-t border-slate-800 p-3 pb-safe flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 shrink-0 shadow-sm shadow-emerald-400/50" />
          <div className="truncate text-xs">
            <span className="text-slate-400">{t.safelyAvailableToday}: </span>
            <span className="font-bold text-white font-mono">
              {formatINR(metrics.safeToSpendPerDay, false, hideBalances)}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingItem(null);
            setDefaultCategoryForAdd(undefined);
            setDefaultAmountForAdd(undefined);
            setDefaultDayForAdd(new Date().getDate());
            setIsAddModalOpen(true);
          }}
          className="shrink-0 flex items-center gap-1.5 px-4 py-2.5 bg-emerald-600 active:bg-emerald-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-emerald-950 min-h-[44px]"
        >
          <Plus className="w-4 h-4" />
          <span>{t.addEntry}</span>
        </button>
      </div>

      {/* Modals */}
      {/* 1. Add / Edit Transaction Modal */}
      <TransactionModal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingItem(null);
          setDefaultCategoryForAdd(undefined);
          setDefaultAmountForAdd(undefined);
        }}
        onSave={handleSaveItem}
        initialItem={editingItem}
        defaultDay={defaultDayForAdd}
        defaultCategory={defaultCategoryForAdd}
        defaultAmount={defaultAmountForAdd}
        language={language}
      />

      {/* 2. Day Breakdown Modal (Flow: Opening -> Inflow -> Outflow -> Closing) */}
      <DayBreakdownModal
        dayPoint={selectedDayPoint}
        onClose={() => setSelectedDayPoint(null)}
        onTogglePaid={handleTogglePaid}
        onAddNewForDay={(dayNum) => {
          setSelectedDayPoint(null);
          setEditingItem(null);
          setDefaultCategoryForAdd(undefined);
          setDefaultAmountForAdd(undefined);
          setDefaultDayForAdd(dayNum);
          setIsAddModalOpen(true);
        }}
        onDeleteItem={handleDeleteItem}
        language={language}
        hideBalances={hideBalances}
      />

      {/* 3. Settings & Data Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        items={items}
        metrics={metrics}
        onUpdateSettings={handleUpdateSettings}
        onResetAll={handleResetAll}
        onRestoreSampleData={handleRestoreSampleData}
        onImportJSON={handleImportJSON}
        language={language}
        onToggleLanguage={handleToggleLanguage}
      />

      {/* Offline Connectivity Status Banner */}
      <OfflineIndicator language={language} />

      {/* Toast Feedback Notification */}
      {toastMessage && (
        <div className="fixed bottom-20 md:bottom-6 right-4 z-50 px-4 py-2.5 rounded-xl bg-slate-900/95 border border-slate-700 text-white text-xs font-medium shadow-2xl animate-in slide-in-from-bottom-2 duration-150 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
