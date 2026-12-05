export type MoodOption = 'heavy' | 'low' | 'steady' | 'bright' | 'restless';

export type EnergyOption = 'drained' | 'quiet' | 'balanced' | 'wired';

export type AnchorWindow = 'morning' | 'midday' | 'evening' | 'anytime';

export type StepCategory = 'care' | 'movement' | 'bicycle';

export type EnergyFloor = 'any' | 'quiet' | 'steady';

export type TabView = 'today' | 'bicycle' | 'history' | 'routines';

export interface DailyEntry {
  /** Formatted strictly as DD-MM-YYYY */
  date: string;
  notInMood: boolean;
  mood?: MoodOption;
  energy?: EnergyOption;
  note?: string;
  completedStepIds: string[];
  updatedAt: string;
}

export interface RoutineAnchor {
  id: string;
  title: string;
  cue: string;
  window: AnchorWindow;
}

export interface GentleStep {
  id: string;
  anchorId: string;
  title: string;
  subtext: string;
  category: StepCategory;
  energyFloor: EnergyFloor;
}

export interface CustomWording {
  appName: string;
  morningGreeting: string;
  morningSubtitle: string;
  afternoonGreeting: string;
  afternoonSubtitle: string;
  eveningGreeting: string;
  eveningSubtitle: string;
  notInMoodButton: string;
  thumbsUpTitle: string;
  thumbsUpBody: string;
  reopenCheckInButton: string;
  invitationsTitle: string;
  invitationsSubtitle: string;
  bicycleTitle: string;
  bicycleSubtitle: string;
  historyTitle: string;
  historySubtitle: string;
  notificationBody: string;
}

export interface AppSettings {
  firstName: string;
  theme: 'light' | 'dark';
  softNotificationsEnabled: boolean;
  installBannerDismissed: boolean;
  wording: CustomWording;
  moodLabels: Record<MoodOption, string>;
  energyLabels: Record<EnergyOption, string>;
}

export interface CompanionState {
  entries: Record<string, DailyEntry>;
  anchors: RoutineAnchor[];
  steps: GentleStep[];
  settings: AppSettings;
}

export interface SoftNotification {
  id: string;
  title: string;
  body: string;
  anchorLabel?: string;
}
