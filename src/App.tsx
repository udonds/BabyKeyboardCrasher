import { useCallback, useEffect, useMemo, useState } from "react";
import { ChildMode } from "./components/ChildMode";
import { Dashboard } from "./components/Dashboard";
import { StartScreen } from "./components/StartScreen";
import { useAudioSynth } from "./hooks/useAudioSynth";
import { useKeystrokeLogger } from "./hooks/useKeystrokeLogger";
import type { KeystrokeEvent } from "./types";

type AppMode = "start" | "child" | "dashboard";

const isDashboardShortcut = (event: KeyboardEvent) => {
  return event.ctrlKey && event.shiftKey && event.key.toLowerCase() === "d";
};

const App = () => {
  const [mode, setMode] = useState<AppMode>("start");
  const [events, setEvents] = useState<KeystrokeEvent[]>([]);
  const { ensureReady, playByKey, isSpecialKey } = useAudioSynth();
  const { logKeyStroke, getAllEvents, resetEvents } = useKeystrokeLogger();

  useEffect(() => {
    setEvents(getAllEvents());
  }, [getAllEvents]);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if (!isDashboardShortcut(event)) return;
      event.preventDefault();
      setMode((prev) => (prev === "dashboard" ? "child" : "dashboard"));
    };

    window.addEventListener("keydown", handleShortcut, { passive: false });
    return () => {
      window.removeEventListener("keydown", handleShortcut);
    };
  }, []);

  const handleStart = useCallback(async () => {
    try {
      await document.documentElement.requestFullscreen();
    } catch {
      // Fullscreenはブラウザ設定で失敗し得るため、遷移は継続する。
    }
    await ensureReady();
    setMode("child");
  }, [ensureReady]);

  const handleKeyPressed = useCallback(
    async (key: string) => {
      const timestamp = Date.now();
      logKeyStroke(key, timestamp);
      setEvents((prev) => [...prev, { id: `${timestamp}-${prev.length}`, key, timestamp }]);
      await playByKey(key);
    },
    [logKeyStroke, playByKey],
  );

  const handleReset = useCallback(() => {
    resetEvents();
    setEvents([]);
  }, [resetEvents]);

  const content = useMemo(() => {
    if (mode === "start") {
      return <StartScreen onStart={handleStart} />;
    }
    if (mode === "dashboard") {
      return (
        <Dashboard
          events={events}
          onReset={handleReset}
          onBackToPlay={() => setMode("child")}
        />
      );
    }
    return <ChildMode onKeyPressed={handleKeyPressed} isSpecialKey={isSpecialKey} />;
  }, [events, handleKeyPressed, handleReset, handleStart, isSpecialKey, mode]);

  return <main className="min-h-screen">{content}</main>;
};

export default App;
