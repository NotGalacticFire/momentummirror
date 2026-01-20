import { z } from "zod";

export const snakeCaseRegex = /^[a-z]+(?:_[a-z]+)*$/;

export function sanitizeString(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

export function cleanStringSchema(min: number, max: number) {
  return z.preprocess(
    (value) => (typeof value === "string" ? sanitizeString(value) : value),
    z.string().min(min).max(max)
  );
}

export function normalizeTags(input?: string | string[]): string | null {
  if (!input) {
    return null;
  }

  const values = Array.isArray(input) ? input : input.split(",");
  const cleaned = values.map((value) => sanitizeString(value)).filter(Boolean);
  const unique = Array.from(new Set(cleaned));

  if (unique.length === 0) {
    return null;
  }

  return unique.join(",");
}
