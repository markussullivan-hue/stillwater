import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-sage-soft border border-hairline text-xs text-ink-soft"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>Offline · Saved on this device</span>
    </div>
  );
};
