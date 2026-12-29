import { useCallback, useEffect, useState } from "react";
import { data } from "../content.ts";
import { apiMode } from "./content-api.ts";
import { environments, soundChoices, type AtticEnvironment, type EnvironmentMode, type SoundChoice } from "./environment.ts";

type Preferences = {
  skin: string;
  motion: boolean;
  lights: boolean;
  volume: number;
  muted: boolean;
  saved: string[];
  recent: string[];
  environment: AtticEnvironment;
  environmentMode: EnvironmentMode;
  intensity: number;
  sound: SoundChoice;
};
const key = "rainy-attic-picture.preferences.v1" + (apiMode ? ".api" : "");
const isPostId = (id: unknown): id is string =>
  typeof id === "string" &&
  (apiMode
    ? /^(?:[a-z0-9]+(?:-[a-z0-9]+)*|~[1-9][0-9]*)$/.test(id)
    : data.posts.some((p) => p.id === id));
const defaults: Preferences = {
  skin: data.settings.theme,
  motion: true,
  lights: true,
  volume: 65,
  muted: false,
  saved: [],
  recent: [],
  environment: "rain",
  environmentMode: "manual",
  intensity: 65,
  sound: "follow",
};
function load(): Omit<Preferences, "skin"> & { skin: string | undefined } {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? "{}") ?? {};
    return {
      skin: data.themes.some((x) => x.id === value.skin)
        ? value.skin
        : undefined,
      motion:
        typeof value.motion === "boolean" ? value.motion : defaults.motion,
      lights:
        typeof value.lights === "boolean" ? value.lights : defaults.lights,
      volume: Number.isFinite(value.volume)
        ? Math.min(100, Math.max(0, value.volume))
        : defaults.volume,
      muted: value.muted === true,
      environment: environments.some((item) => item.id === value.environment)
        ? value.environment
        : defaults.environment,
      environmentMode: value.environmentMode === "auto" || value.environmentMode === "random" ? value.environmentMode : "manual",
      intensity: typeof value.intensity === "number" && Number.isFinite(value.intensity)
        ? Math.min(100,Math.max(0,value.intensity)) : defaults.intensity,
      sound: soundChoices.some(item=>item.id===value.sound) ? value.sound : defaults.sound,
      saved: Array.isArray(value.saved)
        ? apiMode
          ? [...new Set<unknown>(value.saved)].filter(isPostId)
          : data.posts
              .filter((p) => value.saved.includes(p.id))
              .map((p) => p.id)
        : [],
      recent: Array.isArray(value.recent)
        ? [...new Set<unknown>(value.recent)].filter(isPostId).slice(0, 8)
        : [],
    };
  } catch {
    return defaults;
  }
}
export function usePreferences(defaultSkin: string) {
  const [value, set] = useState(load);
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* Storage may be disabled. */
    }
  }, [value]);
  const remember = useCallback(
    (id: string) =>
      set((previous) => ({
        ...previous,
        recent: [id, ...previous.recent.filter((item) => item !== id)].slice(
          0,
          8,
        ),
      })),
    [],
  );
  return {
    ...value,
    skin: value.skin ?? defaultSkin,
    patch: (patch: Partial<Preferences>) =>
      set((previous) => ({ ...previous, ...patch })),
    reset: () =>
      set((previous) => ({
        ...defaults,
        skin: undefined,
        saved: previous.saved,
        recent: previous.recent,
      })),
    bookmark: (id: string) =>
      set((previous) => ({
        ...previous,
        saved: previous.saved.includes(id)
          ? previous.saved.filter((item) => item !== id)
          : [...previous.saved, id],
      })),
    remember,
  };
}
