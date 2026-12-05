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
      <span className="text-xs text-ink-soft whitespace-nowrap">
        Installed on Home Screen
      </span>
    );
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2 rounded-full bg-sage text-sage-ink text-sm font-medium hover:bg-sage-strong transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage"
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
        className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2 rounded-full border border-hairline bg-surface/80 text-ink text-sm font-medium hover:bg-sage-soft transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage"
      >
        <Smartphone className="w-4 h-4 shrink-0 text-sage" />
        <span>{isIOS ? 'Add to iPhone Home Screen' : 'iPhone install guide'}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/35 backdrop-blur-xs p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ios-install-title"
        >
          <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-surface border border-hairline shadow-lift p-6 pb-8 sm:pb-6">
            <div className="w-10 h-1 bg-hairline rounded-full mx-auto mb-5 sm:hidden" />
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3
                  id="ios-install-title"
                  className="font-display text-xl font-medium text-ink"
                >
                  Keep Stillwater on your iPhone
                </h3>
                <p className="mt-1 text-sm text-ink-soft">
                  Opens full-screen like a quiet native app, with all check-ins stored privately on your phone.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install guide"
                className="min-h-[44px] min-w-[44px] -mt-2 -mr-2 flex items-center justify-center rounded-full text-ink-soft hover:bg-sage-soft transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <ol className="mt-5 space-y-3 text-sm text-ink">
              <li className="flex items-start gap-3 py-2 border-b border-hairline-soft">
                <span className="text-xs font-medium text-ink-soft pt-0.5 tabular-nums">
                  01
                </span>
                <span>
                  Open this page in <strong>Safari</strong> on your iPhone.
                </span>
              </li>
              <li className="flex items-start gap-3 py-2 border-b border-hairline-soft">
                <span className="text-xs font-medium text-ink-soft pt-0.5 tabular-nums">
                  02
                </span>
                <span className="inline-flex flex-wrap items-center gap-1.5">
                  Tap the <Share className="w-4 h-4 inline text-sage" />{' '}
                  <strong>Share</strong> button in Safari&apos;s toolbar.
                </span>
              </li>
              <li className="flex items-start gap-3 py-2">
                <span className="text-xs font-medium text-ink-soft pt-0.5 tabular-nums">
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
              className="mt-6 w-full min-h-[48px] rounded-full bg-sage text-sage-ink text-sm font-medium hover:bg-sage-strong transition-colors"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};
