import { MoonStar, Pause, Menu, X } from "lucide-react";
import { NavLink, Link, Outlet, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { asset } from "../content.ts";
import { usePreferences } from "../features/preferences.ts";
import { useRainPlayer } from "../features/player.ts";
import { useEnvironment, type AtticEnvironment } from "../features/environment.ts";
import { apiMode, useSiteContent } from "../features/content-api.ts";
import type { Profile } from "../../shared/contracts.ts";

export type Site = ReturnType<typeof useSiteContent> & {
  preferences: ReturnType<typeof usePreferences>;
  audio: ReturnType<typeof useRainPlayer>;
  environment: ReturnType<typeof useEnvironment>;
  audioEnvironment: AtticEnvironment;
};
const rooms = [
  ["/","다락방"], ["/journal","작은 책상"], ["/board","게시판"],
  ["/board/gallery","기억의 벽"], ["/night-sky","천장 너머"],
  ["/chat","Attic AI"], ["/owner","주인장"], ["/settings","환경"]
] as const;
export function Frame() {
  const { pathname } = useLocation();
  const content = useSiteContent();
  const preferences = usePreferences(content.settings.theme);
  const environment = useEnvironment(preferences.environment, preferences.environmentMode);
  const audioEnvironment = pathname === "/night-sky" ? "sky" : environment.id;
  const audio = useRainPlayer(preferences.muted ? 0 : preferences.volume / 100, audioEnvironment);
  const [menu, setMenu] = useState(false);
  const [visible, setVisible] = useState(!document.hidden);
  const site: Site = {...content,preferences,audio,environment,audioEnvironment};
  const title = site.settings.title;
  useEffect(() => { document.title = title + " · The Rainy Attic"; }, [title]);
  useEffect(() => {
    const onVisibility=()=>setVisible(!document.hidden);
    document.addEventListener("visibilitychange",onVisibility);
    return ()=>document.removeEventListener("visibilitychange",onVisibility);
  },[]);
  useEffect(() => { window.scrollTo(0,0); },[pathname]);
  return <div className="site" data-page={pathname==="/"?"home":pathname.split("/")[1]} data-skin={preferences.skin} data-environment={environment.id} data-motion={preferences.motion?"on":"off"} data-visible={visible?"yes":"no"}>
    <a className="skip-link" href="#main" onClick={event=>{event.preventDefault();document.getElementById("main")?.focus();}}>본문으로 건너뛰기</a>
    <header className="header">
      <div className="wrap header-inner">
        <Link to="/" className="brand" onClick={()=>setMenu(false)}><span className="brand-icon"><MoonStar size={22}/></span><span className="brand-name"><span className="brand-title">{title}</span><small>The Rainy Attic</small></span></Link>
        <button className="attic-menu-toggle" type="button" aria-controls="attic-nav" aria-expanded={menu} aria-label={menu?"메뉴 닫기":"메뉴 열기"} onClick={()=>setMenu(!menu)}>{menu?<X size={22}/>:<Menu size={22}/>}</button>
        <nav id="attic-nav" className={menu?"open":""} aria-label="주 메뉴" onKeyDown={event=>{if(event.key==="Escape")setMenu(false)}}>
          {rooms.map(([path,label])=><NavLink to={path} key={path} end={path!=="/board" || pathname.startsWith("/board/gallery")} onClick={()=>setMenu(false)}>{label}</NavLink>)}
        </nav>
      </div>
    </header>
    <main className="wrap main" id="main" tabIndex={-1}>
      <div className="page-transition" key={pathname}>
        {pathname!=="/chat" && content.contentState==="error" && <p className="notice" role="alert">서버 콘텐츠를 불러오지 못했습니다. <button onClick={content.reloadContent}>다시 시도</button></p>}
        <Outlet context={site}/>
      </div>
    </main>
    <footer className="wrap footer"><span><MoonStar size={15}/> The Rainy Attic <span className="footer-dot"/> 기억과 이야기가 머무는 곳</span><div className="attic-footer-links"><Link to="/settings">환경 설정</Link>{apiMode && <Link to="/admin">관리자</Link>}{pathname!=="/"&&audio.playing&&<button className="motion" onClick={()=>void audio.toggle()} disabled={audio.pending}><Pause size={14}/> {audioEnvironment==="rain"?"빗소리":"환경음"} 일시정지</button>}</div></footer>
  </div>;
}

export function Avatar({profile}: {profile?: Profile}) {
  const [failed,setFailed]=useState("");
  const source=profile?.avatar;
  return <img className="avatar" src={asset(source&&source!==failed?source:"avatar.webp")} alt="" onError={()=>{if(source)setFailed(source)}}/>;
}

export function PageHeading({label,title,description,art}: {label:string;title:string;description?:string;art?:string}) {
  return <div className={"page-heading"+(art?" room-heading":"")}>{art&&<img src={asset("dreamscape/"+art)} alt="" fetchPriority="high"/>}<div className="room-heading-copy"><span className="eyebrow">{label}</span><h1>{title}</h1>{description&&<p>{description}</p>}</div></div>;
}
