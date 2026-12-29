import React, { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { Language } from '../types/finance';
import { TRANSLATIONS } from '../utils/translations';
import { Download, Share, PlusSquare, X } from 'lucide-react';

interface PWAInstallButtonProps {
  language?: Language;
  variant?: 'nav' | 'hero' | 'settings';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  language = 'en',
  variant = 'nav',
}) => {
  const t = TRANSLATIONS[language];
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSModal, setShowIOSModal] = useState(false);

  // If already running in standalone PWA mode, suppress install button
  if (isInstalled) {
    return null;
  }

  // If neither Chromium install prompt is ready nor on iOS, we can still render in settings or hide in nav
  if (!isInstallable && !isIOS && variant !== 'settings') {
    return null;
  }

  const handleInstallClick = async () => {
    if (isInstallable) {
      await install();
    } else if (isIOS) {
      setShowIOSModal(true);
    } else {
      setShowIOSModal(true);
    }
  };

  return (
    <>
      {variant === 'nav' ? (
        <button
          type="button"
          onClick={handleInstallClick}
          className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-lg text-xs font-semibold shadow-sm shadow-emerald-950 transition-all cursor-pointer min-h-[36px]"
          title={isIOS ? t.installOnIos : t.installApp}
          aria-label={isIOS ? t.installOnIos : t.installApp}
        >
          <Download className="w-3.5 h-3.5 shrink-0 animate-bounce" />
          <span className="hidden sm:inline">
            {isIOS ? t.installOnIos : t.installApp}
          </span>
          <span className="sm:hidden">App</span>
        </button>
      ) : variant === 'settings' ? (
        <button
          type="button"
          onClick={handleInstallClick}
          className="w-full flex items-center justify-between p-3 rounded-xl bg-gradient-to-r from-emerald-950/60 to-slate-900 border border-emerald-500/40 text-emerald-300 hover:text-white transition-colors cursor-pointer min-h-[44px]"
        >
          <div className="flex items-center gap-2.5 text-xs font-semibold">
            <Download className="w-4 h-4 text-emerald-400" />
            <span>{isIOS ? t.installOnIos : t.installApp}</span>
          </div>
          <span className="text-[10px] font-mono uppercase bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/30">
            PWA
          </span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleInstallClick}
          className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-emerald-950 transition-all cursor-pointer min-h-[44px]"
        >
          <Download className="w-4 h-4" />
          <span>{isIOS ? t.installOnIos : t.installApp}</span>
        </button>
      )}

      {/* iOS Safari Guided Installation Modal */}
      {showIOSModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-150"
          onClick={() => setShowIOSModal(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl glass-card border border-emerald-500/40 p-5 md:p-6 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-bold text-sm">
                  ₹
                </div>
                <h3 className="text-sm font-bold text-white">
                  {t.iosInstallTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSModal(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer min-h-[36px] min-w-[36px] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="py-4 space-y-3.5 text-xs text-slate-300">
              <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                <div className="w-7 h-7 rounded-lg bg-slate-800 flex items-center justify-center text-emerald-400 shrink-0 mt-0.5">
                  <Share className="w-4 h-4" />
                </div>
                <div className="leading-relaxed">
                  <span className="font-semibold text-white block mb-0.5">Step 1</span>
                  {t.iosInstallStep1}
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                <div className="w-7 h-7 rounded-lg bg-slate-800 flex items-center justify-center text-emerald-400 shrink-0 mt-0.5">
                  <PlusSquare className="w-4 h-4" />
                </div>
                <div className="leading-relaxed">
                  <span className="font-semibold text-white block mb-0.5">Step 2</span>
                  {t.iosInstallStep2}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowIOSModal(false)}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer min-h-[44px]"
            >
              {t.iosInstallGotIt}
            </button>
          </div>
        </div>
      )}
    </>
  );
};
