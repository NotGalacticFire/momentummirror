export function formatTimeLabel(date: Date) {
  return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

export function formatShortDate(date: Date) {
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function formatDayLabel(dateKey: string) {
  const date = new Date(`${dateKey}T00:00:00`);
  return date.toLocaleDateString("en-US", { weekday: "short" });
}

export function formatDateTime(dateIso: string) {
  const date = new Date(dateIso);
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  });
}

export function sanitizeText(value: string) {
  return value.toLowerCase().replace(/\s+/g, " ").trim();
}

export function getDateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}
