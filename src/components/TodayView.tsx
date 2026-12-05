import React, { useState } from 'react';
import { Check, ThumbsUp, X } from 'lucide-react';
import {
  ENERGY_OPTIONS,
  MOOD_OPTIONS,
  selectGentleInvitations,
} from '../data/defaults';
import { usePWAInstall } from '../hooks/usePWAInstall';
import {
  AppSettings,
  DailyEntry,
  EnergyOption,
  GentleStep,
  MoodOption,
  RoutineAnchor,
} from '../types/companion';
import { formatReadableDate, getTimeOfDayGreeting } from '../utils/dates';
import { PWAInstallButton } from './PWAInstallButton';

interface TodayViewProps {
  todayKey: string;
  entry: DailyEntry | undefined;
  anchors: RoutineAnchor[];
  steps: GentleStep[];
  settings: AppSettings;
  onNotInMood: (value: boolean) => void;
  onSelectMood: (mood: MoodOption) => void;
  onSelectEnergy: (energy: EnergyOption) => void;
  onNoteChange: (note: string) => void;
  onToggleStep: (stepId: string) => void;
  onDismissInstallBanner: () => void;
  onOpenBicycle: () => void;
}

export const TodayView: React.FC<TodayViewProps> = ({
  todayKey,
  entry,
  anchors,
  steps,
  settings,
  onNotInMood,
  onSelectMood,
  onSelectEnergy,
  onNoteChange,
  onToggleStep,
  onDismissInstallBanner,
  onOpenBicycle,
}) => {
  const [showAllSteps, setShowAllSteps] = useState(false);
  const { isInstalled } = usePWAInstall();
  const greeting = getTimeOfDayGreeting(settings.firstName, settings.wording);
  const anchorMap = new Map(anchors.map((a) => [a.id, a]));
  const w = settings.wording;

  const isNotInMood = entry?.notInMood === true;
  const hasCheckedIn = Boolean(entry?.mood || entry?.energy || (entry?.completedStepIds.length ?? 0) > 0);
  const completedSet = new Set(entry?.completedStepIds ?? []);

  const invitations = selectGentleInvitations(
    steps,
    anchors,
    entry?.energy,
    entry?.mood,
    greeting.window,
    showAllSteps
  );

  // Strict Thumbs-Up Boundary: No nudges, no task list, just a quiet acknowledgment
  if (isNotInMood) {
    return (
      <section aria-label="Quiet acknowledgment" className="py-6 sm:py-12">
        <div className="max-w-lg mx-auto rounded-3xl bg-[#FFFFFF] dark:bg-[#1E2421] border border-[#DCE2DC] dark:border-[#2D3531] p-8 sm:p-10 text-center">
          <p className="text-xs text-[#56625C] dark:text-[#9AA8A0]">
            {formatReadableDate(todayKey)}
          </p>

          <div className="mt-8 mb-6 mx-auto w-16 h-16 rounded-2xl bg-[#EAEFEA] dark:bg-[#262E2A] flex items-center justify-center text-[#46685A] dark:text-[#8FB3A2]">
            <ThumbsUp className="w-7 h-7" strokeWidth={1.75} />
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-medium text-[#2A322E] dark:text-[#E3EAE5]">
            {w.thumbsUpTitle}
          </h1>
          <p className="mt-3 text-base text-[#56625C] dark:text-[#9AA8A0] leading-relaxed">
            {w.thumbsUpBody}
          </p>

          <div className="mt-8 pt-6 border-t border-[#EAEFEA] dark:border-[#2A322E]">
            <button
              type="button"
              onClick={() => onNotInMood(false)}
              className="min-h-[44px] px-4 py-2 rounded-xl text-sm text-[#56625C] dark:text-[#9AA8A0] hover:text-[#2A322E] dark:hover:text-[#E3EAE5] hover:bg-[#F4F6F4] dark:hover:bg-[#262E2A] transition-colors"
            >
              {w.reopenCheckInButton}
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
      {/* Left Column: Morning Greeting, Thumbs-Up Boundary & Mood/Energy Check-In */}
      <section
        aria-label="Daily check-in"
        className="lg:col-span-6 rounded-3xl bg-[#FFFFFF] dark:bg-[#1E2421] border border-[#DCE2DC] dark:border-[#2D3531] p-6 sm:p-8"
      >
        <p className="text-xs text-[#56625C] dark:text-[#9AA8A0]">
          <span>{formatReadableDate(todayKey)}</span>
          <span aria-hidden="true"> · </span>
          <span>{greeting.windowLabel}</span>
        </p>

        <h1 className="mt-3 font-display text-2xl sm:text-3xl font-medium text-[#2A322E] dark:text-[#E3EAE5] leading-snug">
          {greeting.title}
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-[#56625C] dark:text-[#9AA8A0] leading-relaxed">
          {greeting.subtitle}
        </p>

        {/* Boundary action always reachable right at the top */}
        <div className="mt-5">
          <button
            type="button"
            onClick={() => onNotInMood(true)}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 min-h-[48px] px-5 py-2.5 rounded-xl border border-[#DCE2DC] dark:border-[#2D3531] bg-[#F4F6F4] dark:bg-[#151917] text-[#2A322E] dark:text-[#E3EAE5] text-sm font-medium hover:bg-[#EAEFEA] dark:hover:bg-[#262E2A] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#46685A]"
          >
            <ThumbsUp className="w-4 h-4 text-[#46685A] dark:text-[#8FB3A2] shrink-0" />
            <span>{w.notInMoodButton}</span>
          </button>
        </div>

        <div className="mt-7 pt-7 border-t border-[#EAEFEA] dark:border-[#2A322E] space-y-6">
          {/* Mood Selection */}
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-sm font-medium text-[#2A322E] dark:text-[#E3EAE5] font-sans">
                Mood
              </h2>
              {entry?.mood && (
                <span className="text-xs text-[#56625C] dark:text-[#9AA8A0]">
                  {MOOD_OPTIONS.find((m) => m.value === entry.mood)?.hint}
                </span>
              )}
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {MOOD_OPTIONS.map((option) => {
                const active = entry?.mood === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onSelectMood(option.value)}
                    className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#46685A] ${
                      active
                        ? 'bg-[#46685A] text-[#F4F6F4]'
                        : 'bg-[#F4F6F4] dark:bg-[#151917] text-[#2A322E] dark:text-[#E3EAE5] border border-[#DCE2DC] dark:border-[#2D3531] hover:bg-[#EAEFEA] dark:hover:bg-[#262E2A]'
                    }`}
                  >
                    {settings.moodLabels[option.value] || option.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Energy Selection */}
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-sm font-medium text-[#2A322E] dark:text-[#E3EAE5] font-sans">
                Energy
              </h2>
              {entry?.energy && (
                <span className="text-xs text-[#56625C] dark:text-[#9AA8A0]">
                  {ENERGY_OPTIONS.find((e) => e.value === entry.energy)?.hint}
                </span>
              )}
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {ENERGY_OPTIONS.map((option) => {
                const active = entry?.energy === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onSelectEnergy(option.value)}
                    className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#576B7A] ${
                      active
                        ? 'bg-[#576B7A] text-[#F4F6F4]'
                        : 'bg-[#F4F6F4] dark:bg-[#151917] text-[#2A322E] dark:text-[#E3EAE5] border border-[#DCE2DC] dark:border-[#2D3531] hover:bg-[#EAEFEA] dark:hover:bg-[#262E2A]'
                    }`}
                  >
                    {settings.energyLabels[option.value] || option.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional one-line reflection */}
          <div>
            <label
              htmlFor="today-quiet-note"
              className="block text-sm font-medium text-[#2A322E] dark:text-[#E3EAE5]"
            >
              Quiet note <span className="font-normal text-[#56625C] dark:text-[#9AA8A0]">· optional</span>
            </label>
            <textarea
              id="today-quiet-note"
              rows={2}
              value={entry?.note ?? ''}
              onChange={(e) => onNoteChange(e.target.value)}
              placeholder="A sentence if you want to leave a thought here..."
              className="mt-2 w-full rounded-xl bg-[#F4F6F4] dark:bg-[#151917] border border-[#DCE2DC] dark:border-[#2D3531] px-3.5 py-2.5 text-sm text-[#2A322E] dark:text-[#E3EAE5] placeholder:text-[#78847D] dark:placeholder:text-[#75837B] focus:outline-none focus:border-[#46685A] dark:focus:border-[#8FB3A2] resize-none"
            />
          </div>
        </div>
      </section>

      {/* Right Column: Routine-Anchored Gentle Invitations */}
      <section
        aria-label="Gentle invitations"
        className="lg:col-span-6 space-y-6"
      >
        <div className="rounded-3xl bg-[#FFFFFF] dark:bg-[#1E2421] border border-[#DCE2DC] dark:border-[#2D3531] p-6 sm:p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-medium text-[#2A322E] dark:text-[#E3EAE5]">
                {w.invitationsTitle}
              </h2>
              <p className="mt-1 text-sm text-[#56625C] dark:text-[#9AA8A0]">
                {w.invitationsSubtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAllSteps((prev) => !prev)}
              className="min-h-[44px] px-3 py-1.5 rounded-xl text-xs font-medium text-[#46685A] dark:text-[#8FB3A2] hover:bg-[#EAEFEA] dark:hover:bg-[#262E2A] transition-colors whitespace-nowrap shrink-0"
            >
              {showAllSteps ? 'Show fewer' : 'See all routines'}
            </button>
          </div>

          {!hasCheckedIn && !showAllSteps ? (
            <div className="mt-6 pt-6 border-t border-[#EAEFEA] dark:border-[#2A322E]">
              <p className="text-sm text-[#56625C] dark:text-[#9AA8A0] leading-relaxed">
                Tap how your mood or energy feels whenever you&apos;re ready, and I&apos;ll match a couple of light ideas to your day—like a glass of water or a short walk around the block.
              </p>
            </div>
          ) : (
            <div className="mt-5 divide-y divide-[#EAEFEA] dark:divide-[#2A322E]">
              {invitations.map((step) => {
                const anchor = anchorMap.get(step.anchorId);
                const checked = completedSet.has(step.id);
                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => onToggleStep(step.id)}
                    aria-pressed={checked}
                    className="w-full min-h-[64px] py-4 flex items-start gap-4 text-left group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#46685A] rounded-xl"
                  >
                    <span
                      aria-hidden="true"
                      className={`mt-0.5 w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                        checked
                          ? 'bg-[#46685A] border-[#46685A] text-[#F4F6F4]'
                          : 'bg-[#F4F6F4] dark:bg-[#151917] border-[#CBD4CD] dark:border-[#39443E] group-hover:border-[#46685A]'
                      }`}
                    >
                      {checked && <Check className="w-4 h-4" strokeWidth={2.25} />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-[#56625C] dark:text-[#9AA8A0]">
                        <span>{anchor?.title ?? 'Anytime'}</span>
                        {step.category === 'bicycle' && (
                          <>
                            <span aria-hidden="true"> · </span>
                            <span>Bicycle</span>
                          </>
                        )}
                      </p>
                      <p
                        className={`mt-0.5 text-sm sm:text-base font-medium transition-colors ${
                          checked
                            ? 'text-[#46685A] dark:text-[#8FB3A2]'
                            : 'text-[#2A322E] dark:text-[#E3EAE5]'
                        }`}
                      >
                        {step.title}
                      </p>
                      <p className="mt-0.5 text-sm text-[#56625C] dark:text-[#9AA8A0]">
                        {step.subtext}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          <div className="mt-5 pt-4 border-t border-[#EAEFEA] dark:border-[#2A322E] flex items-center justify-between gap-4">
            <span className="text-xs text-[#56625C] dark:text-[#9AA8A0]">
              Want to look at your cycling steps?
            </span>
            <button
              type="button"
              onClick={onOpenBicycle}
              className="min-h-[44px] px-3 py-1.5 rounded-xl text-xs font-medium text-[#46685A] dark:text-[#8FB3A2] hover:bg-[#EAEFEA] dark:hover:bg-[#262E2A] transition-colors whitespace-nowrap shrink-0"
            >
              Open Bicycle Corner
            </button>
          </div>
        </div>

        {/* Non-intrusive iPhone / Device Install card when not installed */}
        {!isInstalled && !settings.installBannerDismissed && (
          <div className="rounded-2xl bg-[#EAEFEA]/70 dark:bg-[#1E2421] border border-[#DCE2DC] dark:border-[#2D3531] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-sm font-medium text-[#2A322E] dark:text-[#E3EAE5]">
                Keep this on your iPhone Home Screen
              </p>
              <p className="mt-0.5 text-xs text-[#56625C] dark:text-[#9AA8A0]">
                Works offline with private on-device storage.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <PWAInstallButton compact />
              <button
                type="button"
                onClick={onDismissInstallBanner}
                aria-label="Hide install prompt"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#56625C] dark:text-[#9AA8A0] hover:bg-[#DCE2DC]/60 dark:hover:bg-[#262E2A] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
