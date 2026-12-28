import {
  Budget503020Metrics,
  Category,
  CategorySpend,
  DailyForecastPoint,
  FinanceItem,
  FinancialMetrics,
  UserSettings,
  WeeklyPaydayInfo,
  WhatIfState,
} from '../types/finance';
import { getWeekdayName } from './translations';

export const STORAGE_KEYS = {
  ITEMS: 'rupeeflow_finance_items_v1',
  SETTINGS: 'rupeeflow_user_settings_v1',
};

export const INITIAL_SETTINGS: UserSettings = {
  currentBalance: 76500,
  monthlySavingsGoal: 20000,
  selectedMonth: new Date().getMonth(),
  selectedYear: new Date().getFullYear(),
  language: 'en',
  hideBalances: false,
  weeklyPaydayEnabled: true,
  weeklyPaydayDay: 5, // Friday
  weeklyPaydayAmount: 5000,
};

export const INITIAL_ITEMS: FinanceItem[] = [
  {
    id: 'sample-1',
    title: 'Salary Credit (Tech Corp)',
    amount: 95000,
    type: 'income',
    recurrence: 'recurring',
    dayOfMonth: 1,
    category: 'Salary',
    note: 'Direct deposit into salary account',
    isPaid: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'sample-2',
    title: 'Apartment Rent',
    amount: 22000,
    type: 'expense',
    recurrence: 'recurring',
    dayOfMonth: 5,
    category: 'Housing / Rent',
    note: 'UPI transfer to landlord',
    isPaid: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'sample-3',
    title: 'Zerodha Parag Parikh Flexi Cap SIP',
    amount: 10000,
    type: 'expense',
    recurrence: 'recurring',
    dayOfMonth: 7,
    category: 'SIP / Mutual Funds',
    note: 'Auto-debit for long-term wealth',
    isPaid: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'sample-4',
    title: 'HDFC Car Loan EMI',
    amount: 11450,
    type: 'emi',
    recurrence: 'recurring',
    dayOfMonth: 10,
    category: 'Loan / EMI',
    note: 'Auto-debit ECS mandate',
    isPaid: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'sample-5',
    title: 'Blinkit & Nature Basket Groceries',
    amount: 4500,
    type: 'expense',
    recurrence: 'recurring',
    dayOfMonth: 12,
    category: 'Groceries & Provisions',
    note: 'Weekly essentials & pantry restock',
    isPaid: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'sample-6',
    title: 'Electricity (Bescom) & Airtel Fiber',
    amount: 2850,
    type: 'expense',
    recurrence: 'recurring',
    dayOfMonth: 15,
    category: 'Utilities & Bills',
    note: 'Utility bill payments',
    isPaid: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'sample-7',
    title: 'IndianOil Petrol (Car Full Tank)',
    amount: 3200,
    type: 'expense',
    recurrence: 'recurring',
    dayOfMonth: 16,
    category: 'Petrol & Fuel',
    note: 'Monthly commute refuels',
    isPaid: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'sample-weekly-petrol',
    title: 'Weekly Petrol & Bike Refill',
    amount: 350,
    type: 'expense',
    recurrence: 'weekly',
    dayOfMonth: 1,
    dayOfWeek: 1, // Monday
    category: 'Petrol & Fuel',
    note: 'Weekly fuel top-up for city transit',
    isPaid: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'sample-weekly-pocket',
    title: 'Weekly Pocket Money Allowance',
    amount: 1000,
    type: 'expense',
    recurrence: 'weekly',
    dayOfMonth: 1,
    dayOfWeek: 6, // Saturday
    category: 'Pocket Money',
    note: 'Discretionary weekend spending cash',
    isPaid: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'sample-12',
    title: 'HPCL Petrol Refill (Bike)',
    amount: 500,
    type: 'expense',
    recurrence: 'one_time',
    dayOfMonth: 8,
    category: 'Petrol & Fuel',
    note: 'City commute tank refill',
    isPaid: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'sample-8',
    title: 'Freelance UX Design Retainer',
    amount: 24000,
    type: 'income',
    recurrence: 'recurring',
    dayOfMonth: 18,
    category: 'Freelance',
    note: 'Milestone 2 payment payout',
    isPaid: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'sample-9',
    title: 'OTT Bundles (Netflix, Prime, Spotify)',
    amount: 1299,
    type: 'expense',
    recurrence: 'recurring',
    dayOfMonth: 20,
    category: 'Subscriptions / OTT',
    note: 'Credit card recurring auto-charge',
    isPaid: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'sample-10',
    title: 'HDFC Ergo Health & Term Insurance',
    amount: 3800,
    type: 'expense',
    recurrence: 'recurring',
    dayOfMonth: 24,
    category: 'Insurance',
    note: 'Family health coverage monthly share',
    isPaid: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'sample-11',
    title: 'Weekend Social & Dining',
    amount: 3500,
    type: 'expense',
    recurrence: 'one_time',
    dayOfMonth: 26,
    category: 'Dining & Outing',
    note: 'Team dinner & family brunch',
    isPaid: false,
    createdAt: new Date().toISOString(),
  },
];

