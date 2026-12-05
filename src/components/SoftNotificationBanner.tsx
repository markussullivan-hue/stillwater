import React from 'react';
import { ThumbsUp, X } from 'lucide-react';
import { SoftNotification } from '../types/companion';

interface SoftNotificationBannerProps {
  notification: SoftNotification | null;
  appName?: string;
  notInMoodLabel?: string;
  onDismiss: () => void;
  onNotInMood: () => void;
}

export const SoftNotificationBanner: React.FC<SoftNotificationBannerProps> = ({
  notification,
  appName = 'Stillwater',
  notInMoodLabel = "I'm not in the mood",
  onDismiss,
  onNotInMood,
}) => {
  if (!notification) return null;

  return (
    <div
      role="region"
      aria-label="Gentle companion notification"
      className="fixed top-3 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-1.5rem)] max-w-md pointer-events-auto animate-banner-settle"
    >
      <div className="rounded-3xl bg-surface-veil backdrop-blur-md border border-hairline shadow-lift p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs text-ink-soft">
              <span>{appName}</span>
              {notification.anchorLabel ? (
                <>
                  <span aria-hidden="true"> · </span>
                  <span>{notification.anchorLabel}</span>
                </>
              ) : null}
            </p>
            <p className="mt-1 text-sm font-medium text-ink">
              {notification.title}
            </p>
            <p className="mt-0.5 text-sm text-ink-soft leading-relaxed">
              {notification.body}
            </p>
          </div>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss notification"
            className="min-h-[44px] min-w-[44px] -mt-2 -mr-2 flex items-center justify-center rounded-xl text-ink-soft hover:bg-sage-soft transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-3 pt-3 border-t border-hairline-soft flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onNotInMood}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-medium text-ink-soft hover:bg-sage-soft transition-colors whitespace-nowrap"
          >
            <ThumbsUp className="w-3.5 h-3.5" />
            <span>{notInMoodLabel}</span>
          </button>
          <button
            type="button"
            onClick={onDismiss}
            className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-medium text-sage hover:bg-sage-soft transition-colors whitespace-nowrap"
          >
            Okay
          </button>
        </div>
      </div>
    </div>
  );
};
