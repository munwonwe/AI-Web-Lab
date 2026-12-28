import { useEffect, useRef, useState } from "react";
import { createRain } from "./rain.ts";
import type { AtticEnvironment } from "./environment.ts";

export function useRainPlayer(level: number, environment: AtticEnvironment) {
  const track = useRef<Awaited<ReturnType<typeof createRain>> | undefined>(
    undefined,
  );
  const [playing, setPlaying] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const latest = useRef({level, environment});
  useEffect(
    () => () => {
      track.current?.stop();
    },
    [],
  );
  useEffect(() => {
    latest.current = {level, environment};
    track.current?.volume(level);
    track.current?.environment(environment);
  }, [level, environment]);
  async function toggle() {
    setPending(true);
    setError("");
    try {
      if (!track.current) {
        track.current = await createRain(level, environment);
        track.current.environment(latest.current.environment);
        track.current.volume(latest.current.level);
      }
      else if (playing) await track.current.pause();
      else await track.current.resume();
      setPlaying(!playing);
    } catch {
      setError("소리를 재생할 수 없습니다.");
    } finally {
      setPending(false);
    }
  }
  return { playing, pending, error, toggle };
}
