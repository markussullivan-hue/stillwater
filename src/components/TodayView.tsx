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
      <section aria-label="Quiet acknowledgment" className="py-6 sm:py-12 animate-fade-rise">
        <div className="max-w-lg mx-auto rounded-3xl bg-surface border border-hairline shadow-rest p-8 sm:p-12 text-center">
          <p className="text-xs text-ink-soft">
            {formatReadableDate(todayKey)}
          </p>

          <div className="mt-9 mb-7 mx-auto w-16 h-16 rounded-full bg-sage-soft flex items-center justify-center text-sage">
            <ThumbsUp className="w-7 h-7" strokeWidth={1.75} />
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-medium text-ink leading-tight">
            {w.thumbsUpTitle}
          </h1>
          <p className="mt-4 text-base text-ink-soft leading-relaxed">
            {w.thumbsUpBody}
          </p>

          <div className="mt-9 pt-7 border-t border-hairline-soft">
            <button
              type="button"
              onClick={() => onNotInMood(false)}
              className="min-h-[44px] px-5 py-2 rounded-full text-sm text-ink-soft hover:text-ink hover:bg-sunken transition-colors"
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
        className="lg:col-span-6 rounded-3xl bg-surface border border-hairline shadow-rest p-6 sm:p-9"
      >
        <p className="text-xs text-ink-soft">
          <span>{formatReadableDate(todayKey)}</span>
          <span aria-hidden="true"> · </span>
          <span>{greeting.windowLabel}</span>
        </p>

        <h1 className="mt-4 font-display text-3xl sm:text-4xl font-medium text-ink leading-tight">
          {greeting.title}
        </h1>
        <p className="mt-3 text-sm sm:text-base text-ink-soft leading-relaxed">
          {greeting.subtitle}
        </p>

        {/* Boundary action always reachable right at the top */}
        <div className="mt-6">
          <button
            type="button"
            onClick={() => onNotInMood(true)}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 min-h-[48px] px-5 py-2.5 rounded-full border border-hairline bg-sunken text-ink text-sm font-medium hover:bg-sage-soft transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage"
          >
            <ThumbsUp className="w-4 h-4 text-sage shrink-0" />
            <span>{w.notInMoodButton}</span>
          </button>
        </div>

        <div className="mt-8 pt-8 border-t border-hairline-soft space-y-7">
          {/* Mood Selection */}
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-sm font-medium text-ink font-sans">
                Mood
              </h2>
              {entry?.mood && (
                <span className="text-xs text-ink-soft">
                  {MOOD_OPTIONS.find((m) => m.value === entry.mood)?.hint}
                </span>
              )}
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {MOOD_OPTIONS.map((option) => {
                const active = entry?.mood === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onSelectMood(option.value)}
                    className={`min-h-[44px] px-4 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage ${
                      active
                        ? 'bg-sage text-sage-ink shadow-rest'
                        : 'bg-sunken text-ink border border-hairline hover:bg-sage-soft'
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
              <h2 className="text-sm font-medium text-ink font-sans">
                Energy
              </h2>
              {entry?.energy && (
                <span className="text-xs text-ink-soft">
                  {ENERGY_OPTIONS.find((e) => e.value === entry.energy)?.hint}
                </span>
              )}
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {ENERGY_OPTIONS.map((option) => {
                const active = entry?.energy === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onSelectEnergy(option.value)}
                    className={`min-h-[44px] px-4 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate ${
                      active
                        ? 'bg-slate text-sage-ink shadow-rest'
                        : 'bg-sunken text-ink border border-hairline hover:bg-slate-soft'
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
              className="block text-sm font-medium text-ink"
            >
              Quiet note <span className="font-normal text-ink-soft">· optional</span>
            </label>
            <textarea
              id="today-quiet-note"
              rows={2}
              value={entry?.note ?? ''}
              onChange={(e) => onNoteChange(e.target.value)}
              placeholder="A sentence if you want to leave a thought here..."
              className="mt-2.5 w-full rounded-2xl bg-sunken border border-hairline px-4 py-3 text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:border-sage resize-none"
            />
          </div>
        </div>
      </section>

      {/* Right Column: Routine-Anchored Gentle Invitations */}
      <section
        aria-label="Gentle invitations"
        className="lg:col-span-6 space-y-6"
      >
        <div className="rounded-3xl bg-surface border border-hairline shadow-rest p-6 sm:p-9">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="font-display text-2xl font-medium text-ink">
                {w.invitationsTitle}
              </h2>
              <p className="mt-1.5 text-sm text-ink-soft">
                {w.invitationsSubtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAllSteps((prev) => !prev)}
              className="min-h-[44px] px-3.5 py-1.5 rounded-full text-xs font-medium text-sage hover:bg-sage-soft transition-colors whitespace-nowrap shrink-0"
            >
              {showAllSteps ? 'Show fewer' : 'See all routines'}
            </button>
          </div>

          {!hasCheckedIn && !showAllSteps ? (
            <div className="mt-7 pt-7 border-t border-hairline-soft">
              <p className="text-sm text-ink-soft leading-relaxed">
                Tap how your mood or energy feels whenever you&apos;re ready, and I&apos;ll match a couple of light ideas to your day&mdash;like a glass of water or a short walk around the block.
              </p>
            </div>
          ) : (
            <div className="mt-5 divide-y divide-hairline-soft">
              {invitations.map((step) => {
                const anchor = anchorMap.get(step.anchorId);
                const checked = completedSet.has(step.id);
                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => onToggleStep(step.id)}
                    aria-pressed={checked}
                    className="w-full min-h-[68px] py-4 flex items-start gap-4 text-left group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage rounded-2xl"
                  >
                    <span
                      aria-hidden="true"
                      className={`mt-0.5 w-6 h-6 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                        checked
                          ? 'bg-sage border-sage text-sage-ink'
                          : 'bg-sunken border-hairline group-hover:border-sage'
                      }`}
                    >
                      {checked && (
                        <Check className="w-4 h-4 animate-check-pop" strokeWidth={2.25} />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-ink-soft">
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
                            ? 'text-sage line-through decoration-sage/40'
                            : 'text-ink'
                        }`}
                      >
                        {step.title}
                      </p>
                      <p className="mt-0.5 text-sm text-ink-soft">
                        {step.subtext}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          <div className="mt-6 pt-5 border-t border-hairline-soft flex items-center justify-between gap-4">
            <span className="text-xs text-ink-soft">
              Want to look at your cycling steps?
            </span>
            <button
              type="button"
              onClick={onOpenBicycle}
              className="min-h-[44px] px-3.5 py-1.5 rounded-full text-xs font-medium text-sage hover:bg-sage-soft transition-colors whitespace-nowrap shrink-0"
            >
              Open Bicycle Corner
            </button>
          </div>
        </div>

        {/* Non-intrusive iPhone / Device Install card when not installed */}
        {!isInstalled && !settings.installBannerDismissed && (
          <div className="animate-fade-in rounded-3xl bg-sage-soft/60 border border-hairline p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-sm font-medium text-ink">
                Keep this on your iPhone Home Screen
              </p>
              <p className="mt-0.5 text-xs text-ink-soft">
                Works offline with private on-device storage.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <PWAInstallButton compact />
              <button
                type="button"
                onClick={onDismissInstallBanner}
                aria-label="Hide install prompt"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-ink-soft hover:bg-canvas transition-colors"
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
