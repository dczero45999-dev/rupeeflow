import React from 'react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { Language } from '../types/finance';
import { WifiOff } from 'lucide-react';

interface OfflineIndicatorProps {
  language?: Language;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({ language = 'en' }) => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-20 md:bottom-6 left-4 z-50 flex items-center gap-2 rounded-xl bg-amber-500/95 text-slate-950 px-3.5 py-2 text-xs font-semibold shadow-2xl backdrop-blur-md animate-in slide-in-from-bottom-2 duration-150">
      <WifiOff className="w-4 h-4 text-slate-950 animate-pulse" />
      <span>
        {language === 'ml'
          ? 'ഓഫ്‌ലൈൻ മോഡ്: ഡാറ്റ സുരക്ഷിതമായി ബ്രൗസറിൽ ലഭ്യമാണ്'
          : 'Offline Mode: Data cached & running offline'}
      </span>
    </div>
  );
};
