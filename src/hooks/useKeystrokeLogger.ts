import { useCallback } from "react";
import type { KeystrokeEvent } from "../types";

const STORAGE_KEY = "baby-keyboard-crasher-keystrokes";

const safeParse = (raw: string | null): KeystrokeEvent[] => {
  if (!raw) {
    return [];
  }
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(
      (item): item is KeystrokeEvent =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as KeystrokeEvent).id === "string" &&
        typeof (item as KeystrokeEvent).key === "string" &&
        typeof (item as KeystrokeEvent).timestamp === "number",
    );
  } catch {
    return [];
  }
};

const readEvents = (): KeystrokeEvent[] => {
  if (typeof window === "undefined") {
    return [];
  }
  return safeParse(window.localStorage.getItem(STORAGE_KEY));
};

export const useKeystrokeLogger = () => {
  const logKeyStroke = useCallback((key: string, timestamp: number) => {
    const current = readEvents();
    const next: KeystrokeEvent = {
      id: `${timestamp}-${Math.random().toString(36).slice(2, 10)}`,
      key,
      timestamp,
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...current, next]));
  }, []);

  const getAllEvents = useCallback(() => {
    return readEvents();
  }, []);

  const resetEvents = useCallback(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([]));
  }, []);

  return {
    logKeyStroke,
    getAllEvents,
    resetEvents,
    storageKey: STORAGE_KEY,
  };
};
