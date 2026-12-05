import React, { useState } from 'react';
import { Bike, Check, Plus } from 'lucide-react';
import { CustomWording, DailyEntry, EnergyFloor, GentleStep, RoutineAnchor } from '../types/companion';
import { formatReadableDate, getRecentDateKeys } from '../utils/dates';

interface BicycleViewProps {
  todayKey: string;
  entries: Record<string, DailyEntry>;
  anchors: RoutineAnchor[];
  steps: GentleStep[];
  wording: CustomWording;
  onToggleStep: (stepId: string) => void;
  onAddBikeStep: (input: {
    anchorId: string;
    title: string;
    subtext: string;
    category: 'bicycle';
    energyFloor: EnergyFloor;
  }) => void;
}

export const BicycleView: React.FC<BicycleViewProps> = ({
  todayKey,
  entries,
  anchors,
  steps,
  wording,
  onToggleStep,
  onAddBikeStep,
}) => {
  const [title, setTitle] = useState('');
  const [subtext, setSubtext] = useState('');
  const [energyFloor, setEnergyFloor] = useState<EnergyFloor>('quiet');
  const [showAddForm, setShowAddForm] = useState(false);

  const bikeSteps = steps.filter((s) => s.category === 'bicycle');
  const bikeStepIds = new Set(bikeSteps.map((s) => s.id));
  const todayCompleted = new Set(entries[todayKey]?.completedStepIds ?? []);
  const recentKeys = getRecentDateKeys(28);
  const bikeAnchorId =
    anchors.find((a) => a.id === 'anchor-bike')?.id ?? anchors[0]?.id ?? 'anchor-bike';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddBikeStep({
      anchorId: bikeAnchorId,
      title,
      subtext,
      category: 'bicycle',
      energyFloor,
    });
    setTitle('');
    setSubtext('');
    setShowAddForm(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
      {/* Left: Gentle Cycling Ladder */}
      <section
        aria-label="Bicycle corner steps"
        className="lg:col-span-7 rounded-3xl bg-surface border border-hairline shadow-rest p-6 sm:p-9"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs text-ink-soft">
              <span>Bicycle corner</span>
              <span aria-hidden="true"> · </span>
              <span>{todayKey}</span>
            </p>
            <h1 className="mt-3 font-display text-3xl sm:text-4xl font-medium text-ink leading-tight">
              {wording.bicycleTitle}
            </h1>
            <p className="mt-3 text-sm sm:text-base text-ink-soft leading-relaxed">
              {wording.bicycleSubtitle}
            </p>
          </div>
          <div className="hidden sm:flex w-12 h-12 rounded-full bg-sage-soft items-center justify-center text-sage shrink-0">
            <Bike className="w-5 h-5" />
          </div>
        </div>

        <ol className="mt-7 relative">
          {bikeSteps.map((step, index) => {
            const checked = todayCompleted.has(step.id);
            const isLast = index === bikeSteps.length - 1;
            const floorLabel =
              step.energyFloor === 'any'
                ? 'Low-capacity friendly'
                : step.energyFloor === 'quiet'
                  ? 'Quiet energy'
                  : 'Steady energy';

            return (
              <li key={step.id} className="relative flex gap-4">
                {!isLast && (
                  <span
                    aria-hidden="true"
                    className="absolute left-[13px] top-10 bottom-0 w-px bg-hairline"
                  />
                )}
                <button
                  type="button"
                  onClick={() => onToggleStep(step.id)}
                  aria-pressed={checked}
                  className="relative z-10 flex-1 min-h-[72px] py-4 flex items-start gap-4 text-left group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage rounded-2xl"
                >
                  <span
                    aria-hidden="true"
                    className={`w-7 h-7 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                      checked
                        ? 'bg-sage border-sage text-sage-ink'
                        : 'bg-surface border-hairline group-hover:border-sage'
                    }`}
                  >
                    {checked ? (
                      <Check className="w-4 h-4 animate-check-pop" strokeWidth={2.25} />
                    ) : (
                      <span className="text-[10px] font-medium text-ink-faint tabular-nums">
                        {index + 1}
                      </span>
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-ink-soft">{floorLabel}</p>
                    <p
                      className={`mt-0.5 text-base font-medium transition-colors ${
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
              </li>
            );
          })}
        </ol>

        <div className="mt-6 pt-6 border-t border-hairline-soft">
          {!showAddForm ? (
            <button
              type="button"
              onClick={() => setShowAddForm(true)}
              className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2 rounded-full border border-hairline text-sm font-medium text-ink hover:bg-sage-soft transition-colors"
            >
              <Plus className="w-4 h-4 text-sage" />
              <span>Add a small bike step</span>
            </button>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="bike-step-title"
                  className="block text-xs font-medium text-ink-soft"
                >
                  Gentle step
                </label>
                <input
                  id="bike-step-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Put my helmet by the front door"
                  className="mt-1.5 w-full min-h-[44px] rounded-2xl bg-sunken border border-hairline px-4 text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:border-sage"
                />
              </div>
              <div>
                <label
                  htmlFor="bike-step-subtext"
                  className="block text-xs font-medium text-ink-soft"
                >
                  Kind reminder (optional)
                </label>
                <input
                  id="bike-step-subtext"
                  type="text"
                  value={subtext}
                  onChange={(e) => setSubtext(e.target.value)}
                  placeholder="e.g., Just making tomorrow easier"
                  className="mt-1.5 w-full min-h-[44px] rounded-2xl bg-sunken border border-hairline px-4 text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:border-sage"
                />
              </div>
              <div>
                <span className="block text-xs font-medium text-ink-soft">
                  When does this feel right?
                </span>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {(
                    [
                      { value: 'any', label: 'Any energy' },
                      { value: 'quiet', label: 'Quiet energy' },
                      { value: 'steady', label: 'Steady energy' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setEnergyFloor(opt.value)}
                      className={`min-h-[44px] px-4 py-2 rounded-full text-xs font-medium transition-colors ${
                        energyFloor === opt.value
                          ? 'bg-sage text-sage-ink'
                          : 'bg-sunken text-ink border border-hairline hover:bg-sage-soft'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  className="min-h-[44px] px-5 py-2 rounded-full bg-sage text-sage-ink text-sm font-medium hover:bg-sage-strong transition-colors"
                >
                  Save step
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="min-h-[44px] px-4 py-2 rounded-full text-sm text-ink-soft hover:bg-sunken transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      </section>

      {/* Right: Quiet 4-Week Presence Lattice (No Numbers / No Streaks) */}
      <section
        aria-label="Recent bicycle presence"
        className="lg:col-span-5 rounded-3xl bg-surface border border-hairline shadow-rest p-6 sm:p-9"
      >
        <h2 className="font-display text-2xl font-medium text-ink">
          Quiet presence
        </h2>
        <p className="mt-2 text-sm text-ink-soft leading-relaxed">
          Days you connected with your bike in any small way over the last four weeks. Empty spaces are simply rest&mdash;never missed streaks.
        </p>

        <div
          className="mt-7 grid grid-cols-7 gap-2.5"
          role="list"
          aria-label="Last 28 days bicycle checkmarks"
        >
          {recentKeys.map((dateKey) => {
            const entry = entries[dateKey];
            const didBikeStep = Boolean(
              entry?.completedStepIds.some((id) => bikeStepIds.has(id))
            );
            const isToday = dateKey === todayKey;

            return (
              <div
                key={dateKey}
                role="listitem"
                title={`${formatReadableDate(dateKey)}${didBikeStep ? ' · Bicycle checkmark' : ''}`}
                className={`aspect-square rounded-full flex items-center justify-center border transition-colors ${
                  didBikeStep
                    ? 'bg-sage border-sage text-sage-ink shadow-rest'
                    : isToday
                      ? 'bg-sunken border-sage/60'
                      : 'bg-sunken border-hairline-soft'
                }`}
              >
                {didBikeStep ? (
                  <Check className="w-3.5 h-3.5" strokeWidth={2.25} />
                ) : (
                  <span className="sr-only">{dateKey}</span>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-7 pt-5 border-t border-hairline-soft flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-ink-soft">
          <span className="inline-flex items-center gap-2">
            <span className="w-3.5 h-3.5 rounded-full bg-sage inline-block" aria-hidden="true" />
            <span>Bike checkmark</span>
          </span>
          <span className="inline-flex items-center gap-2">
            <span
              className="w-3.5 h-3.5 rounded-full bg-sunken border border-hairline inline-block"
              aria-hidden="true"
            />
            <span>Rest or other day</span>
          </span>
        </div>
      </section>
    </div>
  );
};
