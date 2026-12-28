import { ArrowRight, CloudRain, Ear, LampDesk, Wallpaper } from "lucide-react";
import { Link, useOutletContext } from "react-router-dom";
import { asset, data, dateLabel } from "../content.ts";
import { RainPlayer } from "../components/RainPlayer.tsx";
import { AtticSettings } from "../components/AtticSettings.tsx";
import { AtticScene } from "../components/AtticScene.tsx";
import type { Site } from "../components/Frame.tsx";

const rooms = [
  {path:"/journal",image:"desk.webp",name:"작은 책상",english:"JOURNAL",description:"하루의 생각을 조용히 펼쳐 읽는 곳."},
  {path:"/board",image:"drawer.webp",name:"생각의 서랍",english:"STORIES",description:"시간을 따라 쌓여 온 이야기와 기록."},
  {path:"/board/gallery",image:"wall.webp",name:"기억의 벽",english:"GALLERY",description:"사진에 머문 작은 순간들."},
  {path:"/night-sky",image:"sky.webp",name:"천장 너머",english:"NIGHT SKY",description:"잠시 쉬어 가는 별빛의 자리."},
  {path:"/chat",image:"cups.webp",name:"다락방 이야기",english:"ATTIC AI",description:"따뜻한 차 한 잔처럼 편안한 대화."},
];
export function Home() {
  const { settings, preferences, posts, environment } = useOutletContext<Site>();
  return <>
    <section className="attic-hero room" aria-label="다락방 미니룸">
      <AtticScene image={environment.image} environment={environment.id} motion={preferences.motion} lights={preferences.lights}/>
      <div className="attic-hero-shade"/>
      <div className="attic-hero-inner">
        <p className="attic-kicker">THE RAINY ATTIC</p>
        <h1>{settings.title}</h1>
        <p className="attic-poem">비가 내리는 날이면,<br/>잠시 세상에서 멀어져도 괜찮아.</p>
        <p className="attic-intro">여기는 생각과 기억,<br/>그리고 작은 이야기들이 머무는 곳.</p>
        <Link className="attic-cta" to="/journal">작은 책상으로 <ArrowRight size={18}/></Link>
      </div>
      <div className="attic-hero-tools">
        <button type="button" className="quiet-button" onClick={()=>{const play=document.querySelector<HTMLButtonElement>("#rain-player .play");play?.focus();play?.scrollIntoView({block:"nearest"});}} aria-label="빗소리 플레이어로 이동"><Ear size={17}/> {environment.name}</button>
        <button type="button" className="quiet-button motion" onClick={()=>preferences.patch({motion:!preferences.motion})} aria-pressed={preferences.motion}><CloudRain size={15}/> 효과 {preferences.motion?"켜짐":"꺼짐"}</button>
      </div>
      <div className="attic-hero-links">
        <Link to="/board" className="quiet-button" aria-label="책상에서 게시판 열기"><LampDesk size={16}/> 기록 읽기</Link>
        <Link to="/owner" className="quiet-button" aria-label="엽서에서 주인장 소개 열기"><Wallpaper size={16}/> 주인장</Link>
      </div>
    </section>
    <section className="attic-section">
      <header className="attic-section-heading"><div><p className="attic-kicker">A ROOM FOR EVERY MEMORY</p><h2>다락방을 천천히 둘러보세요.</h2></div><p>머물고 싶은 공간을 선택해 보세요.</p></header>
      <div className="attic-room-grid">
        {rooms.map(room=><Link to={room.path} className="attic-room-door" key={room.path}>
          <img src={asset("dreamscape/"+room.image)} alt="" loading="lazy"/>
          <div className="attic-room-caption"><span>{room.english}</span><h3>{room.name}</h3><p>{room.description}</p><ArrowRight size={20}/></div>
        </Link>)}
      </div>
    </section>
    <section className="attic-section attic-latest">
      <div className="attic-latest-copy"><p className="attic-kicker">FROM THE NOTEBOOK</p><h2>최근의 기록</h2>
        {posts.length===0 && <p className="muted">아직 공개한 기록이 없습니다.</p>}
        {posts.slice(0,3).map(post=><Link key={post.id} className="recent-row" to={"/board/"+post.id}><time dateTime={post.date}>{dateLabel(post.date)}</time><strong>{post.title}</strong><ArrowRight size={16}/></Link>)}
        <Link className="subtle" to="/journal">모든 기록 보기 <ArrowRight size={15}/></Link>
      </div>
      <div className="attic-controls"><RainPlayer/><AtticSettings/></div>
    </section>
    <section className="attic-section memory-strip">
      <header className="attic-section-heading"><div><p className="attic-kicker">LITTLE MEMORIES</p><h2>최근 사진</h2></div><Link className="subtle" to="/board/gallery">사진첩 열기 <ArrowRight size={15}/></Link></header>
      <div className="memory-photos">{[...data.gallery].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,2).map(photo=>
        <Link key={photo.id} to={"/board/gallery/"+photo.id}><img src={asset(photo.thumbnail)} alt={photo.title} loading="lazy"/><span>{photo.title}</span><time dateTime={photo.date}>{dateLabel(photo.date)}</time></Link>
      )}</div>
    </section>
  </>;
}
