import { useCallback, useEffect, useState } from 'react';
import {
  DEFAULT_ENERGY_LABELS,
  DEFAULT_MOOD_LABELS,
  DEFAULT_STATE,
  DEFAULT_WORDING,
} from '../data/defaults';
import {
  AnchorWindow,
  AppSettings,
  CompanionState,
  CustomWording,
  DailyEntry,
  EnergyFloor,
  EnergyOption,
  MoodOption,
  RoutineAnchor,
  StepCategory,
} from '../types/companion';
import { getTodayKey } from '../utils/dates';

const STORAGE_KEY = 'stillwater_v1_state';

function mergeSettings(raw?: Partial<AppSettings>): AppSettings {
  return {
    ...DEFAULT_STATE.settings,
    ...(raw ?? {}),
    wording: {
      ...DEFAULT_WORDING,
      ...(raw?.wording ?? {}),
    },
    moodLabels: {
      ...DEFAULT_MOOD_LABELS,
      ...(raw?.moodLabels ?? {}),
    },
    energyLabels: {
      ...DEFAULT_ENERGY_LABELS,
      ...(raw?.energyLabels ?? {}),
    },
  };
}

function loadInitialState(): CompanionState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<CompanionState>;
    return {
      entries: parsed.entries ?? {},
      anchors: Array.isArray(parsed.anchors) && parsed.anchors.length > 0 ? parsed.anchors : DEFAULT_STATE.anchors,
      steps: Array.isArray(parsed.steps) && parsed.steps.length > 0 ? parsed.steps : DEFAULT_STATE.steps,
      settings: mergeSettings(parsed.settings),
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function useCompanionStore() {
  const [state, setState] = useState<CompanionState>(loadInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [state]);

  useEffect(() => {
    const isDark = state.settings.theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', isDark ? '#151917' : '#F4F6F4');
    }
  }, [state.settings.theme]);

  const getOrInitEntry = (entries: Record<string, DailyEntry>, dateKey: string): DailyEntry => {
    return (
      entries[dateKey] ?? {
        date: dateKey,
        notInMood: false,
        completedStepIds: [],
        updatedAt: new Date().toISOString(),
      }
    );
  };

  const setNotInMood = useCallback((dateKey: string, value: boolean) => {
    setState((prev) => {
      const existing = getOrInitEntry(prev.entries, dateKey);
      return {
        ...prev,
        entries: {
          ...prev.entries,
          [dateKey]: {
            ...existing,
            notInMood: value,
            updatedAt: new Date().toISOString(),
          },
        },
      };
    });
  }, []);

  const setMood = useCallback((dateKey: string, mood: MoodOption) => {
    setState((prev) => {
      const existing = getOrInitEntry(prev.entries, dateKey);
      return {
        ...prev,
        entries: {
          ...prev.entries,
          [dateKey]: {
            ...existing,
            notInMood: false,
            mood: existing.mood === mood ? undefined : mood,
            updatedAt: new Date().toISOString(),
          },
        },
      };
    });
  }, []);

  const setEnergy = useCallback((dateKey: string, energy: EnergyOption) => {
    setState((prev) => {
      const existing = getOrInitEntry(prev.entries, dateKey);
      return {
        ...prev,
        entries: {
          ...prev.entries,
          [dateKey]: {
            ...existing,
            notInMood: false,
            energy: existing.energy === energy ? undefined : energy,
            updatedAt: new Date().toISOString(),
          },
        },
      };
    });
  }, []);

  const setNote = useCallback((dateKey: string, note: string) => {
    setState((prev) => {
      const existing = getOrInitEntry(prev.entries, dateKey);
      return {
        ...prev,
        entries: {
          ...prev.entries,
          [dateKey]: {
            ...existing,
            note,
            updatedAt: new Date().toISOString(),
          },
        },
      };
    });
  }, []);

  const toggleStep = useCallback((dateKey: string, stepId: string) => {
    setState((prev) => {
      const existing = getOrInitEntry(prev.entries, dateKey);
      const exists = existing.completedStepIds.includes(stepId);
      const nextIds = exists
        ? existing.completedStepIds.filter((id) => id !== stepId)
        : [...existing.completedStepIds, stepId];
      return {
        ...prev,
        entries: {
          ...prev.entries,
          [dateKey]: {
            ...existing,
            notInMood: false,
            completedStepIds: nextIds,
            updatedAt: new Date().toISOString(),
          },
        },
      };
    });
  }, []);

  const addRoutineAnchor = useCallback((title: string, cue: string, window: AnchorWindow) => {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;
    const newAnchor: RoutineAnchor = {
      id: `anchor-${Date.now()}`,
      title: trimmedTitle,
      cue: cue.trim() || 'Whenever this moment feels natural',
      window,
    };
    setState((prev) => ({
      ...prev,
      anchors: [...prev.anchors, newAnchor],
    }));
  }, []);

  const updateRoutineAnchor = useCallback((id: string, title: string, cue: string, window: AnchorWindow) => {
    setState((prev) => ({
      ...prev,
      anchors: prev.anchors.map((a) =>
        a.id === id
          ? {
              ...a,
              title: title.trim() || a.title,
              cue: cue.trim() || a.cue,
              window,
            }
          : a
      ),
    }));
  }, []);

  const deleteRoutineAnchor = useCallback((id: string) => {
    setState((prev) => {
      if (prev.anchors.length <= 1) return prev;
      const fallbackId = prev.anchors.find((a) => a.id !== id)?.id ?? prev.anchors[0].id;
      return {
        ...prev,
        anchors: prev.anchors.filter((a) => a.id !== id),
        steps: prev.steps.map((s) => (s.anchorId === id ? { ...s, anchorId: fallbackId } : s)),
      };
    });
  }, []);

  const addGentleStep = useCallback(
    (input: {
      anchorId: string;
      title: string;
      subtext: string;
      category: StepCategory;
      energyFloor: EnergyFloor;
    }) => {
      const trimmed = input.title.trim();
      if (!trimmed) return;
      setState((prev) => ({
        ...prev,
        steps: [
          ...prev.steps,
          {
            id: `step-${Date.now()}`,
            anchorId: input.anchorId,
            title: trimmed,
            subtext: input.subtext.trim() || 'A small, optional invitation—zero pressure.',
            category: input.category,
            energyFloor: input.energyFloor,
          },
        ],
      }));
    },
    []
  );

  const deleteGentleStep = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      steps: prev.steps.filter((s) => s.id !== id),
    }));
  }, []);

  const updateSettings = useCallback((partial: Partial<AppSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...partial,
      },
    }));
  }, []);

  const updateWording = useCallback((partial: Partial<CustomWording>) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        wording: {
          ...prev.settings.wording,
          ...partial,
        },
      },
    }));
  }, []);

  const updateMoodLabel = useCallback((mood: MoodOption, label: string) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        moodLabels: {
          ...prev.settings.moodLabels,
          [mood]: label,
        },
      },
    }));
  }, []);

  const updateEnergyLabel = useCallback((energy: EnergyOption, label: string) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        energyLabels: {
          ...prev.settings.energyLabels,
          [energy]: label,
        },
      },
    }));
  }, []);

  const resetWordingToDefault = useCallback(() => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        wording: DEFAULT_WORDING,
        moodLabels: DEFAULT_MOOD_LABELS,
        energyLabels: DEFAULT_ENERGY_LABELS,
      },
    }));
  }, []);

  const exportBackup = useCallback(() => {
    const payload = JSON.stringify(state, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `stillwater-backup-${getTodayKey()}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  }, [state]);

  const importBackup = useCallback((rawText: string): { ok: boolean; message: string } => {
    try {
      const parsed = JSON.parse(rawText) as Partial<CompanionState>;
      if (!parsed || typeof parsed !== 'object' || typeof parsed.entries !== 'object') {
        return { ok: false, message: 'That file does not look like a Stillwater backup.' };
      }
      setState({
        entries: parsed.entries ?? {},
        anchors:
          Array.isArray(parsed.anchors) && parsed.anchors.length > 0
            ? parsed.anchors
            : DEFAULT_STATE.anchors,
        steps:
          Array.isArray(parsed.steps) && parsed.steps.length > 0
            ? parsed.steps
            : DEFAULT_STATE.steps,
        settings: mergeSettings(parsed.settings),
      });
      return { ok: true, message: 'Your quiet backup has been restored.' };
    } catch {
      return { ok: false, message: 'Could not read that JSON file.' };
    }
  }, []);

  const resetAllData = useCallback(() => {
    setState(DEFAULT_STATE);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  return {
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
  };
}
