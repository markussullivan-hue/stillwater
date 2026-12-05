import { AnchorWindow, CustomWording } from '../types/companion';

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

/**
 * Formats a Date into DD-MM-YYYY using local calendar values.
 */
export function formatDateKey(date: Date): string {
  const day = pad2(date.getDate());
  const month = pad2(date.getMonth() + 1);
  const year = date.getFullYear();
  return `${day}-${month}-${year}`;
}

/**
 * Parses a DD-MM-YYYY string back into a local Date object.
 */
export function parseDateKey(key: string): Date {
  const parts = key.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) {
    return new Date();
  }
  const [day, month, year] = parts;
  return new Date(year, month - 1, day);
}

export function getTodayKey(): string {
  return formatDateKey(new Date());
}

/**
 * Returns an array of DD-MM-YYYY keys ordered from oldest to today.
 */
export function getRecentDateKeys(count: number): string[] {
  const keys: string[] = [];
  const today = new Date();
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
    keys.push(formatDateKey(d));
  }
  return keys;
}

export function formatReadableDate(key: string): string {
  const date = parseDateKey(key);
  const weekday = date.toLocaleDateString(undefined, { weekday: 'long' });
  return `${weekday} · ${key}`;
}

export function formatShortWeekday(key: string): string {
  return parseDateKey(key).toLocaleDateString(undefined, { weekday: 'short' });
}

export function getCurrentAnchorWindow(): AnchorWindow {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'midday';
  return 'evening';
}

function interpolateName(template: string, firstName?: string): string {
  const cleanName = firstName?.trim();
  const replacement = cleanName ? `, ${cleanName}` : '';
  return template.replace(/\{name\}/gi, replacement);
}

export function getTimeOfDayGreeting(
  firstName?: string,
  wording?: CustomWording
): {
  title: string;
  subtitle: string;
  windowLabel: string;
  window: AnchorWindow;
} {
  const hour = new Date().getHours();

  if (hour >= 5 && hour < 12) {
    return {
      title: interpolateName(
        wording?.morningGreeting || "Morning{name}. How's things?",
        firstName
      ),
      subtitle:
        wording?.morningSubtitle ||
        'No rush here. Just checking in like a friend—answer however feels honest, or tap below to leave it at a thumbs-up.',
      windowLabel: 'Morning light',
      window: 'morning',
    };
  }
  if (hour >= 12 && hour < 17) {
    return {
      title: interpolateName(
        wording?.afternoonGreeting || 'Afternoon{name}. How are things sitting?',
        firstName
      ),
      subtitle:
        wording?.afternoonSubtitle ||
        'Halfway through the day is plenty of time to go gently. Take what helps, leave the rest.',
      windowLabel: 'Midday pause',
      window: 'midday',
    };
  }
  return {
    title: interpolateName(
      wording?.eveningGreeting || "Evening{name}. How's your head feeling?",
      firstName
    ),
    subtitle:
      wording?.eveningSubtitle ||
      'Winding down counts too. Whatever kind of day it has been, you do not owe the app anything.',
    windowLabel: 'Evening quiet',
    window: 'evening',
  };
}