export const FREELANCER_ITEMS: FinanceItem[] = [
  {
    id: 'free-1',
    title: 'Primary Client Retainer (Fintech UI)',
    amount: 55000,
    type: 'income',
    recurrence: 'recurring',
    dayOfMonth: 2,
    category: 'Freelance',
    note: 'Monthly recurring design retainer',
    isPaid: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'free-2',
    title: 'WeWork Coworking Desk Mandate',
    amount: 8500,
    type: 'expense',
    recurrence: 'recurring',
    dayOfMonth: 5,
    category: 'Housing / Rent',
    note: 'Dedicated desk subscription',
    isPaid: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'free-3',
    title: 'Nifty 50 Index Fund SIP',
    amount: 8000,
    type: 'expense',
    recurrence: 'recurring',
    dayOfMonth: 8,
    category: 'SIP / Mutual Funds',
    note: 'Index fund auto-debit',
    isPaid: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'free-4',
    title: 'Software Cloud (Figma, Adobe, Claude)',
    amount: 4200,
    type: 'expense',
    recurrence: 'recurring',
    dayOfMonth: 11,
    category: 'Subscriptions / OTT',
    note: 'Creative & AI workflow tools',
    isPaid: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'free-weekly-fuel',
    title: 'Weekly Petrol & Commute',
    amount: 400,
    type: 'expense',
    recurrence: 'weekly',
    dayOfMonth: 1,
    dayOfWeek: 2, // Tuesday
    category: 'Petrol & Fuel',
    note: 'Studio commute fuel refill',
    isPaid: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'free-5',
    title: 'Secondary Client Project Milestone',
    amount: 40000,
    type: 'income',
    recurrence: 'recurring',
    dayOfMonth: 16,
    category: 'Freelance',
    note: 'Frontend web app milestone payout',
    isPaid: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'free-6',
    title: 'Groceries & Meal Preps',
    amount: 5500,
    type: 'expense',
    recurrence: 'recurring',
    dayOfMonth: 14,
    category: 'Groceries & Provisions',
    note: 'Healthy groceries & cooking',
    isPaid: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'free-7',
    title: 'Health Insurance & Advance Tax Buffer',
    amount: 6500,
    type: 'expense',
    recurrence: 'recurring',
    dayOfMonth: 22,
    category: 'Insurance',
    note: 'Quarterly advance tax & mediclaim',
    isPaid: false,
    createdAt: new Date().toISOString(),
  },
];

export const MINIMAL_ITEMS: FinanceItem[] = [
  {
    id: 'min-1',
    title: 'Monthly Salary / Stipend',
    amount: 38000,
    type: 'income',
    recurrence: 'recurring',
    dayOfMonth: 1,
    category: 'Salary',
    note: 'Monthly pay credit',
    isPaid: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'min-2',
    title: 'PG Accommodation & Mess Fee',
    amount: 11500,
    type: 'expense',
    recurrence: 'recurring',
    dayOfMonth: 5,
    category: 'Housing / Rent',
    note: 'Room rent + food',
    isPaid: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'min-3',
    title: 'Emergency Fund Small SIP',
    amount: 4000,
    type: 'expense',
    recurrence: 'recurring',
    dayOfMonth: 8,
    category: 'SIP / Mutual Funds',
    note: 'Disciplined early savings',
    isPaid: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'min-weekly-allowance',
    title: 'Weekly Personal Pocket Money',
    amount: 600,
    type: 'expense',
    recurrence: 'weekly',
    dayOfMonth: 1,
    dayOfWeek: 0, // Sunday
    category: 'Pocket Money',
    note: 'Weekly snacks & pocket allowance',
    isPaid: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'min-4',
    title: 'Metro Smart Card & Commute',
    amount: 1800,
    type: 'expense',
    recurrence: 'recurring',
    dayOfMonth: 12,
    category: 'Fuel & Commute',
    note: 'Daily transit recharge',
    isPaid: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'min-5',
    title: 'Mobile Recharge & Wi-Fi',
    amount: 999,
    type: 'expense',
    recurrence: 'recurring',
    dayOfMonth: 17,
    category: 'Utilities & Bills',
    note: 'Unlimited 5G pack',
    isPaid: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'min-6',
    title: 'Personal Expenses & Outings',
    amount: 3000,
    type: 'expense',
    recurrence: 'recurring',
    dayOfMonth: 24,
    category: 'Dining & Outing',
    note: 'Weekend movies and cafe visits',
    isPaid: false,
    createdAt: new Date().toISOString(),
  },
];

