import { levels, places, programs } from "./content";
type Level = (typeof levels)[number];
export type Passport = {
  name: string;
  date: string;
  id: string;
  level: Level;
  stamps: string[];
};
export const storageKey = "evergreen-passport-v1";
const keys = new Set<string>([
  ...places.map((p) => p[0]),
  ...programs.map((p) => p.id),
  "treasure",
]);
export function parsePassport(raw: string): Passport {
  const p = JSON.parse(raw);
  if (
    !p ||
    typeof p.name !== "string" ||
    !p.name.trim() ||
    p.name.length > 40 ||
    typeof p.id !== "string" ||
    !/^EV-[A-Z0-9]{8}$/.test(p.id) ||
    typeof p.date !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(p.date) ||
    Number.isNaN(Date.parse(p.date)) ||
    !levels.includes(p.level) ||
    !Array.isArray(p.stamps) ||
    !p.stamps.includes("immigration") ||
    !p.stamps.every(
      (id: unknown) =>
        typeof id === "string" &&
        (keys.has(id) || /^daily-\d{4}-\d{2}-\d{2}$/.test(id)),
    )
  ) {
    throw new Error("Invalid passport");
  }
  return {
    name: p.name.trim(),
    date: p.date,
    id: p.id,
    level: p.level,
    stamps: [...new Set<string>(p.stamps)],
  };
}
export function readPassport() {
  try {
    return parsePassport(localStorage.getItem(storageKey) ?? "");
  } catch {
    return null;
  }
}
export const award = (p: Passport, id: string) =>
  p.stamps.includes(id) ? p : { ...p, stamps: [...p.stamps, id] };
export const dateKey = (date = new Date()) =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
