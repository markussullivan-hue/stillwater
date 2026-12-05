import React, { useRef, useState } from 'react';
import { Bell, Download, Moon, Plus, RotateCcw, Sun, Trash2, Upload } from 'lucide-react';
import { ENERGY_OPTIONS, MOOD_OPTIONS } from '../data/defaults';
import {
  AnchorWindow,
  AppSettings,
  CustomWording,
  EnergyFloor,
  EnergyOption,
  GentleStep,
  MoodOption,
  RoutineAnchor,
  StepCategory,
} from '../types/companion';
import { PWAInstallButton } from './PWAInstallButton';

interface RoutinesViewProps {
  anchors: RoutineAnchor[];
  steps: GentleStep[];
  settings: AppSettings;
  onAddAnchor: (title: string, cue: string, window: AnchorWindow) => void;
  onUpdateAnchor: (id: string, title: string, cue: string, window: AnchorWindow) => void;
  onDeleteAnchor: (id: string) => void;
  onAddStep: (input: {
    anchorId: string;
    title: string;
    subtext: string;
    category: StepCategory;
    energyFloor: EnergyFloor;
  }) => void;
  onDeleteStep: (id: string) => void;
  onUpdateSettings: (partial: Partial<AppSettings>) => void;
  onUpdateWording: (partial: Partial<CustomWording>) => void;
  onUpdateMoodLabel: (mood: MoodOption, label: string) => void;
  onUpdateEnergyLabel: (energy: EnergyOption, label: string) => void;
  onResetWording: () => void;
  onPreviewNotification: () => void;
  onExportBackup: () => void;
  onImportBackup: (rawText: string) => { ok: boolean; message: string };
  onResetAllData: () => void;
}

type WordingSectionTab = 'greetings' | 'thumbsup' | 'screens' | 'labels';