export type TemplateId = 'salaried' | 'freelancer' | 'minimal';

export function getTemplateData(templateId: TemplateId = 'salaried'): {
  items: FinanceItem[];
  settings: Partial<UserSettings>;
} {
  if (templateId === 'freelancer') {
    return {
      items: JSON.parse(JSON.stringify(FREELANCER_ITEMS)),
      settings: {
        currentBalance: 58000,
        monthlySavingsGoal: 18000,
        weeklyPaydayEnabled: true,
        weeklyPaydayDay: 5,
        weeklyPaydayAmount: 6000,
      },
    };
  }
  if (templateId === 'minimal') {
    return {
      items: JSON.parse(JSON.stringify(MINIMAL_ITEMS)),
      settings: {
        currentBalance: 28500,
        monthlySavingsGoal: 8000,
        weeklyPaydayEnabled: true,
        weeklyPaydayDay: 5,
        weeklyPaydayAmount: 2500,
      },
    };
  }
  return {
    items: JSON.parse(JSON.stringify(INITIAL_ITEMS)),
    settings: {
      currentBalance: 76500,
      monthlySavingsGoal: 20000,
      weeklyPaydayEnabled: true,
      weeklyPaydayDay: 5,
      weeklyPaydayAmount: 5000,
    },
  };
}

export function formatINR(
  amount: number,
  showDecimals: boolean = false,
  hideBalances: boolean = false
): string {
  if (hideBalances) {
    return '₹••••';
  }
  const rounded = Math.round(amount);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: showDecimals ? 2 : 0,
    minimumFractionDigits: showDecimals ? 2 : 0,
  }).format(rounded);
}

export function formatINRCompact(amount: number, hideBalances: boolean = false): string {
  if (hideBalances) {
    return '₹••••';
  }
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  if (abs >= 10000000) {
    return `${sign}₹${(abs / 10000000).toFixed(2)} Cr`;
  }
  if (abs >= 100000) {
    return `${sign}₹${(abs / 100000).toFixed(2)} L`;
  }
  if (abs >= 1000) {
    return `${sign}₹${(abs / 1000).toFixed(1)}k`;
  }
  return `${sign}₹${Math.round(abs)}`;
}

export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

export function getDayName(year: number, month: number, day: number): string {
  const date = new Date(year, month, day);
  return date.toLocaleDateString('en-US', { weekday: 'short' });
}

// 50/30/20 Category Bucketing
export const CATEGORY_BUCKETS: Record<Category, 'needs' | 'wants' | 'savings'> = {
  'Housing / Rent': 'needs',
  'Loan / EMI': 'needs',
  'Groceries & Provisions': 'needs',
  'Utilities & Bills': 'needs',
  'Petrol & Fuel': 'needs',
  'Fuel & Commute': 'needs',
  'Healthcare & Medical': 'needs',
  'Insurance': 'needs',

  'Pocket Money': 'wants',
  'Dining & Outing': 'wants',
  'Shopping & Lifestyle': 'wants',
  'Subscriptions / OTT': 'wants',
  'Other': 'wants',

  'SIP / Mutual Funds': 'savings',
  'Investments / Dividend': 'savings',
  'Salary': 'savings',
  'Freelance': 'savings',
  'Rental Income': 'savings',
};

