import React, { useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return (
      <span className="text-xs text-[#56625C] dark:text-[#98A69E] whitespace-nowrap">
        Installed on Home Screen
      </span>
    );
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#46685A] text-[#F4F6F4] text-sm font-medium hover:bg-[#3A574B] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#46685A]"
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>{compact ? 'Add to phone' : 'Install on device'}</span>
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuide(true)}
        className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl border border-[#DCE2DC] dark:border-[#2D3531] bg-white/80 dark:bg-[#1E2421] text-[#2A322E] dark:text-[#E3EAE5] text-sm font-medium hover:bg-[#EAEFEA] dark:hover:bg-[#262E2A] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#46685A]"
      >
        <Smartphone className="w-4 h-4 shrink-0 text-[#46685A] dark:text-[#8FB3A2]" />
        <span>{isIOS ? 'Add to iPhone Home Screen' : 'iPhone install guide'}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/35 backdrop-blur-xs p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ios-install-title"
        >
          <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-[#FFFFFF] dark:bg-[#1E2421] border border-[#DCE2DC] dark:border-[#2D3531] p-6 pb-8 sm:pb-6 shadow-xl">
            <div className="w-10 h-1 bg-[#DCE2DC] dark:bg-[#343E39] rounded-full mx-auto mb-5 sm:hidden" />
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3
                  id="ios-install-title"
                  className="font-display text-xl font-medium text-[#2A322E] dark:text-[#E3EAE5]"
                >
                  Keep Stillwater on your iPhone
                </h3>
                <p className="mt-1 text-sm text-[#56625C] dark:text-[#9AA8A0]">
                  Opens full-screen like a quiet native app, with all check-ins stored privately on your phone.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install guide"
                className="min-h-[44px] min-w-[44px] -mt-2 -mr-2 flex items-center justify-center rounded-xl text-[#56625C] dark:text-[#9AA8A0] hover:bg-[#EAEFEA] dark:hover:bg-[#262E2A] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <ol className="mt-5 space-y-3 text-sm text-[#2A322E] dark:text-[#E3EAE5]">
              <li className="flex items-start gap-3 py-2 border-b border-[#EAEFEA] dark:border-[#2A322E]">
                <span className="text-xs font-medium text-[#56625C] dark:text-[#9AA8A0] pt-0.5 tabular-nums">
                  01
                </span>
                <span>
                  Open this page in <strong>Safari</strong> on your iPhone.
                </span>
              </li>
              <li className="flex items-start gap-3 py-2 border-b border-[#EAEFEA] dark:border-[#2A322E]">
                <span className="text-xs font-medium text-[#56625C] dark:text-[#9AA8A0] pt-0.5 tabular-nums">
                  02
                </span>
                <span className="inline-flex flex-wrap items-center gap-1.5">
                  Tap the <Share className="w-4 h-4 inline text-[#46685A] dark:text-[#8FB3A2]" />{' '}
                  <strong>Share</strong> button in Safari&apos;s toolbar.
                </span>
              </li>
              <li className="flex items-start gap-3 py-2">
                <span className="text-xs font-medium text-[#56625C] dark:text-[#9AA8A0] pt-0.5 tabular-nums">
                  03
                </span>
                <span>
                  Scroll down and choose <strong>Add to Home Screen</strong>.
                </span>
              </li>
            </ol>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-6 w-full min-h-[48px] rounded-xl bg-[#46685A] text-[#F4F6F4] text-sm font-medium hover:bg-[#3A574B] transition-colors"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};
