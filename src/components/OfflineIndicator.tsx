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
      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#EAEFEA] dark:bg-[#1E2421] border border-[#DCE2DC] dark:border-[#2D3531] text-xs text-[#56625C] dark:text-[#9AA8A0]"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>Offline · Saved on this device</span>
    </div>
  );
};
