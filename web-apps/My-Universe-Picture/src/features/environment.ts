import { useEffect, useState } from "react";

export type AtticEnvironment = "rain" | "winter" | "morning" | "sunset" | "sky";
export const environments: { id: AtticEnvironment; name: string; image: string; sound: string }[] = [
  { id: "rain", name: "비 오는 밤", image: "rain-room.webp", sound: "창가의 빗소리" },
  { id: "winter", name: "눈 내리는 겨울밤", image: "winter.webp", sound: "겨울바람" },
  { id: "morning", name: "햇살이 드는 아침", image: "morning.webp", sound: "아침의 바람" },
  { id: "sunset", name: "노을 지는 저녁", image: "sunset.webp", sound: "저녁의 바람" },
  { id: "sky", name: "별이 빛나는 밤", image: "sky.webp", sound: "고요한 공간음" },
];
export function environmentForTime(date = new Date()): AtticEnvironment {
  const hour = date.getHours();
  if (hour >= 6 && hour < 16) return "morning";
  if (hour >= 16 && hour < 19) return "sunset";
  return "sky";
}
export function useEnvironment(manual: AtticEnvironment, mode: "manual" | "auto") {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    if (mode !== "auto") return;
    const update = () => setNow(new Date());
    update();
    const timer = window.setInterval(update, 30000);
    document.addEventListener("visibilitychange", update);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, [mode]);
  const id = mode === "auto" ? environmentForTime(now) : manual;
  return environments.find((item) => item.id === id) ?? environments[0];
}
