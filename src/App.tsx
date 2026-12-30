import React, { useState, useEffect, useMemo } from 'react';
import {
  FinanceItem,
  UserSettings,
  DailyForecastPoint,
  Language,
  Category,
  SinkingFund,
  ChittyLoanItem,
  FinancialGoal,
  NightCheckIn,
} from './types/finance';
import {
  loadFinanceItems,
  saveFinanceItems,
  loadUserSettings,
  saveUserSettings,
  calculateFinancialMetrics,
  formatINR,
  TemplateId,
  getTemplateData,
  loadSinkingFunds,
  saveSinkingFunds,
  loadChittyLoans,
  saveChittyLoans,
  loadFinancialGoals,
  saveFinancialGoals,
  loadNightCheckIns,
  saveNightCheckIns,
} from './utils/finance';
import { TRANSLATIONS } from './utils/translations';
import { Navbar } from './components/Navbar';
import { KeralaGreetingHeader } from './components/KeralaGreetingHeader';
import { CoinJarCard } from './components/CoinJarCard';
import { SafeToSpendCard } from './components/SafeToSpendCard';
import { BentoSummaryCards } from './components/BentoSummaryCards';
import { VisualOverviewGraph } from './components/VisualOverviewGraph';
import { Budget503020Card } from './components/Budget503020Card';
import { CategoryBreakdownCard } from './components/CategoryBreakdownCard';
import { GoalTrackerCard } from './components/GoalTrackerCard';
import { SinkingFundsCard } from './components/SinkingFundsCard';
import { ChittyLoanTrackerCard } from './components/ChittyLoanTrackerCard';
import { OfflineMoneyCoach } from './components/OfflineMoneyCoach';
import { CashFlowTimeline } from './components/CashFlowTimeline';
import { WhatIfSimulator } from './components/WhatIfSimulator';
import { TransactionList } from './components/TransactionList';
import { TransactionModal } from './components/TransactionModal';
import { DayBreakdownModal } from './components/DayBreakdownModal';
import { SettingsModal } from './components/SettingsModal';
import { QuickLogBottomSheet } from './components/QuickLogBottomSheet';
import { SmartSmsModal } from './components/SmartSmsModal';
import { GulfConverterModal } from './components/GulfConverterModal';
import { PinLockScreen } from './components/PinLockScreen';
import { NightCheckInModal } from './components/NightCheckInModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import {
  Plus,
  ShieldCheck,
  AlertTriangle,
  Bell,
  X,
  CalendarCheck,
  Coins,
  FileText,
  Sparkles,
} from 'lucide-react';

