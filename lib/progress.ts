"use client";

import { create } from "zustand";

const VERSION = 1;
const STORAGE_KEY = "cyberpath:progress:v1";

interface LessonProgress {
  completed: boolean;
  completedAt?: string;
  attempts: number;
}

export interface ProgressState {
  version: number;
  lastActive: string;
  lessons: Record<string, LessonProgress>;
  resourcesViewed: string[];
  labsCompleted: string[];
  selectedPaths: string[];
  /** opt-in tutor */
  tutorEnabled: boolean;
  apiKey?: string;
}

interface ProgressStore extends ProgressState {
  hydrated: boolean;
  hydrate: () => void;
  completeLesson: (lessonId: string) => void;
  incrementAttempt: (lessonId: string) => void;
  markResourceViewed: (id: string) => void;
  toggleLab: (id: string) => void;
  selectPath: (id: string, selected: boolean) => void;
  setApiKey: (key: string | undefined) => void;
  setTutorEnabled: (v: boolean) => void;
  exportJSON: () => string;
  importJSON: (json: string) => boolean;
  reset: () => void;
}

const initial: ProgressState = {
  version: VERSION,
  lastActive: new Date().toISOString(),
  lessons: {},
  resourcesViewed: [],
  labsCompleted: [],
  selectedPaths: ["path-a-soc"],
  tutorEnabled: false,
};

function loadFromStorage(): ProgressState {
  if (typeof window === "undefined") return initial;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return initial;
    const parsed = JSON.parse(raw) as ProgressState;
    if (parsed.version !== VERSION) return initial;
    return { ...initial, ...parsed };
  } catch {
    return initial;
  }
}

function persist(state: ProgressState) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* quota or privacy mode */
  }
}

export const useProgress = create<ProgressStore>((set, get) => ({
  ...initial,
  hydrated: false,
  hydrate: () => {
    const loaded = loadFromStorage();
    set({ ...loaded, hydrated: true });
  },
  completeLesson: (lessonId) => {
    const state = get();
    const prev = state.lessons[lessonId] ?? { completed: false, attempts: 0 };
    const next: ProgressState = {
      ...state,
      lastActive: new Date().toISOString(),
      lessons: {
        ...state.lessons,
        [lessonId]: {
          completed: true,
          completedAt: new Date().toISOString(),
          attempts: prev.attempts,
        },
      },
    };
    persist(next);
    set(next);
  },
  incrementAttempt: (lessonId) => {
    const state = get();
    const prev = state.lessons[lessonId] ?? { completed: false, attempts: 0 };
    const next: ProgressState = {
      ...state,
      lessons: {
        ...state.lessons,
        [lessonId]: { ...prev, attempts: prev.attempts + 1 },
      },
    };
    persist(next);
    set(next);
  },
  markResourceViewed: (id) => {
    const state = get();
    if (state.resourcesViewed.includes(id)) return;
    const next: ProgressState = {
      ...state,
      resourcesViewed: [...state.resourcesViewed, id],
    };
    persist(next);
    set(next);
  },
  toggleLab: (id) => {
    const state = get();
    const has = state.labsCompleted.includes(id);
    const next: ProgressState = {
      ...state,
      labsCompleted: has
        ? state.labsCompleted.filter((x) => x !== id)
        : [...state.labsCompleted, id],
    };
    persist(next);
    set(next);
  },
  selectPath: (id, selected) => {
    const state = get();
    const has = state.selectedPaths.includes(id);
    let nextSelected = state.selectedPaths;
    if (selected && !has) nextSelected = [...state.selectedPaths, id];
    if (!selected && has) nextSelected = state.selectedPaths.filter((p) => p !== id);
    const next: ProgressState = { ...state, selectedPaths: nextSelected };
    persist(next);
    set(next);
  },
  setApiKey: (apiKey) => {
    const state = get();
    const next: ProgressState = { ...state, apiKey };
    persist(next);
    set(next);
  },
  setTutorEnabled: (v) => {
    const state = get();
    const next: ProgressState = { ...state, tutorEnabled: v };
    persist(next);
    set(next);
  },
  exportJSON: () => {
    const { hydrated, ...rest } = get();
    return JSON.stringify(rest, null, 2);
  },
  importJSON: (json: string) => {
    try {
      const parsed = JSON.parse(json) as ProgressState;
      if (parsed.version !== VERSION) return false;
      const merged: ProgressState = { ...initial, ...parsed };
      persist(merged);
      set(merged);
      return true;
    } catch {
      return false;
    }
  },
  reset: () => {
    persist(initial);
    set({ ...initial, hydrated: true });
  },
}));

export function lessonCompletion(lessonIds: string[], lessons: Record<string, LessonProgress>): number {
  if (lessonIds.length === 0) return 0;
  const completed = lessonIds.filter((id) => lessons[id]?.completed).length;
  return Math.round((completed / lessonIds.length) * 100);
}