export function calculateFinancialMetrics(
  items: FinanceItem[],
  settings: UserSettings,
  whatIf?: WhatIfState
): FinancialMetrics {
  const now = new Date();
  const year = settings.selectedYear ?? now.getFullYear();
  const month = settings.selectedMonth ?? now.getMonth();
  const daysInMonth = getDaysInMonth(year, month);

  // Is this the actual current month?
  const isCurrentMonth = now.getFullYear() === year && now.getMonth() === month;
  const currentDay = isCurrentMonth ? now.getDate() : 1;
  const daysRemaining = isCurrentMonth ? Math.max(1, daysInMonth - currentDay + 1) : daysInMonth;

  // Base items list
  const effectiveItems = [...items];

  // Optional: Overlay What-If simulated item
  if (whatIf?.active && whatIf.amount > 0) {
    if (whatIf.mode === 'one_time') {
      effectiveItems.push({
        id: 'what-if-temp',
        title: whatIf.title || 'What-If Simulation Purchase',
        amount: whatIf.amount,
        type: 'expense',
        recurrence: 'one_time',
        dayOfMonth: Math.min(currentDay, daysInMonth),
        category: 'Shopping & Lifestyle',
        note: 'Hypothetical simulated purchase',
        isPaid: false,
        createdAt: new Date().toISOString(),
      });
    } else if (whatIf.mode === 'emi') {
      const emiAmt =
        whatIf.emiMonthlyAmount > 0
          ? whatIf.emiMonthlyAmount
          : Math.round(whatIf.amount / (whatIf.emiTenureMonths || 6));
      effectiveItems.push({
        id: 'what-if-temp',
        title: whatIf.title || `What-If EMI (${whatIf.emiTenureMonths || 6} mo)`,
        amount: emiAmt,
        type: 'emi',
        recurrence: 'recurring',
        dayOfMonth: Math.min(Math.max(currentDay, 15), daysInMonth),
        category: 'Loan / EMI',
        note: `Simulated monthly EMI of ₹${emiAmt}`,
        isPaid: false,
        createdAt: new Date().toISOString(),
      });
    }
  }

  // Calculate Weekly Payday Info
  const paydayDay = typeof settings.weeklyPaydayDay === 'number' ? settings.weeklyPaydayDay : 5;
  const paydayAmount = settings.weeklyPaydayAmount || 0;
  const paydayEnabled = Boolean(settings.weeklyPaydayEnabled && paydayAmount > 0);

  const todayDow = now.getDay();
  let daysUntilPayday = (paydayDay - todayDow + 7) % 7;
  if (daysUntilPayday === 0 && now.getHours() >= 18) {
    daysUntilPayday = 7;
  }
  const nextPaydayDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysUntilPayday);
  const nextPaydayStr = `${getWeekdayName(paydayDay, settings.language || 'en')}, ${nextPaydayDate.getDate()} ${nextPaydayDate.toLocaleDateString(
    'en-US',
    { month: 'short' }
  )}`;

  const weeklyPaydayInfo: WeeklyPaydayInfo = {
    enabled: paydayEnabled,
    dayOfWeek: paydayDay,
    amount: paydayAmount,
    daysUntilNext: daysUntilPayday,
    nextDateFormatted: nextPaydayStr,
  };

  // Group items by day across the month, expanding weekly recurring items and weekly payday
  const itemsByDay = new Map<number, FinanceItem[]>();
  for (let d = 1; d <= daysInMonth; d++) {
    itemsByDay.set(d, []);
  }

  // Process standard monthly & one-time items
  effectiveItems.forEach((item) => {
    if (item.recurrence === 'weekly') {
      // Handled in day loop below
      return;
    }

    if (item.recurrence === 'recurring') {
      const d = Math.min(Math.max(1, item.dayOfMonth), daysInMonth);
      const list = itemsByDay.get(d) || [];
      list.push(item);
      itemsByDay.set(d, list);
    } else if (item.recurrence === 'one_time') {
      if (item.date) {
        const itemDate = new Date(item.date);
        if (itemDate.getFullYear() === year && itemDate.getMonth() === month) {
          const d = Math.min(Math.max(1, itemDate.getDate()), daysInMonth);
          const list = itemsByDay.get(d) || [];
          list.push(item);
          itemsByDay.set(d, list);
        }
      } else {
        const d = Math.min(Math.max(1, item.dayOfMonth), daysInMonth);
        const list = itemsByDay.get(d) || [];
        list.push(item);
        itemsByDay.set(d, list);
      }
    }
  });

  // Expand Weekly Recurring items across all matching weekdays in this month
  effectiveItems
    .filter((item) => item.recurrence === 'weekly')
    .forEach((weeklyItem) => {
      const targetDow = typeof weeklyItem.dayOfWeek === 'number' ? weeklyItem.dayOfWeek : 1; // default Monday
      for (let d = 1; d <= daysInMonth; d++) {
        const dayDate = new Date(year, month, d);
        if (dayDate.getDay() === targetDow) {
          const list = itemsByDay.get(d) || [];
          // Clone item for this specific occurrence
          const isOccurrencePast = isCurrentMonth && d < currentDay;
          list.push({
            ...weeklyItem,
            id: `${weeklyItem.id}-day-${d}`,
            dayOfMonth: d,
            isPaid: isOccurrencePast ? true : weeklyItem.isPaid,
          });
          itemsByDay.set(d, list);
        }
      }
    });

  // Auto-schedule Weekly Payday if enabled
  if (paydayEnabled) {
    for (let d = 1; d <= daysInMonth; d++) {
      const dayDate = new Date(year, month, d);
      if (dayDate.getDay() === paydayDay) {
        const list = itemsByDay.get(d) || [];
        const isPast = isCurrentMonth && d < currentDay;
        list.push({
          id: `weekly-payday-${year}-${month}-${d}`,
          title:
            settings.language === 'ml'
              ? `ആഴ്ച ശമ്പളം (${getWeekdayName(paydayDay, 'ml')})`
              : `Weekly Payday (${getWeekdayName(paydayDay, 'en')})`,
          amount: paydayAmount,
          type: 'income',
          recurrence: 'weekly',
          dayOfMonth: d,
          dayOfWeek: paydayDay,
          category: 'Salary',
          note: 'Auto-scheduled recurring weekly payday inflow',
          isPaid: isPast,
          createdAt: new Date().toISOString(),
        });
        itemsByDay.set(d, list);
      }
    }
  }

  // Calculate Month Totals from all active day occurrences
  let upcomingBillsMonth = 0;
  let totalBillsMonth = 0;
  let paidBillsMonth = 0;

  let upcomingInflowsMonth = 0;
  let totalInflowsMonth = 0;
  let receivedInflowsMonth = 0;

  // 50/30/20 Tracking
  let needsActual = 0;
  let wantsActual = 0;
  let savingsActual = 0;

  for (let d = 1; d <= daysInMonth; d++) {
    const dayItems = itemsByDay.get(d) || [];
    dayItems.forEach((item) => {
      const isOutflow = item.type === 'expense' || item.type === 'emi';
      const isInflow = item.type === 'income';

      if (isOutflow) {
        totalBillsMonth += item.amount;
        if (item.isPaid) {
          paidBillsMonth += item.amount;
        } else {
          upcomingBillsMonth += item.amount;
        }

        // Categorize into 50/30/20
        const bucket = CATEGORY_BUCKETS[item.category] || 'wants';
        if (bucket === 'needs') {
          needsActual += item.amount;
        } else if (bucket === 'wants') {
          wantsActual += item.amount;
        } else if (bucket === 'savings') {
          savingsActual += item.amount;
        }
      } else if (isInflow) {
        totalInflowsMonth += item.amount;
        if (item.isPaid) {
          receivedInflowsMonth += item.amount;
        } else {
          upcomingInflowsMonth += item.amount;
        }
      }
    });
  }

  // Add the monthly savings goal to savings bucket
  savingsActual += settings.monthlySavingsGoal;

  // 50/30/20 Targets based on total monthly income
  const baseIncome = Math.max(totalInflowsMonth, settings.currentBalance);
  const needsBudget = Math.round(baseIncome * 0.5);
  const wantsBudget = Math.round(baseIncome * 0.3);
  const savingsBudget = Math.round(baseIncome * 0.2);

  const needsPercent = needsBudget > 0 ? (needsActual / needsBudget) * 100 : 0;
  const wantsPercent = wantsBudget > 0 ? (wantsActual / wantsBudget) * 100 : 0;
  const savingsPercent = savingsBudget > 0 ? (savingsActual / savingsBudget) * 100 : 0;

  // Overspending detection
  let isOverspending = false;
  let overspendingAmount = 0;
  let overspendingReason = '';

  const rawSafeTotal = settings.currentBalance - upcomingBillsMonth - settings.monthlySavingsGoal;
  const safeToSpendTotal = Math.max(0, rawSafeTotal);
  const safeToSpendPerDay = daysRemaining > 0 ? safeToSpendTotal / daysRemaining : 0;

  if (rawSafeTotal < 0) {
    isOverspending = true;
    overspendingAmount = Math.abs(rawSafeTotal);
    overspendingReason =
      settings.language === 'ml'
        ? 'വരാനിരിക്കുന്ന ബില്ലുകൾ നൽകാൻ നിലവിലെ പണം തികയാതെ വന്നേക്കാം!'
        : 'Upcoming bills exceed current balance minus savings target!';
  } else if (wantsBudget > 0 && wantsActual > wantsBudget) {
    isOverspending = true;
    overspendingAmount = wantsActual - wantsBudget;
    overspendingReason =
      settings.language === 'ml'
        ? 'ആഗ്രഹങ്ങൾക്കായുള്ള ചെലവുകൾ 30% പരിധി കവിഞ്ഞു.'
        : 'Wants spending has exceeded the 30% recommended budget.';
  } else if (needsBudget > 0 && needsActual > needsBudget) {
    isOverspending = true;
    overspendingAmount = needsActual - needsBudget;
    overspendingReason =
      settings.language === 'ml'
        ? 'അത്യാവശ്യ ചെലവുകൾ 50% പരിധി കവിഞ്ഞു.'
        : 'Needs spending has exceeded the 50% target threshold.';
  }

  const budget503020: Budget503020Metrics = {
    totalIncome: totalInflowsMonth,
    needsBudget,
    needsActual,
    needsPercent,
    wantsBudget,
    wantsActual,
    wantsPercent,
    savingsBudget,
    savingsActual,
    savingsPercent,
    isOverspending,
    overspendingAmount,
  };

  let safeStatus: 'healthy' | 'caution' | 'danger' = 'healthy';
  if (rawSafeTotal <= 0 || safeToSpendPerDay < 300) {
    safeStatus = 'danger';
  } else if (safeToSpendPerDay < 1200) {
    safeStatus = 'caution';
  }

  // Projected Month-End Balance:
  const projectedMonthEndBalance =
    settings.currentBalance + upcomingInflowsMonth - upcomingBillsMonth;
  const netMonthCashFlow = totalInflowsMonth - totalBillsMonth;

  // Runway days:
  const averageDailyBurn = daysInMonth > 0 ? totalBillsMonth / daysInMonth : 1;
  const runwayDays =
    averageDailyBurn > 0 ? Math.round(settings.currentBalance / averageDailyBurn) : 999;

  // Build daily trajectory forecast points:
  const forecastPoints: DailyForecastPoint[] = [];
  const tempDailyBalance = new Map<
    number,
    { opening: number; inflows: number; outflows: number; closing: number }
  >();

  for (let d = 1; d <= daysInMonth; d++) {
    const dayItems = itemsByDay.get(d) || [];
    let dayInflows = 0;
    let dayOutflows = 0;
    dayItems.forEach((i) => {
      if (i.type === 'income') dayInflows += i.amount;
      else dayOutflows += i.amount;
    });
    tempDailyBalance.set(d, { opening: 0, inflows: dayInflows, outflows: dayOutflows, closing: 0 });
  }

  // Forward projection from current day
  let simBalance = settings.currentBalance;
  const projectedClosingByDay = new Map<number, number>();
  const projectedOpeningByDay = new Map<number, number>();

  projectedClosingByDay.set(currentDay, simBalance);
  projectedOpeningByDay.set(currentDay, simBalance);

  for (let d = currentDay + 1; d <= daysInMonth; d++) {
    const dayItems = itemsByDay.get(d) || [];
    let futureInflow = 0;
    let futureOutflow = 0;
    dayItems.forEach((it) => {
      if (!it.isPaid) {
        if (it.type === 'income') futureInflow += it.amount;
        else futureOutflow += it.amount;
      }
    });
    projectedOpeningByDay.set(d, simBalance);
    simBalance = simBalance + futureInflow - futureOutflow;
    projectedClosingByDay.set(d, simBalance);
  }

  // Backward from currentDay - 1:
  let backwardBalance = settings.currentBalance;
  for (let d = currentDay - 1; d >= 1; d--) {
    const dayItems = itemsByDay.get(d + 1) || [];
    let prevInflow = 0;
    let prevOutflow = 0;
    dayItems.forEach((it) => {
      if (it.isPaid) {
        if (it.type === 'income') prevInflow += it.amount;
        else prevOutflow += it.amount;
      }
    });
    backwardBalance = backwardBalance - prevInflow + prevOutflow;
    projectedClosingByDay.set(d, backwardBalance);
    projectedOpeningByDay.set(d, backwardBalance);
  }

  let lowestAmt = Infinity;
  let lowestDay = currentDay;
  let highestAmt = -Infinity;
  let highestDay = currentDay;

  for (let d = 1; d <= daysInMonth; d++) {
    const dayItems = itemsByDay.get(d) || [];
    const dayInfo = tempDailyBalance.get(d)!;
    const closing = projectedClosingByDay.get(d) ?? settings.currentBalance;
    const opening = projectedOpeningByDay.get(d) ?? closing;
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const dayOfWeek = getDayName(year, month, d);
    const isToday = isCurrentMonth && d === currentDay;
    const isPast = isCurrentMonth && d < currentDay;

    if (closing < lowestAmt) {
      lowestAmt = closing;
      lowestDay = d;
    }
    if (closing > highestAmt) {
      highestAmt = closing;
      highestDay = d;
    }

    forecastPoints.push({
      day: d,
      dateStr,
      dayOfWeek,
      openingBalance: opening,
      inflows: dayInfo.inflows,
      outflows: dayInfo.outflows,
      closingBalance: closing,
      items: dayItems,
      isToday,
      isPast,
    });
  }

  return {
    currentBalance: settings.currentBalance,
    monthlySavingsGoal: settings.monthlySavingsGoal,
    daysInMonth,
    currentDay,
    daysRemaining,
    upcomingBillsMonth,
    totalBillsMonth,
    paidBillsMonth,
    upcomingInflowsMonth,
    totalInflowsMonth,
    receivedInflowsMonth,
    safeToSpendTotal,
    safeToSpendPerDay,
    safeStatus,
    projectedMonthEndBalance,
    netMonthCashFlow,
    averageDailyBurn,
    runwayDays,
    lowestBalance: {
      day: lowestDay,
      amount: lowestAmt === Infinity ? settings.currentBalance : lowestAmt,
    },
    highestBalance: {
      day: highestDay,
      amount: highestAmt === -Infinity ? settings.currentBalance : highestAmt,
    },
    forecastPoints,
    budget503020,
    weeklyPayday: weeklyPaydayInfo,
    isOverspending,
    overspendingReason,
  };
}

