import { ArrowRight, CloudRain, Snowflake, Sun, Sunset, MoonStar, Shuffle, Clock, LampDesk, BookOpen, Image, MessageCircle, Ear } from "lucide-react";
import { Link, useOutletContext } from "react-router-dom";
import { asset, data, dateLabel } from "../content.ts";
import { AtticSettings } from "../components/AtticSettings.tsx";
import { AtticScene } from "../components/AtticScene.tsx";
import { environments, randomEnvironment } from "../features/environment.ts";
import type { Site } from "../components/Frame.tsx";

const icons = [CloudRain,Snowflake,Sun,Sunset,MoonStar];
export function Home() {
  const { settings, preferences, posts, environment } = useOutletContext<Site>();
  const photos=[...data.gallery].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,2);
  return <>
    <div className="home-welcome"><div><h1>{settings.title}</h1><p>느리게 흘러가는 하루, 잠시 쉬어 가도 좋아요.</p></div><span className="room-status"><span/> {environment.name}</span></div>
    <section className="mini-room" aria-label="다락방 미니룸">
      <div className="mini-room-top"><h2>나의 미니룸</h2><div className="weather-tabs" aria-label="창밖 날씨">
        {environments.map((item,index)=>{const Icon=icons[index];return <button key={item.id} type="button" aria-label={item.name} title={item.name} aria-pressed={environment.id===item.id} onClick={()=>preferences.patch({environment:item.id,environmentMode:"manual"})}><Icon size={17}/><span>{["비","눈","아침","노을","별밤"][index]}</span></button>})}
      </div></div>
      <AtticScene image={environment.id+".webp"} environment={environment.id} motion={preferences.motion} lights={preferences.lights} intensity={preferences.intensity}>
        <button type="button" className="window-view" aria-label="창밖 풍경 바꾸기" title="다음 풍경" onClick={()=>{
          const next=(environments.findIndex(item=>item.id===environment.id)+1)%environments.length;
          preferences.patch({environment:environments[next].id,environmentMode:"manual"});
        }}/>
        <Link className="room-hotspot hotspot-gallery" to="/board/gallery" title="사진첩" aria-label="사진 액자에서 기억의 벽 열기"><Image size={15}/></Link>
        <Link className="room-hotspot hotspot-journal" to="/journal" title="일기" aria-label="책장에서 작은 책상 열기"><BookOpen size={15}/></Link>
        <Link className="room-hotspot hotspot-chat" to="/chat" title="Attic AI" aria-label="찻잔에서 Attic AI 열기"><MessageCircle size={15}/></Link>
        <button className="room-hotspot hotspot-lamp" type="button" title="램프 켜기 또는 끄기" aria-label="미니룸 램프" aria-pressed={preferences.lights} onClick={()=>preferences.patch({lights:!preferences.lights})}><LampDesk size={15}/></button>
      </AtticScene>
      <div className="room-actions">
        <p>창문과 소품을 눌러 보세요.</p>
        <div><button type="button" title="시간에 따라 바꾸기" aria-pressed={preferences.environmentMode==="auto"} onClick={()=>preferences.patch({environmentMode:"auto"})}><Clock size={15}/> 자동</button><button type="button" aria-pressed={preferences.environmentMode==="random"} onClick={()=>preferences.patch({environment:randomEnvironment(environment.id),environmentMode:"random"})}><Shuffle size={15}/> 랜덤</button><button type="button" className="motion" onClick={()=>preferences.patch({motion:!preferences.motion})} aria-pressed={preferences.motion}>효과 {preferences.motion?"켜짐":"꺼짐"}</button><button type="button" aria-label="빗소리 플레이어로 이동" onClick={()=>{const play=document.querySelector<HTMLButtonElement>("#rain-player .play");play?.focus();play?.scrollIntoView({block:"nearest"});}}><Ear size={15}/></button></div>
      </div>
    </section>
    <div className="home-updates">
      <section className="update-panel"><header><h2>최근의 기록</h2><Link to="/journal" className="subtle">더 보기 <ArrowRight size={14}/></Link></header>
        {!posts.length&&<p className="muted">아직 공개된 기록이 없어요.</p>}
        {posts.slice(0,3).map(post=><Link key={post.id} className="recent-row" to={"/board/"+post.id}><strong>{post.title}</strong><time dateTime={post.date}>{dateLabel(post.date)}</time></Link>)}
        <Link to="/board" className="subtle" aria-label="책상에서 게시판 열기">게시판 열기 <ArrowRight size={14}/></Link>
      </section>
      <section className="update-panel"><header><h2>최근의 사진</h2><Link to="/board/gallery" className="subtle">사진첩 <ArrowRight size={14}/></Link></header>
        <div className="memory-photos">{photos.map(photo=><Link key={photo.id} to={"/board/gallery/"+photo.id}><img src={asset(photo.thumbnail)} alt={photo.title} loading="lazy"/><span>{photo.title}</span></Link>)}</div>
      </section>
    </div>
    <AtticSettings/>
  </>;
}
