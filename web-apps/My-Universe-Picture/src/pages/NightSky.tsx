import { useOutletContext } from "react-router-dom";
import { AtticScene } from "../components/AtticScene.tsx";
import { RainPlayer } from "../components/RainPlayer.tsx";
import { AtticSettings } from "../components/AtticSettings.tsx";
import { PageHeading, type Site } from "../components/Frame.tsx";

export function NightSky() {
  const {preferences} = useOutletContext<Site>();
  return <>
    <PageHeading label="NIGHT SKY" title="천장 너머" description="오늘의 마음을 내려놓고, 잠시 별빛을 바라보세요."/>
    <section className="night-retreat">
      <AtticScene image="sky.webp" environment="sky" motion={preferences.motion} lights={preferences.lights}/>
      <div className="night-note"><p>하늘은 오늘도 조용히 빛나고 있어요.</p></div>
    </section>
    <div className="retreat-controls"><RainPlayer/><AtticSettings/></div>
  </>;
}
export function AtticEnvironmentPage() {
  const {preferences,environment} = useOutletContext<Site>();
  return <>
    <PageHeading label="ATMOSPHERE" title="다락방의 분위기" description="풍경과 소리를 편안한 상태로 맞춰보세요." art={environment.image}/>
    <div className="retreat-controls"><AtticSettings open/><RainPlayer/></div>
    <div className="night-retreat preview-retreat"><AtticScene image={environment.image} environment={environment.id} motion={preferences.motion} lights={preferences.lights}/></div>
  </>;
}
