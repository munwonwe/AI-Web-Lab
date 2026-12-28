import { useOutletContext } from "react-router-dom";
import { data } from "../content.ts";
import { environments, type AtticEnvironment } from "../features/environment.ts";
import type { Site } from "./Frame.tsx";

export function AtticSettings({open = false}: {open?: boolean}) {
  const { preferences, environment } = useOutletContext<Site>();
  return <details className="panel preferences" open={open || undefined}>
    <summary>다락방 설정</summary>
    <p className="muted">창밖의 풍경을 고르세요. 자동 모드는 기기의 현지 시각을 따릅니다.</p>
    <label>환경 모드 <select value={preferences.environmentMode} onChange={e=>preferences.patch({environmentMode:e.target.value === "auto" ? "auto" : "manual"})}>
      <option value="manual">수동 선택</option><option value="auto">시간 자동</option>
    </select></label>
    <label>창밖 풍경 <select value={environment.id} onChange={e=>preferences.patch({environment:e.target.value as AtticEnvironment,environmentMode:"manual"})}>
      {environments.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}
    </select></label>
    <label>스킨 <select value={preferences.skin} onChange={e=>preferences.patch({skin:e.target.value})}>
      {data.themes.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}
    </select></label>
    <label><input type="checkbox" checked={preferences.motion} onChange={e=>preferences.patch({motion:e.target.checked})}/> 환경 애니메이션</label>
    <label><input type="checkbox" checked={preferences.lights} onChange={e=>preferences.patch({lights:e.target.checked})}/> 조명 효과</label>
    <button type="button" onClick={preferences.reset}>환경설정 초기화</button>
  </details>;
}