export default function App() {
  // 1. Persistent State
  const [items, setItems] = useState<FinanceItem[]>(() => loadFinanceItems());
  const [settings, setSettings] = useState<UserSettings>(() => loadUserSettings());
  const [language, setLanguage] = useState<Language>(() => settings.language || 'en');
  const [hideBalances, setHideBalances] = useState<boolean>(() => Boolean(settings.hideBalances));
  const [sinkingFunds, setSinkingFunds] = useState<SinkingFund[]>(() => loadSinkingFunds());
  const [chittyLoans, setChittyLoans] = useState<ChittyLoanItem[]>(() => loadChittyLoans());
  const [goals, setGoals] = useState<FinancialGoal[]>(() => loadFinancialGoals());
  const [nightCheckIns, setNightCheckIns] = useState<NightCheckIn[]>(() => loadNightCheckIns());

  // Security Lock
  const [isUnlocked, setIsUnlocked] = useState<boolean>(
    () => !Boolean(settings.pinEnabled && settings.pinCode)
  );

  // 2. Modals & UI View State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isQuickLogOpen, setIsQuickLogOpen] = useState(false);
  const [isSmsModalOpen, setIsSmsModalOpen] = useState(false);
  const [isGulfModalOpen, setIsGulfModalOpen] = useState(false);
  const [isNightCheckInOpen, setIsNightCheckInOpen] = useState(false);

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

  // Theme & Accessibility synchronization
  useEffect(() => {
    if (settings.theme === 'light') {
      document.documentElement.classList.remove('dark');
    } else {
      document.documentElement.classList.add('dark');
    }
    if (settings.largeText) {
      document.documentElement.classList.add('large-text');
    } else {
      document.documentElement.classList.remove('large-text');
    }
  }, [settings.theme, settings.largeText]);

  // Sync with LocalStorage
  useEffect(() => {
    saveFinanceItems(items);
  }, [items]);

  useEffect(() => {
    saveUserSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveSinkingFunds(sinkingFunds);
  }, [sinkingFunds]);

  useEffect(() => {
    saveChittyLoans(chittyLoans);
  }, [chittyLoans]);

  useEffect(() => {
    saveFinancialGoals(goals);
  }, [goals]);

  useEffect(() => {
    saveNightCheckIns(nightCheckIns);
  }, [nightCheckIns]);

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

  // Transaction Handlers
  const handleSaveItem = (itemData: Omit<FinanceItem, 'id' | 'createdAt'> & { id?: string }) => {
    if (itemData.id) {
      setItems((prev) =>
        prev.map((i) => (i.id === itemData.id ? { ...i, ...itemData } : i))
      );
      showToast(
        language === 'ml'
          ? `"${itemData.title}" മാറ്റങ്ങൾ സേവ് ചെയ്തു`
          : `Updated "${itemData.title}"`
      );
    } else {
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

  const handleSaveMultipleItems = (newItems: Omit<FinanceItem, 'id' | 'createdAt'>[]) => {
    const createdList: FinanceItem[] = newItems.map((item, idx) => ({
      ...item,
      id: `item-${Date.now()}-${idx}`,
      createdAt: new Date().toISOString(),
    }));
    setItems((prev) => [...createdList, ...prev]);
    showToast(
      language === 'ml'
        ? `${createdList.length} ഇടപാടുകൾ വിജയകരമായി ചേർത്തു!`
        : `Successfully added ${createdList.length} parsed transactions!`
    );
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

  // Quick Save ₹100 Daily Jar
  const handleQuickSave100 = () => {
    const nextJar = (settings.dailySavingsJar ?? 1400) + 100;
    handleUpdateSettings({ dailySavingsJar: nextJar });
    const today = new Date();
    const newItem: FinanceItem = {
      id: `save100-${Date.now()}`,
      title: language === 'ml' ? 'ദിവസേനയുള്ള സമ്പാദ്യം (+₹100)' : 'Daily Micro-Save (+₹100)',
      amount: 100,
      type: 'expense',
      recurrence: 'one_time',
      dayOfMonth: today.getDate(),
      date: today.toISOString().slice(0, 10),
      category: 'SIP / Mutual Funds',
      note: 'Daily +₹100 coin jar deposit',
      isPaid: true,
      createdAt: today.toISOString(),
    };
    setItems((prev) => [newItem, ...prev]);
    showToast(t.quickSaveAdded);
  };

  // Sinking Funds Deposit Action
  const handleDepositToFund = (fundId: string, amount: number) => {
    setSinkingFunds((prev) =>
      prev.map((f) => (f.id === fundId ? { ...f, savedAmount: f.savedAmount + amount } : f))
    );
    const targetFund = sinkingFunds.find((f) => f.id === fundId);
    const today = new Date();
    const newItem: FinanceItem = {
      id: `fund-${Date.now()}`,
      title:
        language === 'ml'
          ? `${targetFund?.titleMl || 'ഫണ്ട്'} നിക്ഷേപം (+₹${amount})`
          : `${targetFund?.title || 'Sinking Fund'} Deposit (+₹${amount})`,
      amount,
      type: 'expense',
      recurrence: 'one_time',
      dayOfMonth: today.getDate(),
      date: today.toISOString().slice(0, 10),
      category: 'Festival & Sinking',
      note: `Deposit into ${targetFund?.title}`,
      isPaid: true,
      createdAt: today.toISOString(),
    };
    setItems((prev) => [newItem, ...prev]);
    showToast(
      language === 'ml'
        ? `${targetFund?.titleMl || 'ഫണ്ട്'}ിലേക്ക് ₹${amount} നിക്ഷേപിച്ചു!`
        : `Deposited ₹${amount} into ${targetFund?.title}!`
    );
  };

  // Payday Split Action
  const handleApplyPaydaySplit = (split: {
    needs: number;
    savings: number;
    wants: number;
    home: number;
  }) => {
    const today = new Date();
    const dateStr = today.toISOString().slice(0, 10);
    const splitItems: FinanceItem[] = [
      {
        id: `split-home-${Date.now()}`,
        title: language === 'ml' ? 'വീട്ടിലേക്ക് അയച്ചത് (10% Home)' : 'Sent Home to Family (10% Home)',
        amount: split.home,
        type: 'expense',
        recurrence: 'one_time',
        dayOfMonth: today.getDate(),
        date: dateStr,
        category: 'Home & Family',
        note: 'Payday automated split for parents/home',
        isPaid: true,
        createdAt: today.toISOString(),
      },
      {
        id: `split-save-${Date.now() + 1}`,
        title: language === 'ml' ? 'സമ്പാദ്യ വിഹിതം (20% Savings)' : 'Payday Savings Allocation (20%)',
        amount: split.savings,
        type: 'expense',
        recurrence: 'one_time',
        dayOfMonth: today.getDate(),
        date: dateStr,
        category: 'SIP / Mutual Funds',
        note: 'Payday automated savings & investments',
        isPaid: true,
        createdAt: today.toISOString(),
      },
    ];
    setItems((prev) => [...splitItems, ...prev]);
    showToast(t.paydaySplitSuccess);
  };

  // Chitty & Loan Handlers
  const handleTogglePaidChittyLoan = (id: string) => {
    setChittyLoans((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const nextPaid = !item.isPaidThisMonth;
          showToast(
            nextPaid
              ? language === 'ml'
                ? `"${item.titleMl}": ഈ മാസം നൽകി!`
                : `"${item.title}": Paid for this month!`
              : language === 'ml'
              ? `"${item.titleMl}": ബാക്കി`
              : `"${item.title}": Pending`
          );
          return { ...item, isPaidThisMonth: nextPaid };
        }
        return item;
      })
    );
  };

  const handleAddCustomLoan = (newLoan: ChittyLoanItem) => {
    setChittyLoans((prev) => [newLoan, ...prev]);
    showToast(
      language === 'ml'
        ? `"${newLoan.title}" ചിട്ടി/ലോൺ ചേർത്തു!`
        : `Added "${newLoan.title}" to tracker!`
    );
  };

  // Gulf Pravasi Currency Remittance Handler
  const handleAddConvertedIncome = (amount: number, note: string) => {
    const today = new Date();
    const newItem: FinanceItem = {
      id: `gulf-${Date.now()}`,
      title:
        language === 'ml'
          ? `പ്രവാസി കറൻസി ട്രാൻസ്ഫർ (${note})`
          : `Gulf Currency Remittance (${note})`,
      amount,
      type: 'income',
      recurrence: 'one_time',
      dayOfMonth: today.getDate(),
      date: today.toISOString().slice(0, 10),
      category: 'Salary',
      note: `Gulf remittance conversion: ${note}`,
      isPaid: true,
      createdAt: today.toISOString(),
    };
    setItems((prev) => [newItem, ...prev]);
    handleUpdateSettings({ currentBalance: settings.currentBalance + amount });
    showToast(
      language === 'ml'
        ? `പ്രവാസി വരുമാനം ₹${amount.toLocaleString('en-IN')} ചേർത്തു!`
        : `Added Gulf Remittance of ₹${amount.toLocaleString('en-IN')} to balance!`
    );
  };

  // Night Check-In Handler
  const handleCompleteNightCheckIn = (checkIn: NightCheckIn) => {
    setNightCheckIns((prev) => [checkIn, ...prev]);
    const isNewDay = settings.lastCheckInDate !== checkIn.date;
    const newStreak = isNewDay ? (settings.streakCount || 6) + 1 : settings.streakCount || 6;
    handleUpdateSettings({
      streakCount: newStreak,
      lastCheckInDate: checkIn.date,
    });
    showToast(t.checkInDone);
  };

  const handleResetAll = () => {
    const blankSettings: UserSettings = {
      currentBalance: 0,
      monthlySavingsGoal: 0,
      selectedMonth: new Date().getMonth(),
      selectedYear: new Date().getFullYear(),
      language,
      theme: settings.theme,
      userName: settings.userName,
      streakCount: 1,
      lastCheckInDate: '',
      dailySavingsJar: 0,
      largeText: settings.largeText,
      pinEnabled: false,
      pinCode: '',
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

  // Current month formatting
  const monthName = new Date(settings.selectedYear, settings.selectedMonth, 1).toLocaleDateString(
    language === 'ml' ? 'ml-IN' : 'en-US',
    { month: 'long', year: 'numeric' }
  );

  const isOverspending = metrics.isOverspending && !dismissedOverspendingAlert;
  const payday = metrics.weeklyPayday;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans pb-32 md:pb-20 selection:bg-emerald-500/30 selection:text-emerald-200 transition-colors">
      {/* 4-Digit Security PIN Overlay (if enabled & not yet unlocked) */}
      {!isUnlocked && settings.pinEnabled && settings.pinCode && (
        <PinLockScreen
          correctPin={settings.pinCode}
          onUnlocked={() => setIsUnlocked(true)}
          language={language}
        />
      )}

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
        onOpenGulfConverter={() => setIsGulfModalOpen(true)}
      />

      {/* Main Content Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 space-y-6">
        {/* FEATURE 1: Personalized Greeting Header (with Day/Night toggle, Streak badge, Kerala SVG) */}
        <KeralaGreetingHeader
          settings={settings}
          language={language}
          onUpdateSettings={handleUpdateSettings}
          onOpenNightCheckIn={() => setIsNightCheckInOpen(true)}
        />

        {/* Month Context Bar with Payday indicator & Fast SMS Log Trigger */}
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

            {/* Smart SMS / Quick Text Parser Trigger Pill */}
            <button
              type="button"
              onClick={() => setIsSmsModalOpen(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-emerald-500/30 text-xs font-medium text-emerald-300 cursor-pointer transition-all shadow-sm"
              title={t.pasteSmsBtn}
            >
              <FileText className="w-3.5 h-3.5 text-emerald-400" />
              <span>{t.pasteSmsBtn}</span>
            </button>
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

        {/* FEATURE 2A: "Left to Spend Today" Coin Jar & ₹100 Quick-Save Jar */}
        <section id="coin-jar" className="scroll-mt-20">
          <CoinJarCard
            metrics={metrics}
            settings={settings}
            items={items}
            language={language}
            hideBalances={hideBalances}
            onUpdateSettings={handleUpdateSettings}
            onQuickSave100={handleQuickSave100}
          />
        </section>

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

        {/* FEATURE 6: Payday Split & Festival / Annual Sinking Funds */}
        <section id="sinking-funds" className="scroll-mt-20">
          <SinkingFundsCard
            sinkingFunds={sinkingFunds}
            metrics={metrics}
            language={language}
            hideBalances={hideBalances}
            onUpdateSinkingFunds={setSinkingFunds}
            onDepositToFund={handleDepositToFund}
            onApplyPaydaySplit={handleApplyPaydaySplit}
          />
        </section>

        {/* FEATURE 7: Bills, EMI, KSFE Chitty & Gold Loan Tracker */}
        <section id="chitty-loans" className="scroll-mt-20">
          <ChittyLoanTrackerCard
            loans={chittyLoans}
            metrics={metrics}
            language={language}
            hideBalances={hideBalances}
            onTogglePaid={handleTogglePaidChittyLoan}
            onAddLoan={handleAddCustomLoan}
          />
        </section>

        {/* FEATURE 5: Goal Date, Spend Delay Impact & Chai Calculator */}
        <section id="goals" className="scroll-mt-20">
          <GoalTrackerCard
            goals={goals}
            metrics={metrics}
            language={language}
            hideBalances={hideBalances}
            onUpdateGoals={setGoals}
          />
        </section>

        {/* FEATURE 8: 100% Offline Money Coach ("Ask RupeeFlow") */}
        <section id="coach" className="scroll-mt-20">
          <OfflineMoneyCoach
            metrics={metrics}
            items={items}
            settings={settings}
            language={language}
            hideBalances={hideBalances}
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

      {/* Prominent Center Floating Action Button (FAB) + Mobile Bottom Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-30 bg-slate-950/95 backdrop-blur-lg border-t border-slate-800 p-2.5 pb-safe flex items-center justify-between gap-3 px-4 sm:px-6">
        {/* Left: Quick Today Safe Indicator */}
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 shrink-0 shadow-sm shadow-emerald-400/50" />
          <div className="truncate text-xs">
            <span className="text-slate-400">{t.safelyAvailableToday}: </span>
            <span className="font-bold text-white font-mono">
              {formatINR(metrics.safeToSpendPerDay, false, hideBalances)}
            </span>
          </div>
        </div>

        {/* Center Prominent FAB (+) for 2-Tap Quick Log */}
        <div className="relative -top-4 sm:static flex items-center">
          <button
            type="button"
            onClick={() => setIsQuickLogOpen(true)}
            className="flex items-center justify-center gap-1.5 px-4 py-3 sm:py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-extrabold text-xs sm:text-sm rounded-full sm:rounded-2xl shadow-xl shadow-emerald-950/80 border-2 border-emerald-300/40 cursor-pointer transition-transform active:scale-95 min-h-[48px]"
          >
            <Plus className="w-5 h-5 stroke-[2.5]" />
            <span className="hidden sm:inline">{t.quickLogTitle}</span>
            <span className="sm:hidden">{language === 'ml' ? 'ലോഗ്' : 'Log'}</span>
          </button>
        </div>

        {/* Right: Smart SMS Parser Action */}
        <button
          type="button"
          onClick={() => setIsSmsModalOpen(true)}
          className="shrink-0 flex items-center gap-1.5 px-3 py-2 bg-slate-900 hover:bg-slate-800 text-emerald-300 font-semibold text-xs rounded-xl border border-emerald-500/30 cursor-pointer min-h-[40px]"
          title={t.pasteSmsBtn}
        >
          <FileText className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{t.pasteSmsBtn}</span>
          <span className="sm:hidden">SMS</span>
        </button>
      </div>

      {/* Modals */}
      {/* 1. Add / Edit Standard Modal */}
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

      {/* 2. Fast 2-Tap Quick Log Bottom Sheet with Numeric Keypad */}
      <QuickLogBottomSheet
        isOpen={isQuickLogOpen}
        onClose={() => setIsQuickLogOpen(false)}
        onSaveItem={handleSaveItem}
        onOpenSmsModal={() => setIsSmsModalOpen(true)}
        language={language}
      />

      {/* 3. Smart SMS & Shorthand Logger Modal */}
      <SmartSmsModal
        isOpen={isSmsModalOpen}
        onClose={() => setIsSmsModalOpen(false)}
        onSaveItems={handleSaveMultipleItems}
        language={language}
      />

      {/* 4. Gulf Pravasi Currency Quick Converter Modal */}
      <GulfConverterModal
        isOpen={isGulfModalOpen}
        onClose={() => setIsGulfModalOpen(false)}
        language={language}
        settings={settings}
        onAddConvertedIncome={handleAddConvertedIncome}
      />

      {/* 5. Night "Close the Day" Check-in Modal */}
      <NightCheckInModal
        isOpen={isNightCheckInOpen}
        onClose={() => setIsNightCheckInOpen(false)}
        metrics={metrics}
        settings={settings}
        language={language}
        onCompleteCheckIn={handleCompleteNightCheckIn}
      />

      {/* 6. Day Breakdown Modal */}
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

      {/* 7. Settings & Data Modal */}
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
        onOpenGulfConverter={() => setIsGulfModalOpen(true)}
      />

      {/* Offline Connectivity Status Banner */}
      <OfflineIndicator language={language} />

      {/* Toast Feedback Notification */}
      {toastMessage && (
        <div className="fixed bottom-24 md:bottom-8 right-4 z-50 px-4 py-2.5 rounded-2xl bg-slate-900/95 border border-slate-700 text-white text-xs font-medium shadow-2xl animate-in slide-in-from-bottom-2 duration-150 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
