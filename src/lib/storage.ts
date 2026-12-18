"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { Project } from "./types";
import { createSeedProject } from "./seed";

const KEY = "house-build-manager:project:v1";

let state: Project | null = null;
let loaded = false;
const listeners = new Set<() => void>();

function load(): Project {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Project;
      if (parsed && Array.isArray(parsed.phases)) return parsed;
    }
  } catch {
    // ignore and fall through to the seed
  }
  return createSeedProject();
}

function persist(p: Project) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    // storage unavailable; keep working in memory
  }
}

function getSnapshot(): Project | null {
  if (!loaded) {
    state = load();
    loaded = true;
  }
  return state;
}

function getServerSnapshot(): Project | null {
  return null;
}

function emit() {
  listeners.forEach((l) => l());
}

function setState(next: Project) {
  state = next;
  loaded = true;
  persist(next);
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      loaded = false;
      emit();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useProject() {
  const project = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const update = useCallback((fn: (p: Project) => Project) => {
    const current = getSnapshot();
    if (current) setState(fn(current));
  }, []);

  const reset = useCallback(() => setState(createSeedProject()), []);
  const replace = useCallback((p: Project) => setState(p), []);

  return { project, update, reset, replace };
}

export function newId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
