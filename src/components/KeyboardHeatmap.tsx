const KEYBOARD_ROWS = [
  ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"],
  ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
  ["A", "S", "D", "F", "G", "H", "J", "K", "L", "Enter"],
  ["Z", "X", "C", "V", "B", "N", "M", "Space"],
];

interface KeyboardHeatmapProps {
  counts: Record<string, number>;
}

const normalizeKey = (key: string) => {
  if (key === " ") return "Space";
  return key.length === 1 ? key.toUpperCase() : key;
};

const getColorClass = (value: number, max: number) => {
  if (value === 0 || max === 0) return "bg-slate-100 text-slate-500";
  const ratio = value / max;
  if (ratio >= 0.8) return "bg-red-600 text-white";
  if (ratio >= 0.6) return "bg-orange-500 text-white";
  if (ratio >= 0.4) return "bg-amber-400 text-slate-900";
  if (ratio >= 0.2) return "bg-yellow-300 text-slate-900";
  return "bg-lime-200 text-slate-800";
};

export const KeyboardHeatmap = ({ counts }: KeyboardHeatmapProps) => {
  const max = Math.max(0, ...Object.values(counts));
  return (
    <div className="space-y-2">
      {KEYBOARD_ROWS.map((row, rowIndex) => (
        <div
          key={rowIndex}
          className="grid grid-cols-10 gap-2"
          style={{
            gridTemplateColumns: "repeat(10, minmax(0, 1fr))",
          }}
        >
          {row.map((key) => {
            const count = counts[normalizeKey(key)] ?? 0;
            const specialSize = key === "Space" ? "col-span-3" : key === "Enter" ? "col-span-2" : "";
            return (
              <div
                key={key}
                className={`flex min-h-14 items-center justify-center rounded-lg border border-slate-200 px-2 py-1 text-center text-sm font-bold shadow-sm ${specialSize} ${getColorClass(
                  count,
                  max,
                )}`}
              >
                <div>
                  <div>{key}</div>
                  <div className="text-xs opacity-80">{count}</div>
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
};
