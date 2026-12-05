import React, { useMemo, useState } from 'react';
import { Bike, Check, ThumbsUp } from 'lucide-react';
import { ENERGY_OPTIONS, MOOD_OPTIONS } from '../data/defaults';
import { AppSettings, DailyEntry, EnergyOption, GentleStep, MoodOption } from '../types/companion';
import {
  formatReadableDate,
  getRecentDateKeys,
  parseDateKey,
} from '../utils/dates';

interface HistoryViewProps {
  todayKey: string;
  entries: Record<string, DailyEntry>;
  steps: GentleStep[];
  settings: AppSettings;
}

type HistoryFilter = 'all' | 'checkins' | 'bicycle' | 'thumbsup';

export const HistoryView: React.FC<HistoryViewProps> = ({
  todayKey,
  entries,
  steps,
  settings,
}) => {
  const [filter, setFilter] = useState<HistoryFilter>('all');
  const [selectedDateKey, setSelectedDateKey] = useState<string>(todayKey);

  const stepMap = useMemo(() => new Map(steps.map((s) => [s.id, s])), [steps]);
  const bikeStepIds = useMemo(
    () => new Set(steps.filter((s) => s.category === 'bicycle').map((s) => s.id)),
    [steps]
  );

  const recent28 = useMemo(() => getRecentDateKeys(28), []);

  const sortedEntries = useMemo(() => {
    return Object.values(entries)
      .filter((entry) => {
        const hasActivity =
          entry.notInMood ||
          Boolean(entry.mood) ||
          Boolean(entry.energy) ||
          Boolean(entry.note?.trim()) ||
          entry.completedStepIds.length > 0;
        if (!hasActivity) return false;

        if (filter === 'thumbsup') return entry.notInMood;
        if (filter === 'bicycle') {
          return entry.completedStepIds.some((id) => bikeStepIds.has(id));
        }
        if (filter === 'checkins') {
          return !entry.notInMood && (Boolean(entry.mood) || Boolean(entry.energy));
        }
        return true;
      })
      .sort((a, b) => parseDateKey(b.date).getTime() - parseDateKey(a.date).getTime());
  }, [entries, filter, bikeStepIds]);

  const selectedEntry = entries[selectedDateKey];

  const getMoodLabel = (mood?: MoodOption) =>
    mood
      ? settings.moodLabels[mood] ||
        MOOD_OPTIONS.find((m) => m.value === mood)?.label
      : undefined;
  const getEnergyLabel = (energy?: EnergyOption) =>
    energy
      ? settings.energyLabels[energy] ||
        ENERGY_OPTIONS.find((e) => e.value === energy)?.label
      : undefined;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
      {/* Left: 28-Day Quiet Rhythm Grid */}
      <section
        aria-label="Four week rhythm"
        className="lg:col-span-5 rounded-3xl bg-[#FFFFFF] dark:bg-[#1E2421] border border-[#DCE2DC] dark:border-[#2D3531] p-6 sm:p-8"
      >
        <h1 className="font-display text-2xl font-medium text-[#2A322E] dark:text-[#E3EAE5]">
          {settings.wording.historyTitle}
        </h1>
        <p className="mt-1.5 text-sm text-[#56625C] dark:text-[#9AA8A0] leading-relaxed">
          {settings.wording.historySubtitle}
        </p>

        <div className="mt-6 grid grid-cols-7 gap-2">
          {recent28.map((key) => {
            const entry = entries[key];
            const isSelected = key === selectedDateKey;
            const isThumbsUp = entry?.notInMood;
            const hasBike = entry?.completedStepIds.some((id) => bikeStepIds.has(id));
            const hasCheckIn = Boolean(entry?.mood || entry?.energy || (entry?.completedStepIds.length ?? 0) > 0);

            return (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedDateKey(key)}
                title={formatReadableDate(key)}
                className={`aspect-square rounded-xl border flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#46685A] ${
                  isSelected
                    ? 'ring-2 ring-[#46685A] dark:ring-[#8FB3A2] ring-offset-1 ring-offset-white dark:ring-offset-[#1E2421]'
                    : ''
                } ${
                  hasBike
                    ? 'bg-[#46685A] border-[#46685A] text-[#F4F6F4]'
                    : isThumbsUp
                      ? 'bg-[#EAEFEA] dark:bg-[#262E2A] border-[#CBD4CD] dark:border-[#343E39] text-[#56625C] dark:text-[#9AA8A0]'
                      : hasCheckIn
                        ? 'bg-[#576B7A]/15 dark:bg-[#576B7A]/30 border-[#576B7A]/40 text-[#3F515F] dark:text-[#C5D5E0]'
                        : 'bg-[#F4F6F4] dark:bg-[#151917] border-[#EAEFEA] dark:border-[#2A322E] text-[#78847D]'
                }`}
              >
                {hasBike ? (
                  <Bike className="w-4 h-4" />
                ) : isThumbsUp ? (
                  <ThumbsUp className="w-3.5 h-3.5" />
                ) : hasCheckIn ? (
                  <Check className="w-3.5 h-3.5" />
                ) : (
                  <span className="text-[11px] tabular-nums">{key.slice(0, 2)}</span>
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-5 pt-4 border-t border-[#EAEFEA] dark:border-[#2A322E] flex flex-wrap gap-x-4 gap-y-2 text-xs text-[#56625C] dark:text-[#9AA8A0]">
          <span className="inline-flex items-center gap-1.5">
            <ThumbsUp className="w-3.5 h-3.5" />
            <span>{settings.wording.notInMoodButton}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Check className="w-3.5 h-3.5 text-[#576B7A]" />
            <span>Check-in</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Bike className="w-3.5 h-3.5 text-[#46685A] dark:text-[#8FB3A2]" />
            <span>Bicycle</span>
          </span>
        </div>

        {/* Selected day snapshot */}
        <div className="mt-5 pt-5 border-t border-[#EAEFEA] dark:border-[#2A322E]">
          <p className="text-xs text-[#56625C] dark:text-[#9AA8A0]">
            Selected · {formatReadableDate(selectedDateKey)}
          </p>
          {!selectedEntry ? (
            <p className="mt-2 text-sm text-[#56625C] dark:text-[#9AA8A0]">
              Nothing logged for {selectedDateKey}.
            </p>
          ) : selectedEntry.notInMood ? (
            <p className="mt-2 text-sm text-[#2A322E] dark:text-[#E3EAE5] flex items-center gap-2">
              <ThumbsUp className="w-4 h-4 text-[#46685A] dark:text-[#8FB3A2]" />
              <span>Not in the mood — took the day gently.</span>
            </p>
          ) : (
            <div className="mt-2 space-y-2">
              <p className="text-sm font-medium text-[#2A322E] dark:text-[#E3EAE5]">
                {[
                  selectedEntry.mood ? `Mood: ${getMoodLabel(selectedEntry.mood)}` : null,
                  selectedEntry.energy ? `Energy: ${getEnergyLabel(selectedEntry.energy)}` : null,
                ]
                  .filter(Boolean)
                  .join(' · ') || 'Quiet checkmarks logged'}
              </p>
              {selectedEntry.note?.trim() && (
                <p className="text-sm text-[#56625C] dark:text-[#9AA8A0] italic">
                  &ldquo;{selectedEntry.note.trim()}&rdquo;
                </p>
              )}
              {selectedEntry.completedStepIds.length > 0 && (
                <ul className="mt-2 space-y-1 text-sm text-[#56625C] dark:text-[#9AA8A0]">
                  {selectedEntry.completedStepIds.map((id) => {
                    const step = stepMap.get(id);
                    if (!step) return null;
                    return (
                      <li key={id} className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-[#46685A] dark:text-[#8FB3A2] shrink-0" />
                        <span>{step.title}</span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Right: Filterable Day-by-Day Feed */}
      <section
        aria-label="Journal and check-in log"
        className="lg:col-span-7 rounded-3xl bg-[#FFFFFF] dark:bg-[#1E2421] border border-[#DCE2DC] dark:border-[#2D3531] p-6 sm:p-8"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 className="font-display text-xl font-medium text-[#2A322E] dark:text-[#E3EAE5]">
            Day-by-day entries
          </h2>

          <div
            role="tablist"
            aria-label="Filter history entries"
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F4F6F4] dark:bg-[#151917] border border-[#EAEFEA] dark:border-[#2A322E] overflow-x-auto max-w-full"
          >
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'checkins', label: 'Check-ins' },
                { id: 'bicycle', label: 'Bicycle' },
                { id: 'thumbsup', label: 'Thumbs-up' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={filter === tab.id}
                onClick={() => setFilter(tab.id)}
                className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  filter === tab.id
                    ? 'bg-[#FFFFFF] dark:bg-[#1E2421] text-[#2A322E] dark:text-[#E3EAE5] shadow-xs'
                    : 'text-[#56625C] dark:text-[#9AA8A0] hover:text-[#2A322E] dark:hover:text-[#E3EAE5]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {sortedEntries.length === 0 ? (
          <div className="mt-8 py-10 text-center border-t border-[#EAEFEA] dark:border-[#2A322E]">
            <p className="text-sm text-[#56625C] dark:text-[#9AA8A0] max-w-sm mx-auto leading-relaxed">
              Your quiet log starts whenever you check in—thumbs-up days and movement checkmarks are kept side by side here.
            </p>
          </div>
        ) : (
          <div className="mt-5 divide-y divide-[#EAEFEA] dark:divide-[#2A322E]">
            {sortedEntries.map((entry) => {
              const stepNames = entry.completedStepIds
                .map((id) => stepMap.get(id)?.title)
                .filter((t): t is string => Boolean(t));

              return (
                <article key={entry.date} className="py-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-xs font-medium text-[#56625C] dark:text-[#9AA8A0] tabular-nums">
                      {formatReadableDate(entry.date)}
                    </p>
                    <p className="text-xs text-[#56625C] dark:text-[#9AA8A0]">
                      {entry.notInMood
                        ? settings.wording.notInMoodButton
                        : [
                            entry.mood ? getMoodLabel(entry.mood) : null,
                            entry.energy ? `${getEnergyLabel(entry.energy)} energy` : null,
                          ]
                            .filter(Boolean)
                            .join(' · ') || 'Gentle checkmarks'}
                    </p>
                  </div>

                  {entry.notInMood ? (
                    <p className="mt-2 text-sm text-[#2A322E] dark:text-[#E3EAE5] inline-flex items-center gap-2">
                      <ThumbsUp className="w-4 h-4 text-[#46685A] dark:text-[#8FB3A2]" />
                      <span>Honored low capacity—no nudges.</span>
                    </p>
                  ) : (
                    <>
                      {entry.note?.trim() && (
                        <p className="mt-2 text-sm text-[#2A322E] dark:text-[#E3EAE5] leading-relaxed">
                          {entry.note.trim()}
                        </p>
                      )}
                      {stepNames.length > 0 && (
                        <p className="mt-2 text-xs text-[#46685A] dark:text-[#8FB3A2]">
                          {stepNames.join(' · ')}
                        </p>
                      )}
                    </>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
