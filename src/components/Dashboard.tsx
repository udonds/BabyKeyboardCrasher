import { useMemo } from "react";
import type { KeystrokeEvent } from "../types";
import { exportKeystrokesCsv } from "../utils/exportCsv";
import { KeyboardHeatmap } from "./KeyboardHeatmap";

interface DashboardProps {
  events: KeystrokeEvent[];
  onReset: () => void;
  onBackToPlay: () => void;
}

const normalizeKey = (key: string) => {
  if (key === " ") return "Space";
  return key.length === 1 ? key.toUpperCase() : key;
};

export const Dashboard = ({ events, onReset, onBackToPlay }: DashboardProps) => {
  const counts = useMemo(() => {
    return events.reduce<Record<string, number>>((acc, event) => {
      const key = normalizeKey(event.key);
      acc[key] = (acc[key] ?? 0) + 1;
      return acc;
    }, {});
  }, [events]);

  const topEntries = useMemo(() => {
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);
  }, [counts]);

  return (
    <div className="min-h-screen bg-slate-100 p-6 text-slate-900 md:p-10">
      <div className="mx-auto max-w-5xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-3xl font-black">Papa Dashboard</h2>
          <button
            type="button"
            onClick={onBackToPlay}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-bold text-white transition hover:bg-slate-700"
          >
            Child Modeに戻る
          </button>
        </header>

        <section className="grid gap-4 md:grid-cols-3">
          <div className="rounded-xl bg-white p-4 shadow">
            <p className="text-sm text-slate-500">総打鍵数</p>
            <p className="text-3xl font-black">{events.length}</p>
          </div>
          <div className="rounded-xl bg-white p-4 shadow md:col-span-2">
            <p className="mb-2 text-sm text-slate-500">よく押されたキー TOP 8</p>
            <div className="flex flex-wrap gap-2">
              {topEntries.length === 0 ? (
                <span className="text-sm text-slate-400">まだデータがありません</span>
              ) : (
                topEntries.map(([key, count]) => (
                  <span
                    key={key}
                    className="rounded-full bg-orange-100 px-3 py-1 text-sm font-bold text-orange-700"
                  >
                    {key}: {count}
                  </span>
                ))
              )}
            </div>
          </div>
        </section>

        <section className="rounded-xl bg-white p-4 shadow md:p-6">
          <h3 className="mb-4 text-xl font-bold">Keyboard Heatmap</h3>
          <KeyboardHeatmap counts={counts} />
        </section>

        <section className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => exportKeystrokesCsv(events)}
            className="rounded-lg bg-emerald-600 px-4 py-2 font-bold text-white transition hover:bg-emerald-500"
          >
            CSVエクスポート
          </button>
          <button
            type="button"
            onClick={onReset}
            className="rounded-lg bg-rose-600 px-4 py-2 font-bold text-white transition hover:bg-rose-500"
          >
            データ全件リセット
          </button>
        </section>
      </div>
    </div>
  );
};
