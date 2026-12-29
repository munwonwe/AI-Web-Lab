import { useOutletContext } from "react-router-dom";
import { data } from "../content.ts";
import { environments, randomEnvironment, soundChoices, type AtticEnvironment, type EnvironmentMode, type SoundChoice } from "../features/environment.ts";
import type { Site } from "./Frame.tsx";

export function AtticSettings({open = false}: {open?: boolean}) {
  const { preferences, environment } = useOutletContext<Site>();
  return <details className="panel preferences" open={open || undefined}>
    <summary>다락방 설정</summary>
    <p className="muted">풍경, 움직임, 조명과 소리를 따로 설정할 수 있어요.</p>
    <div className="preference-grid">
      <label>환경 모드 <select value={preferences.environmentMode} onChange={e=>{const mode=e.target.value as EnvironmentMode; preferences.patch({environmentMode:mode,...(mode==="random"?{environment:randomEnvironment(environment.id)}:{})});}}>
        <option value="manual">수동 선택</option><option value="auto">시간 자동</option><option value="random">랜덤 선택</option>
      </select></label>
      <label>창밖 풍경 <select value={environment.id} onChange={e=>preferences.patch({environment:e.target.value as AtticEnvironment,environmentMode:"manual"})}>
        {environments.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}
      </select></label>
      <label>스킨 <select value={preferences.skin} onChange={e=>preferences.patch({skin:e.target.value})}>
        {data.themes.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}
      </select></label>
      <label>환경음 <select value={preferences.sound} onChange={e=>preferences.patch({sound:e.target.value as SoundChoice})}>
        {soundChoices.map(item=><option key={item.id} value={item.id}>{item.label}</option>)}
      </select></label>
      <label className="check-row"><input type="checkbox" checked={preferences.motion} onChange={e=>preferences.patch({motion:e.target.checked})}/> 환경 애니메이션</label>
      <label className="check-row"><input type="checkbox" checked={preferences.lights} onChange={e=>preferences.patch({lights:e.target.checked})}/> 조명 효과</label>
      <label className="intensity-row">애니메이션 강도 <input type="range" min="0" max="100" value={preferences.intensity} onChange={e=>preferences.patch({intensity:Number(e.target.value)})}/><output>{preferences.intensity}%</output></label>
    </div>
    <div className="settings-actions"><button type="button" onClick={()=>preferences.patch({environment:randomEnvironment(environment.id),environmentMode:"random"})}>다른 풍경 뽑기</button><button type="button" onClick={preferences.reset}>환경설정 초기화</button></div>
  </details>;
}