export const RoutinesView: React.FC<RoutinesViewProps> = ({
  anchors,
  steps,
  settings,
  onAddAnchor,
  onUpdateAnchor,
  onDeleteAnchor,
  onAddStep,
  onDeleteStep,
  onUpdateSettings,
  onUpdateWording,
  onUpdateMoodLabel,
  onUpdateEnergyLabel,
  onResetWording,
  onPreviewNotification,
  onExportBackup,
  onImportBackup,
  onResetAllData,
}) => {
  const [wordingTab, setWordingTab] = useState<WordingSectionTab>('greetings');
  const [anchorTitle, setAnchorTitle] = useState('');
  const [anchorCue, setAnchorCue] = useState('');
  const [anchorWindow, setAnchorWindow] = useState<AnchorWindow>('morning');

  const [stepTitle, setStepTitle] = useState('');
  const [stepSubtext, setStepSubtext] = useState('');
  const [stepAnchorId, setStepAnchorId] = useState(anchors[0]?.id ?? 'anchor-coffee');
  const [stepCategory, setStepCategory] = useState<StepCategory>('care');
  const [stepFloor, setStepFloor] = useState<EnergyFloor>('any');

  const [editingAnchorId, setEditingAnchorId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editCue, setEditCue] = useState('');
  const [editWindow, setEditWindow] = useState<AnchorWindow>('morning');

  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleAddAnchor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!anchorTitle.trim()) return;
    onAddAnchor(anchorTitle, anchorCue, anchorWindow);
    setAnchorTitle('');
    setAnchorCue('');
  };

  const handleStartEditAnchor = (anchor: RoutineAnchor) => {
    setEditingAnchorId(anchor.id);
    setEditTitle(anchor.title);
    setEditCue(anchor.cue);
    setEditWindow(anchor.window);
  };

  const handleSaveEditAnchor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAnchorId) return;
    onUpdateAnchor(editingAnchorId, editTitle, editCue, editWindow);
    setEditingAnchorId(null);
  };

  const handleAddStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (!stepTitle.trim()) return;
    onAddStep({
      anchorId: stepAnchorId,
      title: stepTitle,
      subtext: stepSubtext,
      category: stepCategory,
      energyFloor: stepFloor,
    });
    setStepTitle('');
    setStepSubtext('');
  };

  const handleToggleBrowserNotifications = async () => {
    if (settings.softNotificationsEnabled) {
      onUpdateSettings({ softNotificationsEnabled: false });
      return;
    }

    if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
      try {
        await Notification.requestPermission();
      } catch {
        // Ignore if browser blocks notification prompt
      }
    }
    onUpdateSettings({ softNotificationsEnabled: true });
    onPreviewNotification();
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = onImportBackup(text);
    setFeedbackMsg(res.message);
    e.target.value = '';
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
      {/* Left Column: Routine Anchors & Gentle Steps */}
      <div className="lg:col-span-7 space-y-6">
        <section
          aria-label="Routine anchors"
          className="rounded-3xl bg-surface border border-hairline shadow-rest p-6 sm:p-8"
        >
          <h1 className="font-display text-2xl font-medium text-ink">
            Routine anchors
          </h1>
          <p className="mt-1.5 text-sm text-ink-soft leading-relaxed">
            Tie gentle steps to moments that already happen—like pouring your morning coffee—so you don&apos;t have to rely on rigid alarms.
          </p>

          <div className="mt-5 divide-y divide-hairline-soft">
            {anchors.map((anchor) => {
              const isEditing = editingAnchorId === anchor.id;
              return (
                <div key={anchor.id} className="py-4">
                  {isEditing ? (
                    <form onSubmit={handleSaveEditAnchor} className="space-y-3">
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        aria-label="Anchor title"
                        className="w-full min-h-[44px] rounded-2xl bg-sunken border border-hairline px-3.5 text-sm text-ink"
                      />
                      <input
                        type="text"
                        value={editCue}
                        onChange={(e) => setEditCue(e.target.value)}
                        aria-label="Anchor cue"
                        className="w-full min-h-[44px] rounded-2xl bg-sunken border border-hairline px-3.5 text-sm text-ink"
                      />
                      <div className="flex flex-wrap items-center gap-2">
                        {(['morning', 'midday', 'evening', 'anytime'] as const).map((w) => (
                          <button
                            key={w}
                            type="button"
                            onClick={() => setEditWindow(w)}
                            className={`min-h-[40px] px-4 py-1.5 rounded-full text-xs font-medium capitalize ${
                              editWindow === w
                                ? 'bg-sage text-sage-ink'
                                : 'bg-sunken border border-hairline'
                            }`}
                          >
                            {w}
                          </button>
                        ))}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="submit"
                          className="min-h-[44px] px-5 py-2 rounded-full bg-sage text-sage-ink text-xs font-medium"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingAnchorId(null)}
                          className="min-h-[44px] px-4 py-2 rounded-full text-xs text-ink-soft"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-xs text-ink-soft capitalize">
                          {anchor.window}
                        </p>
                        <p className="mt-0.5 text-base font-medium text-ink">
                          {anchor.title}
                        </p>
                        <p className="mt-0.5 text-sm text-ink-soft">
                          {anchor.cue}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleStartEditAnchor(anchor)}
                          className="min-h-[44px] px-3.5 py-1.5 rounded-full text-xs font-medium text-sage hover:bg-sage-soft"
                        >
                          Edit
                        </button>
                        {anchors.length > 1 && (
                          <button
                            type="button"
                            onClick={() => onDeleteAnchor(anchor.id)}
                            aria-label={`Remove ${anchor.title}`}
                            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-ink-soft hover:bg-sunken"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <form
            onSubmit={handleAddAnchor}
            className="mt-6 pt-6 border-t border-hairline-soft space-y-3"
          >
            <h2 className="text-sm font-medium text-ink font-sans">
              Add a routine anchor
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={anchorTitle}
                onChange={(e) => setAnchorTitle(e.target.value)}
                placeholder="e.g., After morning tea"
                className="min-h-[44px] rounded-2xl bg-sunken border border-hairline px-3.5 text-sm text-ink"
              />
              <input
                type="text"
                value={anchorCue}
                onChange={(e) => setAnchorCue(e.target.value)}
                placeholder="e.g., When I put my mug in the sink"
                className="min-h-[44px] rounded-2xl bg-sunken border border-hairline px-3.5 text-sm text-ink"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {(['morning', 'midday', 'evening', 'anytime'] as const).map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setAnchorWindow(w)}
                    className={`min-h-[40px] px-4 py-1.5 rounded-full text-xs font-medium capitalize ${
                      anchorWindow === w
                        ? 'bg-sage text-sage-ink'
                        : 'bg-sunken text-ink-soft border border-hairline'
                    }`}
                  >
                    {w}
                  </button>
                ))}
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 min-h-[44px] px-5 py-2 rounded-full bg-sage text-sage-ink text-sm font-medium hover:bg-sage-strong transition-colors whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>Add anchor</span>
              </button>
            </div>
          </form>
        </section>

        {/* Manage Gentle Steps */}
        <section
          aria-label="Gentle steps list"
          className="rounded-3xl bg-surface border border-hairline shadow-rest p-6 sm:p-8"
        >
          <h2 className="font-display text-xl font-medium text-ink">
            Gentle steps
          </h2>
          <p className="mt-1 text-sm text-ink-soft">
            Small, low-demand ideas paired with your anchors.
          </p>

          <div className="mt-4 divide-y divide-hairline-soft">
            {steps.map((step) => {
              const anchor = anchors.find((a) => a.id === step.anchorId);
              return (
                <div key={step.id} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-xs text-ink-soft">
                      <span>{anchor?.title ?? 'Anytime'}</span>
                      <span aria-hidden="true"> · </span>
                      <span className="capitalize">{step.category}</span>
                    </p>
                    <p className="text-sm font-medium text-ink">
                      {step.title}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteStep(step.id)}
                    aria-label={`Remove ${step.title}`}
                    className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-ink-soft hover:bg-sunken shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>

          <form
            onSubmit={handleAddStep}
            className="mt-6 pt-6 border-t border-hairline-soft space-y-3"
          >
            <h3 className="text-sm font-medium text-ink">
              Add a gentle step
            </h3>
            <input
              type="text"
              value={stepTitle}
              onChange={(e) => setStepTitle(e.target.value)}
              placeholder="e.g., Stretch shoulders for twenty seconds"
              className="w-full min-h-[44px] rounded-2xl bg-sunken border border-hairline px-3.5 text-sm text-ink"
            />
            <input
              type="text"
              value={stepSubtext}
              onChange={(e) => setStepSubtext(e.target.value)}
              placeholder="Gentle subtext (optional)"
              className="w-full min-h-[44px] rounded-2xl bg-sunken border border-hairline px-3.5 text-sm text-ink"
            />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select
                value={stepAnchorId}
                onChange={(e) => setStepAnchorId(e.target.value)}
                aria-label="Routine anchor"
                className="min-h-[44px] rounded-2xl bg-sunken border border-hairline px-3 text-sm text-ink"
              >
                {anchors.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.title}
                  </option>
                ))}
              </select>
              <select
                value={stepCategory}
                onChange={(e) => setStepCategory(e.target.value as StepCategory)}
                aria-label="Step category"
                className="min-h-[44px] rounded-2xl bg-sunken border border-hairline px-3 text-sm text-ink"
              >
                <option value="care">Care</option>
                <option value="movement">Movement</option>
                <option value="bicycle">Bicycle</option>
              </select>
              <select
                value={stepFloor}
                onChange={(e) => setStepFloor(e.target.value as EnergyFloor)}
                aria-label="Minimum comfort energy"
                className="min-h-[44px] rounded-2xl bg-sunken border border-hairline px-3 text-sm text-ink"
              >
                <option value="any">Any energy</option>
                <option value="quiet">Quiet energy</option>
                <option value="steady">Steady energy</option>
              </select>
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 min-h-[44px] px-5 py-2 rounded-full bg-sage text-sage-ink text-sm font-medium hover:bg-sage-strong transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Add step</span>
            </button>
          </form>
        </section>
      </div>

      {/* Right Column: Custom Wording, Soft Notifications, iPhone Install & Private Data */}
      <div className="lg:col-span-5 space-y-6">
        <section
          aria-label="Your voice and wording"
          className="rounded-3xl bg-surface border border-hairline shadow-rest p-6 sm:p-8 space-y-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-medium text-ink">
                Your voice &amp; wording
              </h2>
              <p className="mt-1 text-sm text-ink-soft">
                Rewrite any greeting, button, or screen text so it sounds like you.
              </p>
            </div>
            <button
              type="button"
              onClick={onResetWording}
              title="Restore default wording"
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-full text-xs text-ink-soft hover:bg-sunken shrink-0 whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>

          <div
            role="tablist"
            aria-label="Wording categories"
            className="flex items-center gap-1 p-1 rounded-2xl bg-sunken border border-hairline-soft overflow-x-auto"
          >
            {(
              [
                { id: 'greetings', label: 'Greetings' },
                { id: 'thumbsup', label: 'Thumbs-up' },
                { id: 'screens', label: 'Screens' },
                { id: 'labels', label: 'Mood & Energy' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={wordingTab === tab.id}
                onClick={() => setWordingTab(tab.id)}
                className={`min-h-[36px] px-3.5 py-1 rounded-full text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  wordingTab === tab.id
                    ? 'bg-surface text-ink shadow-xs'
                    : 'text-ink-soft hover:text-ink'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {wordingTab === 'greetings' && (
            <div className="space-y-3.5">
              <p className="text-xs text-ink-soft">
                Tip: include <code className="text-sage">{'{name}'}</code> if you want your first name inserted automatically.
              </p>
              <div>
                <label className="block text-xs font-medium text-ink-soft">
                  Morning greeting
                </label>
                <input
                  type="text"
                  value={settings.wording.morningGreeting}
                  onChange={(e) => onUpdateWording({ morningGreeting: e.target.value })}
                  className="mt-1 w-full min-h-[44px] rounded-2xl bg-sunken border border-hairline px-3.5 text-sm text-ink"
                />
                <textarea
                  rows={2}
                  value={settings.wording.morningSubtitle}
                  onChange={(e) => onUpdateWording({ morningSubtitle: e.target.value })}
                  aria-label="Morning subtitle"
                  className="mt-2 w-full rounded-2xl bg-sunken border border-hairline px-3.5 py-2 text-sm text-ink resize-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-soft">
                  Afternoon greeting
                </label>
                <input
                  type="text"
                  value={settings.wording.afternoonGreeting}
                  onChange={(e) => onUpdateWording({ afternoonGreeting: e.target.value })}
                  className="mt-1 w-full min-h-[44px] rounded-2xl bg-sunken border border-hairline px-3.5 text-sm text-ink"
                />
                <textarea
                  rows={2}
                  value={settings.wording.afternoonSubtitle}
                  onChange={(e) => onUpdateWording({ afternoonSubtitle: e.target.value })}
                  aria-label="Afternoon subtitle"
                  className="mt-2 w-full rounded-2xl bg-sunken border border-hairline px-3.5 py-2 text-sm text-ink resize-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-soft">
                  Evening greeting
                </label>
                <input
                  type="text"
                  value={settings.wording.eveningGreeting}
                  onChange={(e) => onUpdateWording({ eveningGreeting: e.target.value })}
                  className="mt-1 w-full min-h-[44px] rounded-2xl bg-sunken border border-hairline px-3.5 text-sm text-ink"
                />
                <textarea
                  rows={2}
                  value={settings.wording.eveningSubtitle}
                  onChange={(e) => onUpdateWording({ eveningSubtitle: e.target.value })}
                  aria-label="Evening subtitle"
                  className="mt-2 w-full rounded-2xl bg-sunken border border-hairline px-3.5 py-2 text-sm text-ink resize-none"
                />
              </div>
            </div>
          )}

          {wordingTab === 'thumbsup' && (
            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-ink-soft">
                  Boundary button text
                </label>
                <input
                  type="text"
                  value={settings.wording.notInMoodButton}
                  onChange={(e) => onUpdateWording({ notInMoodButton: e.target.value })}
                  className="mt-1 w-full min-h-[44px] rounded-2xl bg-sunken border border-hairline px-3.5 text-sm text-ink"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-soft">
                  Thumbs-up reply headline
                </label>
                <input
                  type="text"
                  value={settings.wording.thumbsUpTitle}
                  onChange={(e) => onUpdateWording({ thumbsUpTitle: e.target.value })}
                  className="mt-1 w-full min-h-[44px] rounded-2xl bg-sunken border border-hairline px-3.5 text-sm text-ink"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-soft">
                  Thumbs-up reply message
                </label>
                <textarea
                  rows={2}
                  value={settings.wording.thumbsUpBody}
                  onChange={(e) => onUpdateWording({ thumbsUpBody: e.target.value })}
                  className="mt-1 w-full rounded-2xl bg-sunken border border-hairline px-3.5 py-2 text-sm text-ink resize-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-soft">
                  Re-open check-in link
                </label>
                <input
                  type="text"
                  value={settings.wording.reopenCheckInButton}
                  onChange={(e) => onUpdateWording({ reopenCheckInButton: e.target.value })}
                  className="mt-1 w-full min-h-[44px] rounded-2xl bg-sunken border border-hairline px-3.5 text-sm text-ink"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-soft">
                  Soft banner message
                </label>
                <textarea
                  rows={2}
                  value={settings.wording.notificationBody}
                  onChange={(e) => onUpdateWording({ notificationBody: e.target.value })}
                  className="mt-1 w-full rounded-2xl bg-sunken border border-hairline px-3.5 py-2 text-sm text-ink resize-none"
                />
              </div>
            </div>
          )}

          {wordingTab === 'screens' && (
            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-ink-soft">
                  Companion name (top bar)
                </label>
                <input
                  type="text"
                  value={settings.wording.appName}
                  onChange={(e) => onUpdateWording({ appName: e.target.value })}
                  className="mt-1 w-full min-h-[44px] rounded-2xl bg-sunken border border-hairline px-3.5 text-sm text-ink"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-soft">
                  Today invitations heading &amp; subtext
                </label>
                <input
                  type="text"
                  value={settings.wording.invitationsTitle}
                  onChange={(e) => onUpdateWording({ invitationsTitle: e.target.value })}
                  className="mt-1 w-full min-h-[44px] rounded-2xl bg-sunken border border-hairline px-3.5 text-sm text-ink"
                />
                <textarea
                  rows={2}
                  value={settings.wording.invitationsSubtitle}
                  onChange={(e) => onUpdateWording({ invitationsSubtitle: e.target.value })}
                  className="mt-2 w-full rounded-2xl bg-sunken border border-hairline px-3.5 py-2 text-sm text-ink resize-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-soft">
                  Bicycle Corner heading &amp; subtext
                </label>
                <input
                  type="text"
                  value={settings.wording.bicycleTitle}
                  onChange={(e) => onUpdateWording({ bicycleTitle: e.target.value })}
                  className="mt-1 w-full min-h-[44px] rounded-2xl bg-sunken border border-hairline px-3.5 text-sm text-ink"
                />
                <textarea
                  rows={2}
                  value={settings.wording.bicycleSubtitle}
                  onChange={(e) => onUpdateWording({ bicycleSubtitle: e.target.value })}
                  className="mt-2 w-full rounded-2xl bg-sunken border border-hairline px-3.5 py-2 text-sm text-ink resize-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-soft">
                  History heading &amp; subtext
                </label>
                <input
                  type="text"
                  value={settings.wording.historyTitle}
                  onChange={(e) => onUpdateWording({ historyTitle: e.target.value })}
                  className="mt-1 w-full min-h-[44px] rounded-2xl bg-sunken border border-hairline px-3.5 text-sm text-ink"
                />
                <textarea
                  rows={2}
                  value={settings.wording.historySubtitle}
                  onChange={(e) => onUpdateWording({ historySubtitle: e.target.value })}
                  className="mt-2 w-full rounded-2xl bg-sunken border border-hairline px-3.5 py-2 text-sm text-ink resize-none"
                />
              </div>
            </div>
          )}

          {wordingTab === 'labels' && (
            <div className="space-y-4">
              <div>
                <p className="text-xs font-medium text-ink-soft mb-2">
                  Mood button words
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {MOOD_OPTIONS.map((m) => (
                    <div key={m.value}>
                      <span className="sr-only">{m.label}</span>
                      <input
                        type="text"
                        value={settings.moodLabels[m.value] ?? m.label}
                        onChange={(e) => onUpdateMoodLabel(m.value, e.target.value)}
                        aria-label={`Mood label for ${m.label}`}
                        className="w-full min-h-[44px] rounded-2xl bg-sunken border border-hairline px-3.5 text-sm text-ink"
                      />
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-medium text-ink-soft mb-2">
                  Energy button words
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {ENERGY_OPTIONS.map((en) => (
                    <div key={en.value}>
                      <input
                        type="text"
                        value={settings.energyLabels[en.value] ?? en.label}
                        onChange={(e) => onUpdateEnergyLabel(en.value, e.target.value)}
                        aria-label={`Energy label for ${en.label}`}
                        className="w-full min-h-[44px] rounded-2xl bg-sunken border border-hairline px-3.5 text-sm text-ink"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>

        <section
          aria-label="Soft notifications and iPhone setup"
          className="rounded-3xl bg-surface border border-hairline shadow-rest p-6 sm:p-8 space-y-5"
        >
          <div>
            <h2 className="font-display text-xl font-medium text-ink">
              Soft notifications &amp; iPhone
            </h2>
            <p className="mt-1 text-sm text-ink-soft">
              Calm, non-intrusive check-in cards with zero nagging.
            </p>
          </div>

          <div className="space-y-3 pt-2 border-t border-hairline-soft">
            <div className="flex items-center justify-between gap-4 py-1">
              <div>
                <p className="text-sm font-medium text-ink">
                  Gentle ping preview
                </p>
                <p className="text-xs text-ink-soft">
                  See how the soft morning banner looks.
                </p>
              </div>
              <button
                type="button"
                onClick={onPreviewNotification}
                className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-full border border-hairline text-xs font-medium text-ink hover:bg-sunken whitespace-nowrap shrink-0"
              >
                <Bell className="w-3.5 h-3.5 text-sage" />
                <span>Preview</span>
              </button>
            </div>

            <div className="flex items-center justify-between gap-4 py-1">
              <div>
                <p className="text-sm font-medium text-ink">
                  Quiet in-app morning greeting
                </p>
                <p className="text-xs text-ink-soft">
                  Shows a soft floating greeting when you haven&apos;t checked in yet.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.softNotificationsEnabled}
                onClick={handleToggleBrowserNotifications}
                className={`min-h-[44px] px-5 py-2 rounded-full text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  settings.softNotificationsEnabled
                    ? 'bg-sage text-sage-ink'
                    : 'bg-sunken text-ink-soft border border-hairline'
                }`}
              >
                {settings.softNotificationsEnabled ? 'On' : 'Off'}
              </button>
            </div>
          </div>

          <div className="pt-4 border-t border-hairline-soft flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-ink-soft">
              Install as standalone iPhone app
            </span>
            <PWAInstallButton />
          </div>
        </section>

        <section
          aria-label="Personal preferences and privacy"
          className="rounded-3xl bg-surface border border-hairline shadow-rest p-6 sm:p-8 space-y-5"
        >
          <div>
            <h2 className="font-display text-xl font-medium text-ink">
              Preferences &amp; private data
            </h2>
            <p className="mt-1 text-sm text-ink-soft">
              Everything stays on this device. No account, no cloud sync.
            </p>
          </div>

          <div>
            <label
              htmlFor="settings-first-name"
              className="block text-xs font-medium text-ink-soft"
            >
              First name for morning greetings (optional)
            </label>
            <input
              id="settings-first-name"
              type="text"
              value={settings.firstName}
              onChange={(e) => onUpdateSettings({ firstName: e.target.value })}
              placeholder="Leave blank for just 'Morning. How's things?'"
              className="mt-1.5 w-full min-h-[44px] rounded-2xl bg-sunken border border-hairline px-3.5 text-sm text-ink"
            />
          </div>

          <div className="flex items-center justify-between gap-4 pt-2 border-t border-hairline-soft">
            <div>
              <p className="text-sm font-medium text-ink">
                Appearance
              </p>
              <p className="text-xs text-ink-soft">
                Morning mist or quiet evening moss.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onUpdateSettings({
                  theme: settings.theme === 'light' ? 'dark' : 'light',
                })
              }
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-full border border-hairline text-xs font-medium text-ink hover:bg-sunken"
            >
              {settings.theme === 'light' ? (
                <>
                  <Moon className="w-3.5 h-3.5" />
                  <span>Evening</span>
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5" />
                  <span>Morning</span>
                </>
              )}
            </button>
          </div>

          <div className="pt-4 border-t border-hairline-soft space-y-3">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onExportBackup}
                className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-full border border-hairline text-xs font-medium text-ink hover:bg-sunken"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export JSON backup</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-full border border-hairline text-xs font-medium text-ink hover:bg-sunken"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Import backup</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                onChange={handleImportFile}
                className="hidden"
              />
            </div>

            {feedbackMsg && (
              <p className="text-xs text-sage">{feedbackMsg}</p>
            )}

            <div className="pt-2">
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="min-h-[44px] px-3.5 py-1.5 rounded-full text-xs text-ink-soft hover:text-ink"
                >
                  Clear local data
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs text-ink-soft">
                    Erase local check-ins?
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onResetAllData();
                      setConfirmReset(false);
                      setFeedbackMsg('Local data cleared.');
                    }}
                    className="min-h-[44px] px-4 py-1.5 rounded-full bg-ink text-sage-ink text-xs font-medium"
                  >
                    Yes, clear
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="min-h-[44px] px-4 py-1.5 rounded-full text-xs text-ink-soft"
                  >
                    Keep
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