// LocalStorage helpers
export function loadFinanceItems(): FinanceItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ITEMS);
    if (raw === null) {
      const cloned = JSON.parse(JSON.stringify(INITIAL_ITEMS));
      localStorage.setItem(STORAGE_KEYS.ITEMS, JSON.stringify(cloned));
      return cloned;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
    return JSON.parse(JSON.stringify(INITIAL_ITEMS));
  } catch (e) {
    console.warn('Failed to parse saved items from localStorage', e);
    return JSON.parse(JSON.stringify(INITIAL_ITEMS));
  }
}

export function saveFinanceItems(items: FinanceItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.ITEMS, JSON.stringify(items));
  } catch (e) {
    console.error('Failed to save finance items to localStorage', e);
  }
}

export function loadUserSettings(): UserSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(INITIAL_SETTINGS));
      return INITIAL_SETTINGS;
    }
    const parsed = JSON.parse(raw);
    return {
      currentBalance:
        typeof parsed.currentBalance === 'number'
          ? parsed.currentBalance
          : INITIAL_SETTINGS.currentBalance,
      monthlySavingsGoal:
        typeof parsed.monthlySavingsGoal === 'number'
          ? parsed.monthlySavingsGoal
          : INITIAL_SETTINGS.monthlySavingsGoal,
      selectedMonth:
        typeof parsed.selectedMonth === 'number' ? parsed.selectedMonth : new Date().getMonth(),
      selectedYear:
        typeof parsed.selectedYear === 'number' ? parsed.selectedYear : new Date().getFullYear(),
      language: parsed.language === 'ml' ? 'ml' : 'en',
      hideBalances: Boolean(parsed.hideBalances),
      weeklyPaydayEnabled:
        typeof parsed.weeklyPaydayEnabled === 'boolean'
          ? parsed.weeklyPaydayEnabled
          : INITIAL_SETTINGS.weeklyPaydayEnabled,
      weeklyPaydayDay:
        typeof parsed.weeklyPaydayDay === 'number'
          ? parsed.weeklyPaydayDay
          : INITIAL_SETTINGS.weeklyPaydayDay,
      weeklyPaydayAmount:
        typeof parsed.weeklyPaydayAmount === 'number'
          ? parsed.weeklyPaydayAmount
          : INITIAL_SETTINGS.weeklyPaydayAmount,
    };
  } catch (e) {
    console.warn('Failed to parse settings from localStorage', e);
    return INITIAL_SETTINGS;
  }
}

