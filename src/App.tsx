import { useEffect, useState } from 'react';
import { Bike, Calendar, Compass, Moon, SlidersHorizontal, Sun } from 'lucide-react';
import { BicycleView } from './components/BicycleView';
import { HistoryView } from './components/HistoryView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { RoutinesView } from './components/RoutinesView';
import { SoftNotificationBanner } from './components/SoftNotificationBanner';
import { TodayView } from './components/TodayView';
import { useCompanionStore } from './hooks/useCompanionStore';
import { SoftNotification, TabView } from './types/companion';
import { getTimeOfDayGreeting, getTodayKey } from './utils/dates';

const NAV_ITEMS: Array<{
  id: TabView;
  label: string;
  icon: typeof Compass;
}> = [
  { id: 'today', label: 'Today', icon: Compass },
  { id: 'bicycle', label: 'Bicycle', icon: Bike },
  { id: 'history', label: 'History', icon: Calendar },
  { id: 'routines', label: 'Routines', icon: SlidersHorizontal },
];

export default function App() {
  const {
    state,
    setNotInMood,
    setMood,
    setEnergy,
    setNote,
    toggleStep,
    addRoutineAnchor,
    updateRoutineAnchor,
    deleteRoutineAnchor,
    addGentleStep,
    deleteGentleStep,
    updateSettings,
    updateWording,
    updateMoodLabel,
    updateEnergyLabel,
    resetWordingToDefault,
    exportBackup,
    importBackup,
    resetAllData,
  } = useCompanionStore();

  const [activeTab, setActiveTab] = useState<TabView>('today');
  const [softBanner, setSoftBanner] = useState<SoftNotification | null>(null);

  const todayKey = getTodayKey();
  const todayEntry = state.entries[todayKey];
  const w = state.settings.wording;

  const triggerSoftNotification = (forcePreview = false) => {
    const greeting = getTimeOfDayGreeting(state.settings.firstName, w);
    const matchingAnchor =
      state.anchors.find((a) => a.window === greeting.window) ?? state.anchors[0];

    const notification: SoftNotification = {
      id: `notif-${Date.now()}`,
      title: greeting.title,
      body: w.notificationBody,
      anchorLabel: matchingAnchor?.title,
    };

    setSoftBanner(notification);

    if (
      forcePreview &&
      typeof Notification !== 'undefined' &&
      Notification.permission === 'granted'
    ) {
      try {
        new Notification(w.appName || 'Stillwater', {
          body: `${greeting.title} ${w.notificationBody}`,
          silent: true,
        });
      } catch {
        // Ignore in sandboxed iframe environments
      }
    }
  };

  useEffect(() => {
    if (!state.settings.softNotificationsEnabled) return;
    if (todayEntry?.notInMood || todayEntry?.mood || todayEntry?.energy) return;

    const timer = window.setTimeout(() => {
      triggerSoftNotification(false);
    }, 10500);

    return () => window.clearTimeout(timer);
    // Intentionally run once when enabled state or day changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.settings.softNotificationsEnabled, todayKey]);

  const handleBannerNotInMood = () => {
    setNotInMood(todayKey, true);
    setSoftBanner(null);
    setActiveTab('today');
  };

  return (
    <div className="min-h-dvh flex flex-col bg-[#F4F6F4] dark:bg-[#151917] text-[#2A322E] dark:text-[#E3EAE5] transition-colors duration-200">
      <SoftNotificationBanner
        notification={softBanner}
        appName={w.appName}
        notInMoodLabel={w.notInMoodButton}
        onDismiss={() => setSoftBanner(null)}
        onNotInMood={handleBannerNotInMood}
      />

      {/* Top Navigation Bar — 3-Zone Contract */}
      <header className="sticky top-0 z-30 h-12 md:h-16 bg-[#F4F6F4]/90 dark:bg-[#151917]/90 backdrop-blur-md border-b border-[#DCE2DC] dark:border-[#262E2A]">
        <div className="max-w-5xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('today')}
            className="font-display text-lg font-medium tracking-tight text-[#2A322E] dark:text-[#E3EAE5] whitespace-nowrap shrink-0 text-left"
          >
            {w.appName || 'Stillwater'}
          </button>

          {/* Zone 2: 4 Clean Single-Line Nav Links (Desktop) */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`min-h-[44px] px-1 inline-flex items-center border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-[#46685A] dark:border-[#8FB3A2] text-[#2A322E] dark:text-[#E3EAE5]'
                      : 'border-transparent text-[#56625C] dark:text-[#9AA8A0] hover:text-[#2A322E] dark:hover:text-[#E3EAE5]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden sm:block">
              <OfflineIndicator />
            </div>
            <button
              type="button"
              onClick={() =>
                updateSettings({
                  theme: state.settings.theme === 'light' ? 'dark' : 'light',
                })
              }
              aria-label={
                state.settings.theme === 'light'
                  ? 'Switch to evening theme'
                  : 'Switch to morning theme'
              }
              className="inline-flex items-center gap-2 min-h-[40px] md:min-h-[44px] px-3.5 py-1.5 rounded-xl border border-[#DCE2DC] dark:border-[#2D3531] bg-[#FFFFFF]/80 dark:bg-[#1E2421] text-xs font-medium text-[#2A322E] dark:text-[#E3EAE5] hover:bg-[#EAEFEA] dark:hover:bg-[#262E2A] transition-colors whitespace-nowrap shrink-0"
            >
              {state.settings.theme === 'light' ? (
                <>
                  <Moon className="w-3.5 h-3.5 text-[#576B7A]" />
                  <span>Evening</span>
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5 text-[#8FB3A2]" />
                  <span>Morning</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 pt-5 sm:pt-8 pb-24 md:pb-12">
        <div className="sm:hidden mb-3">
          <OfflineIndicator />
        </div>

        {activeTab === 'today' && (
          <TodayView
            todayKey={todayKey}
            entry={todayEntry}
            anchors={state.anchors}
            steps={state.steps}
            settings={state.settings}
            onNotInMood={(val) => {
              setNotInMood(todayKey, val);
              if (val) setSoftBanner(null);
            }}
            onSelectMood={(mood) => setMood(todayKey, mood)}
            onSelectEnergy={(energy) => setEnergy(todayKey, energy)}
            onNoteChange={(note) => setNote(todayKey, note)}
            onToggleStep={(stepId) => toggleStep(todayKey, stepId)}
            onDismissInstallBanner={() => updateSettings({ installBannerDismissed: true })}
            onOpenBicycle={() => setActiveTab('bicycle')}
          />
        )}

        {activeTab === 'bicycle' && (
          <BicycleView
            todayKey={todayKey}
            entries={state.entries}
            anchors={state.anchors}
            steps={state.steps}
            wording={w}
            onToggleStep={(stepId) => toggleStep(todayKey, stepId)}
            onAddBikeStep={addGentleStep}
          />
        )}

        {activeTab === 'history' && (
          <HistoryView
            todayKey={todayKey}
            entries={state.entries}
            steps={state.steps}
            settings={state.settings}
          />
        )}

        {activeTab === 'routines' && (
          <RoutinesView
            anchors={state.anchors}
            steps={state.steps}
            settings={state.settings}
            onAddAnchor={addRoutineAnchor}
            onUpdateAnchor={updateRoutineAnchor}
            onDeleteAnchor={deleteRoutineAnchor}
            onAddStep={addGentleStep}
            onDeleteStep={deleteGentleStep}
            onUpdateSettings={updateSettings}
            onUpdateWording={updateWording}
            onUpdateMoodLabel={updateMoodLabel}
            onUpdateEnergyLabel={updateEnergyLabel}
            onResetWording={resetWordingToDefault}
            onPreviewNotification={() => triggerSoftNotification(true)}
            onExportBackup={exportBackup}
            onImportBackup={importBackup}
            onResetAllData={resetAllData}
          />
        )}
      </main>

      {/* Mobile Bottom Thumb-Zone Tab Bar (Hidden on md+) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FFFFFF]/92 dark:bg-[#1E2421]/92 backdrop-blur-md border-t border-[#DCE2DC] dark:border-[#2D3531] pb-safe"
      >
        <div className="grid grid-cols-4 h-14 items-center">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
                  active
                    ? 'text-[#46685A] dark:text-[#8FB3A2]'
                    : 'text-[#56625C] dark:text-[#9AA8A0]'
                }`}
              >
                <Icon className="w-5 h-5" strokeWidth={active ? 2.1 : 1.75} />
                <span className="text-[11px] font-medium tracking-tight whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
