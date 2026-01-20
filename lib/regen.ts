import { getDateKey } from "./format";

const MAX_REGEN = 3;

export function getRegenRemaining(date: Date = new Date()) {
  if (typeof window === "undefined") {
    return MAX_REGEN;
  }
  const key = buildKey(date);
  const used = Number(window.localStorage.getItem(key) ?? 0);
  return Math.max(0, MAX_REGEN - used);
}

export function consumeRegen(date: Date = new Date()) {
  if (typeof window === "undefined") {
    return MAX_REGEN;
  }
  const key = buildKey(date);
  const used = Number(window.localStorage.getItem(key) ?? 0) + 1;
  window.localStorage.setItem(key, String(used));
  return Math.max(0, MAX_REGEN - used);
}

function buildKey(date: Date) {
  return `momentum-mirror:regen:${getDateKey(date)}`;
}