export function calculateCategoryBreakdown(
  items: FinanceItem[],
  year: number,
  month: number
): {
  breakdown: CategorySpend[];
  totalExpense: number;
  petrolEntries: FinanceItem[];
  totalPetrolSpend: number;
  petrolCount: number;
  pocketMoneyEntries: FinanceItem[];
  totalPocketMoneySpend: number;
  pocketMoneyCount: number;
} {
  const daysInMonth = getDaysInMonth(year, month);
  const map = new Map<Category, { total: number; count: number }>();
  const petrolEntries: FinanceItem[] = [];
  let totalPetrolSpend = 0;
  const pocketMoneyEntries: FinanceItem[] = [];
  let totalPocketMoneySpend = 0;
  let totalExpense = 0;

  items.forEach((item) => {
    if (item.type !== 'expense' && item.type !== 'emi') return;

    if (item.recurrence === 'weekly') {
      const targetDow = typeof item.dayOfWeek === 'number' ? item.dayOfWeek : 1;
      let occurrences = 0;
      for (let d = 1; d <= daysInMonth; d++) {
        if (new Date(year, month, d).getDay() === targetDow) {
          occurrences++;
          const occurrenceItem: FinanceItem = {
            ...item,
            id: `${item.id}-occ-${d}`,
            dayOfMonth: d,
          };
          if (item.category === 'Petrol & Fuel' || item.category === 'Fuel & Commute') {
            petrolEntries.push(occurrenceItem);
            totalPetrolSpend += item.amount;
          }
          if (item.category === 'Pocket Money') {
            pocketMoneyEntries.push(occurrenceItem);
            totalPocketMoneySpend += item.amount;
          }
        }
      }
      const sum = item.amount * occurrences;
      totalExpense += sum;
      const existing = map.get(item.category) || { total: 0, count: 0 };
      existing.total += sum;
      existing.count += occurrences;
      map.set(item.category, existing);
    } else if (item.recurrence === 'recurring') {
      totalExpense += item.amount;
      const existing = map.get(item.category) || { total: 0, count: 0 };
      existing.total += item.amount;
      existing.count += 1;
      map.set(item.category, existing);

      if (item.category === 'Petrol & Fuel' || item.category === 'Fuel & Commute') {
        petrolEntries.push(item);
        totalPetrolSpend += item.amount;
      }
      if (item.category === 'Pocket Money') {
        pocketMoneyEntries.push(item);
        totalPocketMoneySpend += item.amount;
      }
    } else {
      // one_time
      if (item.date) {
        const itemDate = new Date(item.date);
        if (itemDate.getFullYear() !== year || itemDate.getMonth() !== month) return;
      }
      totalExpense += item.amount;
      const existing = map.get(item.category) || { total: 0, count: 0 };
      existing.total += item.amount;
      existing.count += 1;
      map.set(item.category, existing);

      if (item.category === 'Petrol & Fuel' || item.category === 'Fuel & Commute') {
        petrolEntries.push(item);
        totalPetrolSpend += item.amount;
      }
      if (item.category === 'Pocket Money') {
        pocketMoneyEntries.push(item);
        totalPocketMoneySpend += item.amount;
      }
    }
  });

  const breakdown: CategorySpend[] = Array.from(map.entries())
    .map(([category, data]) => ({
      category,
      total: data.total,
      percentage: totalExpense > 0 ? (data.total / totalExpense) * 100 : 0,
      count: data.count,
    }))
    .sort((a, b) => b.total - a.total);

  petrolEntries.sort((a, b) => b.dayOfMonth - a.dayOfMonth);
  pocketMoneyEntries.sort((a, b) => b.dayOfMonth - a.dayOfMonth);

  return {
    breakdown,
    totalExpense,
    petrolEntries,
    totalPetrolSpend,
    petrolCount: petrolEntries.length,
    pocketMoneyEntries,
    totalPocketMoneySpend,
    pocketMoneyCount: pocketMoneyEntries.length,
  };
}

