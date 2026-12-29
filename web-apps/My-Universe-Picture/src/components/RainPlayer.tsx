import { CloudRain, Headphones, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { environments, soundChoices, type SoundChoice } from "../features/environment.ts";
import type { Site } from "./Frame.tsx";

export function RainPlayer({site}: {site: Site}) {
  const { audio, preferences, audioEnvironment } = site;
  const { playing, pending, error, toggle } = audio;
  const { muted, volume, patch } = preferences;
  const sound = environments.find(item=>item.id===audioEnvironment)?.sound;
  const actionLabel = audioEnvironment === "rain" ? "빗소리" : "환경음";
  return <section className="player" id="rain-player" aria-label="다락방 소리">
    <div className="player-track"><span className="track-art"><CloudRain size={20}/></span><div><strong>{sound}</strong><small><Headphones size={12}/> {playing?"재생 중":"환경음 · 재생 대기"}</small></div></div>
    <div className="player-actions">
      <button className="play" onClick={()=>void toggle()} disabled={pending} aria-label={playing?actionLabel+" 일시정지":actionLabel+" 재생"}>{playing?<Pause size={17}/>:<Play size={17}/>}</button>
      <select aria-label="환경음 선택" value={preferences.sound} onChange={e=>patch({sound:e.target.value as SoundChoice})}>{soundChoices.map(item=><option key={item.id} value={item.id}>{item.label}</option>)}</select>
    </div>
    <div className="volume"><button onClick={()=>patch({muted:!muted})} aria-label={muted?"음소거 해제":"음소거"}>{muted?<VolumeX size={18}/>:<Volume2 size={18}/>}</button><input type="range" min="0" max="100" value={volume} onChange={e=>patch({volume:Number(e.target.value)})} aria-label="볼륨"/><span>{muted?0:volume}%</span></div>
    {error && <p role="alert">{error}</p>}
  </section>;
}
