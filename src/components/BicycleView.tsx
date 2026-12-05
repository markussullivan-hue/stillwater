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
        className="lg:col-span-7 rounded-3xl bg-[#FFFFFF] dark:bg-[#1E2421] border border-[#DCE2DC] dark:border-[#2D3531] p-6 sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs text-[#56625C] dark:text-[#9AA8A0]">
              <span>Bicycle corner</span>
              <span aria-hidden="true"> · </span>
              <span>{todayKey}</span>
            </p>
            <h1 className="mt-2 font-display text-2xl sm:text-3xl font-medium text-[#2A322E] dark:text-[#E3EAE5]">
              {wording.bicycleTitle}
            </h1>
            <p className="mt-2 text-sm sm:text-base text-[#56625C] dark:text-[#9AA8A0] leading-relaxed">
              {wording.bicycleSubtitle}
            </p>
          </div>
          <div className="hidden sm:flex w-11 h-11 rounded-2xl bg-[#EAEFEA] dark:bg-[#262E2A] items-center justify-center text-[#46685A] dark:text-[#8FB3A2] shrink-0">
            <Bike className="w-5 h-5" />
          </div>
        </div>

        <div className="mt-6 divide-y divide-[#EAEFEA] dark:divide-[#2A322E]">
          {bikeSteps.map((step, index) => {
            const checked = todayCompleted.has(step.id);
            const floorLabel =
              step.energyFloor === 'any'
                ? 'Low-capacity friendly'
                : step.energyFloor === 'quiet'
                  ? 'Quiet energy'
                  : 'Steady energy';

            return (
              <button
                key={step.id}
                type="button"
                onClick={() => onToggleStep(step.id)}
                aria-pressed={checked}
                className="w-full min-h-[68px] py-4 flex items-start gap-4 text-left group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#46685A] rounded-xl"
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
                    <span className="tabular-nums">Step 0{index + 1}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{floorLabel}</span>
                  </p>
                  <p
                    className={`mt-0.5 text-base font-medium transition-colors ${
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

        <div className="mt-6 pt-5 border-t border-[#EAEFEA] dark:border-[#2A322E]">
          {!showAddForm ? (
            <button
              type="button"
              onClick={() => setShowAddForm(true)}
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl border border-[#DCE2DC] dark:border-[#2D3531] text-sm font-medium text-[#2A322E] dark:text-[#E3EAE5] hover:bg-[#F4F6F4] dark:hover:bg-[#262E2A] transition-colors"
            >
              <Plus className="w-4 h-4 text-[#46685A] dark:text-[#8FB3A2]" />
              <span>Add a small bike step</span>
            </button>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="bike-step-title"
                  className="block text-xs font-medium text-[#56625C] dark:text-[#9AA8A0]"
                >
                  Gentle step
                </label>
                <input
                  id="bike-step-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Put my helmet by the front door"
                  className="mt-1.5 w-full min-h-[44px] rounded-xl bg-[#F4F6F4] dark:bg-[#151917] border border-[#DCE2DC] dark:border-[#2D3531] px-3.5 text-sm text-[#2A322E] dark:text-[#E3EAE5] focus:outline-none focus:border-[#46685A]"
                />
              </div>
              <div>
                <label
                  htmlFor="bike-step-subtext"
                  className="block text-xs font-medium text-[#56625C] dark:text-[#9AA8A0]"
                >
                  Kind reminder (optional)
                </label>
                <input
                  id="bike-step-subtext"
                  type="text"
                  value={subtext}
                  onChange={(e) => setSubtext(e.target.value)}
                  placeholder="e.g., Just making tomorrow easier"
                  className="mt-1.5 w-full min-h-[44px] rounded-xl bg-[#F4F6F4] dark:bg-[#151917] border border-[#DCE2DC] dark:border-[#2D3531] px-3.5 text-sm text-[#2A322E] dark:text-[#E3EAE5] focus:outline-none focus:border-[#46685A]"
                />
              </div>
              <div>
                <span className="block text-xs font-medium text-[#56625C] dark:text-[#9AA8A0]">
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
                      className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-medium transition-colors ${
                        energyFloor === opt.value
                          ? 'bg-[#46685A] text-[#F4F6F4]'
                          : 'bg-[#F4F6F4] dark:bg-[#151917] text-[#2A322E] dark:text-[#E3EAE5] border border-[#DCE2DC] dark:border-[#2D3531]'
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
                  className="min-h-[44px] px-5 py-2 rounded-xl bg-[#46685A] text-[#F4F6F4] text-sm font-medium hover:bg-[#3A574B] transition-colors"
                >
                  Save step
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="min-h-[44px] px-4 py-2 rounded-xl text-sm text-[#56625C] dark:text-[#9AA8A0] hover:bg-[#F4F6F4] dark:hover:bg-[#262E2A] transition-colors"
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
        className="lg:col-span-5 rounded-3xl bg-[#FFFFFF] dark:bg-[#1E2421] border border-[#DCE2DC] dark:border-[#2D3531] p-6 sm:p-8"
      >
        <h2 className="font-display text-xl font-medium text-[#2A322E] dark:text-[#E3EAE5]">
          Quiet presence
        </h2>
        <p className="mt-1.5 text-sm text-[#56625C] dark:text-[#9AA8A0] leading-relaxed">
          Days you connected with your bike in any small way over the last four weeks. Empty spaces are simply rest—never missed streaks.
        </p>

        <div
          className="mt-6 grid grid-cols-7 gap-2.5"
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
                className={`aspect-square rounded-xl flex items-center justify-center border transition-colors ${
                  didBikeStep
                    ? 'bg-[#46685A] border-[#46685A] text-[#F4F6F4]'
                    : isToday
                      ? 'bg-[#F4F6F4] dark:bg-[#151917] border-[#46685A]/60 dark:border-[#8FB3A2]/60'
                      : 'bg-[#F4F6F4] dark:bg-[#151917] border-[#EAEFEA] dark:border-[#2A322E]'
                }`}
              >
                {didBikeStep ? (
                  <Check className="w-4 h-4" strokeWidth={2.25} />
                ) : (
                  <span className="sr-only">{dateKey}</span>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-6 pt-5 border-t border-[#EAEFEA] dark:border-[#2A322E] flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#56625C] dark:text-[#9AA8A0]">
          <span className="inline-flex items-center gap-2">
            <span className="w-3.5 h-3.5 rounded bg-[#46685A] inline-block" aria-hidden="true" />
            <span>Bike checkmark</span>
          </span>
          <span className="inline-flex items-center gap-2">
            <span
              className="w-3.5 h-3.5 rounded bg-[#F4F6F4] dark:bg-[#151917] border border-[#DCE2DC] dark:border-[#2D3531] inline-block"
              aria-hidden="true"
            />
            <span>Rest or other day</span>
          </span>
        </div>
      </section>
    </div>
  );
};
