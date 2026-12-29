import { useOutletContext } from "react-router-dom";
import { AtticScene } from "../components/AtticScene.tsx";
import { AtticSettings } from "../components/AtticSettings.tsx";
import { PageHeading, type Site } from "../components/Frame.tsx";
import { useState } from "react";
import { asset } from "../content.ts";

export function NightSky() {
  const {preferences} = useOutletContext<Site>();
  const [panorama,setPanorama] = useState(false);
  return <>
    <PageHeading label="NIGHT SKY" title="천장 너머" description="오늘의 마음을 내려놓고, 잠시 별빛을 바라보세요."/>
    <section className="mini-room night-retreat">
      {panorama ? <img className="night-panorama" src={asset("dreamscape/sky.webp")} alt="별빛이 가득한 기존 다락방 풍경"/> : <AtticScene image="sky.webp" environment="sky" motion={preferences.motion} lights={preferences.lights} intensity={preferences.intensity}/>}
      <p className="night-note">하늘은 오늘도 조용히 빛나고 있어요.</p>
      <button className="panorama-toggle" type="button" aria-pressed={panorama} onClick={()=>setPanorama(!panorama)}>{panorama?"미니룸으로 돌아가기":"넓은 별빛 풍경 감상"}</button>
    </section>
  </>;
}
export function AtticEnvironmentPage() {
  const {preferences,environment} = useOutletContext<Site>();
  return <>
    <PageHeading label="ATMOSPHERE" title="다락방의 분위기" description="풍경과 소리를 편안한 상태로 맞춰보세요."/>
    <AtticSettings open/>
    <div className="mini-room preview-retreat"><AtticScene image={environment.id+".webp"} environment={environment.id} motion={preferences.motion} lights={preferences.lights} intensity={preferences.intensity}/></div>
  </>;
}
