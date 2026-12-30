import React, { useState } from 'react';
import { FinancialMetrics, FinanceItem, Language, UserSettings } from '../types/finance';
import { calculateCategoryBreakdown, formatINR } from '../utils/finance';
import { TRANSLATIONS } from '../utils/translations';
import {
  Bot,
  Send,
  Sparkles,
  HelpCircle,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Coins,
  ShieldCheck,
} from 'lucide-react';

interface OfflineMoneyCoachProps {
  metrics: FinancialMetrics;
  items: FinanceItem[];
  settings: UserSettings;
  language: Language;
  hideBalances: boolean;
}

interface ChatMessage {
  id: string;
  sender: 'coach' | 'user';
  text: string;
  timestamp: string;
}

export const OfflineMoneyCoach: React.FC<OfflineMoneyCoachProps> = ({
  metrics,
  items,
  settings,
  language,
  hideBalances,
}) => {
  const t = TRANSLATIONS[language];

  const [inputQuestion, setInputQuestion] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'init-msg',
      sender: 'coach',
      text: t.coachWelcome,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const { breakdown } = calculateCategoryBreakdown(
    items,
    settings.selectedYear,
    settings.selectedMonth
  );

  const generateAnswer = (query: string): string => {
    const q = query.toLowerCase();

    // 1. Can I buy X? / Can I afford X?
    const buyMatch = q.match(/(?:buy|purchase|afford|cost|വാങ്ങ|എടുക്ക)\s*(?:a|an)?\s*(?:rs\.?|inr|₹)?\s*(\d[\d,]*)/i) ||
      q.match(/(\d[\d,]*)\s*(?:rs\.?|inr|₹)?\s*(?:phone|bike|watch|laptop|clothes|tv|സ്വർണ്ണം|ഫോൺ)/i);

    if (buyMatch) {
      const amount = parseFloat(buyMatch[1].replace(/,/g, ''));
      if (amount > 0) {
        const safePool = metrics.safeToSpendTotal;
        const upcomingBills = metrics.upcomingBillsMonth;
        const savingsTarget = metrics.monthlySavingsGoal;

        if (amount <= safePool) {
          const remainingSafe = safePool - amount;
          if (language === 'ml') {
            return `ധൈര്യമായി വാങ്ങാം! ✅ നിങ്ങളുടെ കൈവശം ₹${safePool.toLocaleString('en-IN')} സുരക്ഷിത മിച്ചമുണ്ട്. ഈ സാധനം ₹${amount.toLocaleString('en-IN')} രൂപയ്ക്ക് വാങ്ങിയാലും ₹${remainingSafe.toLocaleString('en-IN')} ബാക്കിയുണ്ടാകും. വരാനിരിക്കുന്ന ബില്ലുകൾ (₹${upcomingBills.toLocaleString('en-IN')}) കൃത്യമായി അടയ്ക്കാനും സാധിക്കും.`;
          }
          return `Yes, you can afford it! ✅ You have a healthy safe cushion of ₹${safePool.toLocaleString('en-IN')}. After this ₹${amount.toLocaleString('en-IN')} purchase, you will still retain ₹${remainingSafe.toLocaleString('en-IN')} in safe funds, keeping all upcoming bills (₹${upcomingBills.toLocaleString('en-IN')}) and savings fully protected.`;
        } else {
          const shortage = amount - safePool;
          if (language === 'ml') {
            return `ഇപ്പോൾ വാങ്ങുന്നത് ശുപാർശ ചെയ്യുന്നില്ല ⚠️. നിങ്ങളുടെ സുരക്ഷിതമായ ചെലവ് പരിധി ₹${safePool.toLocaleString('en-IN')} ആണ്. ഇത് വാങ്ങിയാൽ ₹${shortage.toLocaleString('en-IN')} കമ്മി വരും, വരാനിരിക്കുന്ന ബില്ലുകളെയോ സമ്പാദ്യത്തെയോ ബാധിച്ചേക്കാം. അടുത്ത മാസം വരെ മാറ്റിവെക്കുകയോ അല്ലെങ്കിൽ കുറഞ്ഞ ഇ.എം.ഐ പരിശോധിക്കുകയോ ചെയ്യാം.`;
          }
          return `Not recommended right now ⚠️. Your current safe-to-spend cushion is ₹${safePool.toLocaleString('en-IN')}. Spending ₹${amount.toLocaleString('en-IN')} creates a ₹${shortage.toLocaleString('en-IN')} deficit against upcoming bills (₹${upcomingBills.toLocaleString('en-IN')}) or your monthly savings target. Consider delaying to next month or reviewing an EMI plan.`;
        }
      }
    }

    // 2. How much can I spend today?
    if (q.includes('today') || q.includes('spend today') || q.includes('ഇന്ന്') || q.includes('ഇന്നത്തെ')) {
      const perDay = Math.round(metrics.safeToSpendPerDay);
      if (language === 'ml') {
        return `ഇന്ന് സുരക്ഷിതമായി ചെലവാക്കാവുന്നത്: ₹${perDay.toLocaleString('en-IN')}/ദിവസം 🪙. ഈ മാസത്തിൽ ഇനിയും ${metrics.daysRemaining} ദിവസങ്ങൾ ബാക്കിയുണ്ട്. ഈ പരിധിക്കുള്ളിൽ നിന്നാൽ മാസാവസാനം ${metrics.projectedMonthEndBalance >= 0 ? `₹${metrics.projectedMonthEndBalance.toLocaleString('en-IN')} മിച്ചം വെക്കാം` : 'കമ്മി വരാതെ നോക്കാം'}.`;
      }
      return `Your Safe-to-Spend limit today is ₹${perDay.toLocaleString('en-IN')}/day 🪙. With ${metrics.daysRemaining} days remaining in this month, pacing discretionary expenses within this amount ensures all upcoming bills are met with an expected month-end balance of ₹${metrics.projectedMonthEndBalance.toLocaleString('en-IN')}.`;
    }

    // 3. How am I doing this week / month?
    if (q.includes('how am i') || q.includes('doing') || q.includes('status') || q.includes('എങ്ങനെയുണ്ട്') || q.includes('സാമ്പത്തികാവസ്ഥ')) {
      const statusText = metrics.isOverspending
        ? language === 'ml'
          ? 'ശ്രദ്ധിക്കുക: അത്യാവശ്യ പരിധി കവിഞ്ഞിട്ടുണ്ട്.'
          : 'Caution: Discretionary expenses are currently higher than recommended.'
        : language === 'ml'
        ? 'മികച്ച നിലയിൽ! ബജറ്റ് ശരിയായ ദിശയിലാണ്.'
        : 'Solid performance! Your cash flow and bills are on track.';

      const runway = metrics.runwayDays;

      if (language === 'ml') {
        return `${statusText} നിലവിലെ ബാങ്ക് ബാലൻസ്: ₹${metrics.currentBalance.toLocaleString('en-IN')}. വരുമാനം നിലച്ചാലും നിലവിലെ ചെലവ് രീതിയിൽ ${runway} ദിവസങ്ങൾ മുന്നോട്ട് പോകാം. വരാനിരിക്കുന്ന ബില്ലുകൾ: ₹${metrics.upcomingBillsMonth.toLocaleString('en-IN')}.`;
      }
      return `${statusText} Current bank balance is ₹${metrics.currentBalance.toLocaleString('en-IN')}. If income stopped today, your cash flow runway is ${runway} days based on average burn. Upcoming pending bills total ₹${metrics.upcomingBillsMonth.toLocaleString('en-IN')}.`;
    }

    // 4. Save more for Onam / Goal
    if (q.includes('onam') || q.includes('goal') || q.includes('save') || q.includes('ഓണം') || q.includes('ലാഭിക്കാം')) {
      const topCat = breakdown[0]?.category || 'Dining & Outing';
      const topAmt = breakdown[0]?.total || 4500;

      if (language === 'ml') {
        return `കൂടുതൽ പണം ലാഭിക്കാനുള്ള കുറുക്കുവഴികൾ 💡: നിങ്ങളുടെ ഏറ്റവും ഉയർന്ന ചെലവ് "${topCat}" വിഭാഗത്തിലാണ് (₹${topAmt.toLocaleString('en-IN')}). ദിവസേനയുള്ള ചായ/ലഘുഭക്ഷണത്തിൽ നിന്ന് ₹40 മാറ്റിവെച്ചാൽ മാസത്തിൽ ₹1,200 ലാഭിക്കാം. ആഴ്ചയിലെ ഒരു പുറത്തുനിന്നുള്ള ഭക്ഷണം ഒഴിവാക്കിയാൽ ഓണം ഫണ്ടിലേക്ക് ₹1,500 എളുപ്പത്തിൽ സ്വരൂപിക്കാം!`;
      }
      return `Smart savings tips 💡: Your highest monthly spend is in "${topCat}" at ₹${topAmt.toLocaleString('en-IN')}. Trimming just ₹40/day from chai/commute adds ₹1,200/month. Swapping one outside meal pre-week for home cooking redirects ₹1,600 directly into your goal jar!`;
    }

    // Fallback general guidance
    if (language === 'ml') {
      return `നിങ്ങളുടെ ചോദ്യത്തിന് നന്ദി. നിലവിലെ കണക്കുകൾ: സുരക്ഷിത ചെലവ്: ₹${Math.round(metrics.safeToSpendPerDay).toLocaleString('en-IN')}/ദിവസം, വരാനിരിക്കുന്ന ബില്ലുകൾ: ₹${metrics.upcomingBillsMonth.toLocaleString('en-IN')}, മാസാവസാന പ്രവചനം: ₹${metrics.projectedMonthEndBalance.toLocaleString('en-IN')}. നിങ്ങൾക്ക് ഒരു പ്രത്യേക സാധനം വാങ്ങാമോ എന്ന് ചോദിക്കാം (ഉദാ: "₹15000 ഫോൺ വാങ്ങാമോ?").`;
    }
    return `Thank you for asking! Key local figures: Daily safe spend is ₹${Math.round(metrics.safeToSpendPerDay).toLocaleString('en-IN')}, upcoming bills are ₹${metrics.upcomingBillsMonth.toLocaleString('en-IN')}, and projected month-end is ₹${metrics.projectedMonthEndBalance.toLocaleString('en-IN')}. Try asking a specific question like "Can I buy a ₹15,000 phone?" or "How much can I spend today?"`;
  };

  const handleSend = (textToSend?: string) => {
    const query = (textToSend || inputQuestion).trim();
    if (!query) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const replyText = generateAnswer(query);

    const coachMsg: ChatMessage = {
      id: `coach-${Date.now() + 1}`,
      sender: 'coach',
      text: replyText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg, coachMsg]);
    setInputQuestion('');
  };

  const quickQuestions = [
    t.coachQ1,
    t.coachQ2,
    t.coachQ3,
    t.coachQ4,
  ];

  return (
    <div className="rounded-3xl p-5 sm:p-6 glass-card border border-teal-500/30 shadow-2xl space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-teal-500/20 border border-teal-500/40 flex items-center justify-center text-teal-300 shadow-md">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <span>{t.coachTitle}</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono font-bold border border-emerald-500/40">
                100% Offline
              </span>
            </h3>
            <p className="text-xs text-slate-400">{t.coachSubtitle}</p>
          </div>
        </div>

        <ShieldCheck className="w-5 h-5 text-teal-400 hidden sm:block" />
      </div>

      {/* Quick Suggestion Chips */}
      <div className="flex flex-wrap gap-1.5">
        {quickQuestions.map((q, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => handleSend(q)}
            className="px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 text-xs font-medium text-slate-200 hover:text-teal-300 transition-all cursor-pointer flex items-center gap-1.5 shadow-sm"
          >
            <Sparkles className="w-3 h-3 text-teal-400" />
            <span>{q}</span>
          </button>
        ))}
      </div>

      {/* Messages Feed */}
      <div className="p-3 sm:p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80 space-y-3 max-h-72 overflow-y-auto">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm leading-relaxed ${
                m.sender === 'user'
                  ? 'bg-emerald-600 text-white rounded-br-none shadow-md'
                  : 'bg-slate-900 border border-slate-800 text-slate-200 rounded-bl-none shadow-sm'
              }`}
            >
              <p className="whitespace-pre-line">{m.text}</p>
            </div>
            <span className="text-[10px] font-mono text-slate-500 mt-1 px-1">
              {m.timestamp}
            </span>
          </div>
        ))}
      </div>

      {/* Free-form Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="flex items-center gap-2 pt-1"
      >
        <input
          type="text"
          value={inputQuestion}
          onChange={(e) => setInputQuestion(e.target.value)}
          placeholder={t.coachAskPlaceholder}
          className="flex-1 px-4 py-3 bg-slate-950 border border-slate-700 rounded-2xl text-white text-xs sm:text-sm focus:outline-none focus:border-teal-500 placeholder:text-slate-500 min-h-[44px]"
        />
        <button
          type="submit"
          disabled={!inputQuestion.trim()}
          className="px-4 py-3 bg-teal-600 hover:bg-teal-500 disabled:opacity-50 text-white font-bold rounded-2xl transition-all cursor-pointer flex items-center justify-center shrink-0 min-h-[44px]"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
