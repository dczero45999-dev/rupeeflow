export type TransactionType = 'income' | 'expense' | 'emi';
export type RecurrenceType = 'one_time' | 'weekly' | 'recurring';

export type Language = 'en' | 'ml';

export type ThemeMode = 'dark' | 'light';

export type Category =
  | 'Salary'
  | 'Freelance'
  | 'Investments / Dividend'
  | 'Rental Income'
  | 'Housing / Rent'
  | 'Loan / EMI'
  | 'SIP / Mutual Funds'
  | 'Groceries & Provisions'
  | 'Utilities & Bills'
  | 'Petrol & Fuel'
  | 'Pocket Money'
  | 'Chai & Snacks'
  | 'Food Out'
  | 'Auto & Bus'
  | 'KSFE / Chitty'
  | 'Gold Loan'
  | 'Home & Family'
  | 'Festival & Sinking'
  | 'Fuel & Commute'
  | 'Subscriptions / OTT'
  | 'Healthcare & Medical'
  | 'Dining & Outing'
  | 'Shopping & Lifestyle'
  | 'Movies & Fun'
  | 'Insurance'
  | 'Other';

export interface CategorySpend {
  category: Category;
  total: number;
  percentage: number;
  count: number;
}

export interface FinanceItem {
  id: string;
  title: string;
  amount: number; // in INR
  type: TransactionType;
  recurrence: RecurrenceType;
  dayOfMonth: number; // 1 to 31 (for monthly/one-time)
  dayOfWeek?: number; // 0 (Sun) to 6 (Sat) for weekly recurring
  date?: string; // YYYY-MM-DD
  category: Category;
  note?: string;
  isPaid?: boolean;
  createdAt: string;
}

export interface SinkingFund {
  id: string;
  title: string;
  titleMl: string;
  targetAmount: number;
  savedAmount: number;
  targetMonth: string; // e.g. "Onam (Aug/Sep)", "Vishu (April)"
  category: 'festival' | 'education' | 'emergency' | 'vehicle' | 'custom';
  icon: string;
  color: string;
}

export interface ChittyLoanItem {
  id: string;
  title: string;
  titleMl: string;
  type: 'chitty' | 'gold_loan' | 'emi' | 'bill';
  monthlyAmount: number;
  dividendDiscount?: number; // for KSFE chitty dividend deduction
  dueDay: number; // 1..31
  totalMonths?: number;
  paidMonths?: number;
  principalAmount?: number;
  interestRatePerMonth?: number; // % per month for gold loan
  institution: string; // e.g. "KSFE", "Muthoot", "Federal Bank", "KSEB"
  isPaidThisMonth: boolean;
  note?: string;
}

export interface FinancialGoal {
  id: string;
  title: string;
  titleMl: string;
  targetAmount: number;
  savedAmount: number;
  timeframeMonths: number;
  icon: string;
  category: string;
}

export interface NightCheckIn {
  date: string; // YYYY-MM-DD
  mood: 'great' | 'okay' | 'overspent';
  note: string;
  spentToday: number;
  savedToday: number;
  timestamp: string;
}

export interface ParsedSMS {
  amount: number;
  type: 'debit' | 'credit';
  merchant: string;
  category: Category;
  date: string;
  accountOrVpa?: string;
  rawText: string;
}

export interface UserSettings {
  currentBalance: number;
  monthlySavingsGoal: number;
  selectedMonth: number; // 0 - 11
  selectedYear: number;
  language?: Language;
  theme?: ThemeMode;
  userName?: string;
  streakCount?: number;
  lastCheckInDate?: string;
  dailySavingsJar?: number;
  largeText?: boolean;
  pinEnabled?: boolean;
  pinCode?: string;
  hideBalances?: boolean;
  weeklyPaydayEnabled?: boolean;
  weeklyPaydayDay?: number; // 0..6 (default 5 = Friday)
  weeklyPaydayAmount?: number;
  customCurrencyRates?: {
    AED?: number;
    SAR?: number;
    QAR?: number;
    OMR?: number;
    KWD?: number;
  };
}

export interface Budget503020Metrics {
  totalIncome: number;
  needsBudget: number;
  needsActual: number;
  needsPercent: number;
  wantsBudget: number;
  wantsActual: number;
  wantsPercent: number;
  savingsBudget: number;
  savingsActual: number;
  savingsPercent: number;
  isOverspending: boolean;
  overspendingAmount: number;
}

export interface WeeklyPaydayInfo {
  enabled: boolean;
  dayOfWeek: number;
  amount: number;
  daysUntilNext: number;
  nextDateFormatted: string;
}

export interface WhatIfState {
  active: boolean;
  mode: 'one_time' | 'emi';
  amount: number;
  emiTenureMonths: number;
  emiMonthlyAmount: number;
  title: string;
}

export interface DailyForecastPoint {
  day: number;
  dateStr: string;
  dayOfWeek: string;
  openingBalance: number;
  inflows: number;
  outflows: number;
  closingBalance: number;
  items: FinanceItem[];
  isToday: boolean;
  isPast: boolean;
}

export interface FinancialMetrics {
  currentBalance: number;
  monthlySavingsGoal: number;
  daysInMonth: number;
  currentDay: number;
  daysRemaining: number;
  
  // Obligations & Inflows
  upcomingBillsMonth: number;
  totalBillsMonth: number;
  paidBillsMonth: number;
  upcomingInflowsMonth: number;
  totalInflowsMonth: number;
  receivedInflowsMonth: number;
  
  // Safe-to-Spend Core
  safeToSpendTotal: number;
  safeToSpendPerDay: number;
  safeStatus: 'healthy' | 'caution' | 'danger';
  
  // Projected & Runway
  projectedMonthEndBalance: number;
  netMonthCashFlow: number;
  averageDailyBurn: number;
  runwayDays: number;
  
  // High / Low forecast
  lowestBalance: { day: number; amount: number };
  highestBalance: { day: number; amount: number };
  forecastPoints: DailyForecastPoint[];

  // 50/30/20 & Alerts
  budget503020: Budget503020Metrics;
  weeklyPayday: WeeklyPaydayInfo;
  isOverspending: boolean;
  overspendingReason?: string;
}
