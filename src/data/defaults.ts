import {
  AnchorWindow,
  CompanionState,
  CustomWording,
  EnergyOption,
  GentleStep,
  MoodOption,
  RoutineAnchor,
} from '../types/companion';

export const DEFAULT_WORDING: CustomWording = {
  appName: 'Stillwater',
  morningGreeting: "Morning{name}. How's things?",
  morningSubtitle:
    'No rush here. Just checking in like a friend—answer however feels honest, or tap below to leave it at a thumbs-up.',
  afternoonGreeting: 'Afternoon{name}. How are things sitting?',
  afternoonSubtitle:
    'Halfway through the day is plenty of time to go gently. Take what helps, leave the rest.',
  eveningGreeting: "Evening{name}. How's your head feeling?",
  eveningSubtitle:
    'Winding down counts too. Whatever kind of day it has been, you do not owe the app anything.',
  notInMoodButton: "I'm not in the mood",
  thumbsUpTitle: 'Got it.',
  thumbsUpBody: 'No tasks, no nudges. Take the day at whatever pace you need.',
  reopenCheckInButton: 'I feel like checking in now',
  invitationsTitle: 'Gentle invitations',
  invitationsSubtitle:
    'Anchored to everyday moments—quiet checkmarks only, no numbers.',
  bicycleTitle: 'Easing back onto two wheels',
  bicycleSubtitle:
    'Every rung counts the same. Touching the tires, rolling it to the gate, or riding one quiet block—just a quiet checkmark, never distances or timers.',
  historyTitle: 'Quiet history',
  historySubtitle:
    'A gentle look back across the last four weeks. Thumbs-up days and movement days sit beside each other without scores.',
  notificationBody:
    'No rush—just checking how things feel today. A thumbs-up is always a full answer.',
};

export const DEFAULT_MOOD_LABELS: Record<MoodOption, string> = {
  heavy: 'Heavy',
  low: 'Low',
  steady: 'Steady',
  bright: 'Bright',
  restless: 'Restless',
};

export const DEFAULT_ENERGY_LABELS: Record<EnergyOption, string> = {
  drained: 'Drained',
  quiet: 'Quiet',
  balanced: 'Balanced',
  wired: 'Wired',
};

export const MOOD_OPTIONS: Array<{
  value: MoodOption;
  label: string;
  hint: string;
}> = [
  { value: 'heavy', label: 'Heavy', hint: 'Weighted down or low' },
  { value: 'low', label: 'Low', hint: 'Dim or flat today' },
  { value: 'steady', label: 'Steady', hint: 'Level and grounded' },
  { value: 'bright', label: 'Bright', hint: 'Lighter or hopeful' },
  { value: 'restless', label: 'Restless', hint: 'Buzzy, fast, or scattered' },
];

export const ENERGY_OPTIONS: Array<{
  value: EnergyOption;
  label: string;
  hint: string;
}> = [
  { value: 'drained', label: 'Drained', hint: 'Running on empty' },
  { value: 'quiet', label: 'Quiet', hint: 'A little room for small things' },
  { value: 'balanced', label: 'Balanced', hint: 'Enough for a gentle rhythm' },
  { value: 'wired', label: 'Wired', hint: 'Lots of restless charge' },
];

export const DEFAULT_ANCHORS: RoutineAnchor[] = [
  {
    id: 'anchor-coffee',
    title: 'With morning coffee',
    cue: 'While the kettle boils or your first mug cools',
    window: 'morning',
  },
  {
    id: 'anchor-midday',
    title: 'Midday pause',
    cue: 'When you naturally stand up or look away from a screen',
    window: 'midday',
  },
  {
    id: 'anchor-bike',
    title: 'Bicycle corner',
    cue: 'Passing your bike by the door or hallway',
    window: 'anytime',
  },
  {
    id: 'anchor-evening',
    title: 'Evening wind-down',
    cue: 'Before settling in for the night',
    window: 'evening',
  },
];

