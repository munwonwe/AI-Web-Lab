import { MoonStar, Menu, X, Cloud, Heart, ExternalLink } from "lucide-react";
import { NavLink, Link, Outlet, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { asset } from "../content.ts";
import { usePreferences } from "../features/preferences.ts";
import { useRainPlayer } from "../features/player.ts";
import { useEnvironment, type AtticEnvironment } from "../features/environment.ts";
import { apiMode, useSiteContent } from "../features/content-api.ts";
import type { Profile } from "../../shared/contracts.ts";
import { RainPlayer } from "./RainPlayer.tsx";
import minihome from "../../content/minihome.json";

export type Site = ReturnType<typeof useSiteContent> & {
  preferences: ReturnType<typeof usePreferences>;
  audio: ReturnType<typeof useRainPlayer>;
  environment: ReturnType<typeof useEnvironment>;
  audioEnvironment: AtticEnvironment;
};
const rooms = [
  ["/","다락방"], ["/journal","작은 책상"], ["/board","게시판"],
  ["/board/gallery","기억의 벽"], ["/night-sky","별빛"],
  ["/chat","Attic AI"], ["/owner","주인장"], ["/settings","환경"]
] as const;
export function Frame() {
  const { pathname } = useLocation();
  const content = useSiteContent();
  const preferences = usePreferences(content.settings.theme);
  const environment = useEnvironment(preferences.environment, preferences.environmentMode);
  const audioEnvironment = preferences.sound === "follow" ? (pathname === "/night-sky" ? "sky" : environment.id) : preferences.sound;
  const audio = useRainPlayer(preferences.muted ? 0 : preferences.volume / 100, audioEnvironment);
  const [menu, setMenu] = useState(false);
  const [visible, setVisible] = useState(!document.hidden);
  const [profileDetailsOpen,setProfileDetailsOpen] = useState(()=>window.matchMedia("(min-width: 701px)").matches);
  const site: Site = {...content,preferences,audio,environment,audioEnvironment};
  const {profile,settings} = site;
  useEffect(() => { document.title = settings.title + " · The Rainy Attic"; }, [settings.title]);
  useEffect(() => {
    const onVisibility=()=>setVisible(!document.hidden);
    document.addEventListener("visibilitychange",onVisibility);
    return ()=>document.removeEventListener("visibilitychange",onVisibility);
  },[]);
  useEffect(() => { window.scrollTo(0,0); },[pathname]);
  return <div className="site" data-page={pathname==="/"?"home":pathname.split("/")[1]} data-skin={preferences.skin} data-environment={environment.id} data-motion={preferences.motion?"on":"off"} data-visible={visible?"yes":"no"}>
    <a className="skip-link" href="#main" onClick={event=>{event.preventDefault();document.getElementById("main")?.focus();}}>본문으로 건너뛰기</a>
    <div className="minihome-shell">
      <header className="header">
        <div className="header-inner">
          <Link to="/" className="brand" onClick={()=>setMenu(false)}><span className="brand-icon"><MoonStar size={25}/></span><span className="brand-name"><span className="brand-title">{settings.title}</span><small>The Rainy Attic · 원위의 미니홈피</small></span></Link>
          <Link className="header-weather" to="/settings"><Cloud size={17}/>{environment.name}</Link>
          <button className="attic-menu-toggle" type="button" aria-controls="attic-nav" aria-expanded={menu} aria-label={menu?"메뉴 닫기":"메뉴 열기"} onClick={()=>setMenu(!menu)}>{menu?<X size={22}/>:<Menu size={22}/>}</button>
        </div>
        <nav id="attic-nav" className={menu?"open":""} aria-label="주 메뉴" onKeyDown={event=>{if(event.key==="Escape")setMenu(false)}}>
          {rooms.map(([path,label])=><NavLink to={path} key={path} end={path!=="/board" || pathname.startsWith("/board/gallery")} onClick={()=>setMenu(false)}>{label}</NavLink>)}
        </nav>
      </header>
      <div className="minihome-layout">
        <aside className="owner-sidebar" aria-label="주인장 프로필">
          <div className="owner-identity"><img className="owner-portrait" src={asset("cozy/owner-avatar.webp")} alt="달빛이 드는 작은 다락방 창문"/><div><h2>{profile?.nickname ?? "원위"}</h2><p className="owner-caption">하드웨어 개발자의 다락방</p></div></div>
          <p className="owner-intro">{profile?.intro ?? "생각과 기억을 모아두는 곳"}</p>
          <div className="owner-note"><span><Heart size={15}/> 오늘의 한마디</span><p>{minihome.note || profile?.status || "아직 남긴 한마디가 없어요."}</p></div>
          <details className="owner-details" open={profileDetailsOpen} onToggle={event=>setProfileDetailsOpen(event.currentTarget.open)}><summary>프로필 더 보기</summary><h3>관심 분야</h3><p>회로와 펌웨어를 만들고, 소프트웨어와 AI를 연결하는 일.</p><p className="owner-mood"><span>오늘의 기분</span><small>{minihome.mood || "아직 기록하지 않았어요."}</small></p><p className="owner-mood"><span>현재 다락방</span><small>{environment.name}</small></p></details>
          <Link to="/owner" className="owner-link" aria-label="엽서에서 주인장 소개 열기">주인장 소개 <ExternalLink size={14}/></Link>
        </aside>
        <main className="main" id="main" tabIndex={-1}>
          <div className="page-transition" key={pathname}>
            {pathname!=="/chat" && content.contentState==="error" && <p className="notice" role="alert">서버 콘텐츠를 불러오지 못했습니다. <button onClick={content.reloadContent}>다시 시도</button></p>}
            <Outlet context={site}/>
          </div>
        </main>
      </div>
      <footer className="footer">
        <RainPlayer site={site}/>
        <div className="attic-footer-links"><span>The Rainy Attic</span><Link to="/settings">환경 설정</Link>{apiMode && <Link to="/admin">관리자</Link>}<a href="../">AI-Web-Lab ↗</a></div>
      </footer>
    </div>
  </div>;
}
export function Avatar({profile}: {profile?: Profile}) {
  const [failed,setFailed]=useState("");
  const source=profile?.avatar;
  return <img className="avatar" src={asset(source&&source!==failed?source:"cozy/owner-avatar.webp")} alt="" onError={()=>{if(source)setFailed(source)}}/>;
}
export function PageHeading({label,title,description}: {label:string;title:string;description?:string;art?:string}) {
  return <div className="page-heading"><span className="eyebrow">{label}</span><h1>{title}</h1>{description&&<p>{description}</p>}</div>;
}
