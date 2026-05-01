import type { KeystrokeEvent } from "../types";

const escapeCsv = (value: string) => {
  return `"${value.replace(/"/g, '""')}"`;
};

export const exportKeystrokesCsv = (events: KeystrokeEvent[]) => {
  const header = "id,key,timestamp,isoDate";
  const rows = events.map((event) =>
    [
      escapeCsv(event.id),
      escapeCsv(event.key),
      event.timestamp.toString(),
      escapeCsv(new Date(event.timestamp).toISOString()),
    ].join(","),
  );
  const csv = [header, ...rows].join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `baby-keyboard-crasher-${Date.now()}.csv`;
  anchor.click();
  URL.revokeObjectURL(url);
};