export const DEFAULT_STEPS: GentleStep[] = [
  {
    id: 'step-water-morning',
    anchorId: 'anchor-coffee',
    title: 'A glass of water',
    subtext: 'Just a few sips alongside your coffee or tea.',
    category: 'care',
    energyFloor: 'any',
  },
  {
    id: 'step-fresh-air',
    anchorId: 'anchor-coffee',
    title: 'Open a window or step onto the doorstep',
    subtext: 'Two quiet breaths of outside air to greet the morning.',
    category: 'movement',
    energyFloor: 'any',
  },
  {
    id: 'step-short-walk',
    anchorId: 'anchor-midday',
    title: 'Short walk around the block',
    subtext: 'Not a long one—just enough to wake up a little.',
    category: 'movement',
    energyFloor: 'quiet',
  },
  {
    id: 'step-water-midday',
    anchorId: 'anchor-midday',
    title: 'Refill your water & drop your shoulders',
    subtext: 'A tiny reset with zero expectation afterward.',
    category: 'care',
    energyFloor: 'any',
  },
  {
    id: 'step-bike-touch',
    anchorId: 'anchor-bike',
    title: 'Check the bike or squeeze the tires',
    subtext: 'Keeping the bicycle familiar and friendly—no ride required.',
    category: 'bicycle',
    energyFloor: 'any',
  },
  {
    id: 'step-bike-roll',
    anchorId: 'anchor-bike',
    title: 'Wheel the bike outside for a minute',
    subtext: 'Just past the doorway so getting out feels smaller next time.',
    category: 'bicycle',
    energyFloor: 'quiet',
  },
  {
    id: 'step-bike-spin',
    anchorId: 'anchor-bike',
    title: 'A quiet pedal around the block',
    subtext: 'Five minutes or one street over, stopping whenever you feel like it.',
    category: 'bicycle',
    energyFloor: 'quiet',
  },
  {
    id: 'step-bike-ride',
    anchorId: 'anchor-bike',
    title: 'An easy neighborhood ride',
    subtext: 'Wind on your face, no numbers, no pace to keep.',
    category: 'bicycle',
    energyFloor: 'steady',
  },
  {
    id: 'step-evening-water',
    anchorId: 'anchor-evening',
    title: 'Set a glass of water out for tomorrow',
    subtext: 'One quiet kindness for morning-you.',
    category: 'care',
    energyFloor: 'any',
  },
];

export const DEFAULT_STATE: CompanionState = {
  entries: {},
  anchors: DEFAULT_ANCHORS,
  steps: DEFAULT_STEPS,
  settings: {
    firstName: '',
    theme: 'light',
    softNotificationsEnabled: false,
    installBannerDismissed: false,
    wording: DEFAULT_WORDING,
    moodLabels: DEFAULT_MOOD_LABELS,
    energyLabels: DEFAULT_ENERGY_LABELS,
  },
};

export function selectGentleInvitations(
  steps: GentleStep[],
  anchors: RoutineAnchor[],
  energy: EnergyOption | undefined,
  mood: MoodOption | undefined,
  currentWindow: AnchorWindow,
  showAll: boolean
): GentleStep[] {
  const anchorMap = new Map(anchors.map((a) => [a.id, a]));

  const energyAllows = (step: GentleStep): boolean => {
    if (showAll) return true;
    if (!energy || energy === 'drained' || mood === 'heavy') {
      return step.energyFloor === 'any';
    }
    if (energy === 'quiet' || mood === 'low') {
      return step.energyFloor === 'any' || step.energyFloor === 'quiet';
    }
    return true;
  };

  const eligible = steps.filter(energyAllows);
  if (showAll) return eligible;

  // Prioritize current routine window + 1 gentle bicycle or movement step, max 3-4 items so AuDHD overwhelm stays zero
  const windowMatched = eligible.filter((s) => {
    const anchor = anchorMap.get(s.anchorId);
    return anchor?.window === currentWindow;
  });

  const bikeStep = eligible.find((s) => s.category === 'bicycle');
  const movementFallback = eligible.find((s) => s.category === 'movement');

  const picked: GentleStep[] = [];
  for (const item of windowMatched) {
    if (picked.length < 2 && !picked.some((p) => p.id === item.id)) {
      picked.push(item);
    }
  }
  if (movementFallback && !picked.some((p) => p.id === movementFallback.id) && picked.length < 3) {
    picked.push(movementFallback);
  }
  if (bikeStep && !picked.some((p) => p.id === bikeStep.id) && picked.length < 4) {
    picked.push(bikeStep);
  }
  if (picked.length === 0) {
    return eligible.slice(0, 3);
  }
  return picked;
}