export function saveUserSettings(settings: UserSettings): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch (e) {
    console.error('Failed to save settings to localStorage', e);
  }
}

export function exportToCSV(
  items: FinanceItem[],
  metrics: FinancialMetrics,
  hideBalances: boolean = false
): void {
  const headers = [
    'ID',
    'Title',
    'Type',
    'Amount (INR)',
    'Category',
    'Recurrence',
    'Day of Month',
    'Day of Week',
    'Paid Status',
    'Note',
  ];
  const rows = items.map((i) => [
    `"${i.id}"`,
    `"${i.title.replace(/"/g, '""')}"`,
    `"${i.type}"`,
    hideBalances ? '"[HIDDEN]"' : i.amount,
    `"${i.category}"`,
    `"${i.recurrence}"`,
    i.dayOfMonth,
    i.dayOfWeek ?? '',
    i.isPaid ? '"Paid / Received"' : '"Pending"',
    `"${(i.note || '').replace(/"/g, '""')}"`,
  ]);

  const summaryRows = [
    [],
    ['--- SUMMARY & FORECAST ---'],
    ['Current Balance (INR)', hideBalances ? '[HIDDEN]' : metrics.currentBalance],
    ['Upcoming Bills this Month (INR)', hideBalances ? '[HIDDEN]' : metrics.upcomingBillsMonth],
    ['Monthly Savings Goal (INR)', hideBalances ? '[HIDDEN]' : metrics.monthlySavingsGoal],
    ['Safe to Spend Total (INR)', hideBalances ? '[HIDDEN]' : metrics.safeToSpendTotal],
    ['Safe to Spend Daily (INR)', hideBalances ? '[HIDDEN]' : Math.round(metrics.safeToSpendPerDay)],
    ['Projected Month-End Balance (INR)', hideBalances ? '[HIDDEN]' : metrics.projectedMonthEndBalance],
    ['Runway (Days)', metrics.runwayDays],
  ];

  const csvContent =
    'data:text/csv;charset=utf-8,' +
    [headers.join(','), ...rows.map((r) => r.join(',')), ...summaryRows.map((r) => r.join(','))].join(
      '\n'
    );

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute(
    'download',
    `RupeeFlow_Finance_Export_${new Date().toISOString().slice(0, 10)}.csv`
  );
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function exportToJSON(items: FinanceItem[], settings: UserSettings): void {
  const data = {
    version: '2.0',
    exportDate: new Date().toISOString(),
    settings,
    items,
  };
  const jsonStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(data, null, 2));
  const link = document.createElement('a');
  link.setAttribute('href', jsonStr);
  link.setAttribute('download', `RupeeFlow_Backup_${new Date().toISOString().slice(0, 10)}.json`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
