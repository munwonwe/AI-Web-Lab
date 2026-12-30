import {Component,useCallback,useEffect,useRef,useState,type ReactNode} from 'react'
import {createRoot} from 'react-dom/client'
import {BookOpen,Settings2,Volume2,VolumeX,Archive,Orbit} from 'lucide-react'
import {Hall,Lobby,Seal} from './gallery/Hall'
import {Result} from './gallery/Result'
import {Run} from './core/Run'
import {catalog} from './core/catalog'
import {blank,load,persist,stamp,type Draft,type Entry,type Vault} from './core/vault'
import {credentials,request,type Room} from './core/room'
import {hush,toggle,volumes,play} from './core/audio'
import type {Print} from './core/types'
import './style.css'
import './gallery/hall.css'
class Boundary extends Component<{children:ReactNode},{failed:boolean}>{
 state={failed:false}
 static getDerivedStateFromError(){return {failed:true}}
 render(){return this.state.failed?<main className="panel"><h1>장면을 열 수 없어요</h1><button onClick={()=>location.reload()}>다시 시도</button> <a href="#/settings">저장 기록 관리</a></main>:this.props.children}
}
function Album({entries}:{entries:Entry[]}){
 const [title,name]=useState('나의 내면의 우주'),[note,last]=useState(''),[words,text]=useState(false),[alias,show]=useState(false),[light,white]=useState(false),[busy,set]=useState(false),[error,fail]=useState(false)
 const [order,move]=useState(entries)
 return <section><h2>나의 아트북</h2>
 <label>표지 제목<input value={title} maxLength={55} onChange={e=>name(e.target.value)}/></label>
 <label>마지막 한 줄<input value={note} maxLength={80} onChange={e=>last(e.target.value)}/></label>
 <div className="actions"><label><input type="checkbox" checked={light} onChange={()=>white(!light)}/> 밝은 종이</label><label><input type="checkbox" checked={words} onChange={()=>text(!words)}/> 문구 포함</label><label><input type="checkbox" checked={alias} onChange={()=>show(!alias)}/> 호칭 포함</label></div>
 {order.map((e,i)=><div key={e.slug} className="row">{catalog.find(w=>w.slug===e.slug)?.title} · {e.print?'그림':'도장'}<button disabled={!i} onClick={()=>{const a=order.slice();a.splice(i,1);a.splice(i-1,0,e);move(a)}}>앞으로</button></div>)}
 <button className="primary" disabled={busy} onClick={async()=>{set(true);fail(false);try{await (await import('./core/print')).book(order,title,note,words,alias,light)}catch{fail(true)}finally{set(false)}}}>{busy?'인화 중…':'PDF 아트북 저장'}</button>{error&&<p>인화에 실패했어요. 기기 여유 공간을 확인해 주세요.</p>}</section>
}
const route=()=>location.hash.slice(2)||''
function App(){
 const [path,go]=useState(route),[sound,hear]=useState(false),[reduced,reduce]=useState(matchMedia('(prefers-reduced-motion:reduce)').matches),[contrast,bright]=useState(false)
 const [a,air]=useState(.38),[b,fx]=useState(.55),[pause,rest]=useState(false),[leave,ask]=useState(false),[notice,warn]=useState('')
 const [vault,put]=useState(blank),disk=useRef(blank()),[entries,list]=useState<Entry[]>([]),[result,show]=useState<Print>(),[multi,group]=useState(false)
 const [dates,calendar]=useState(false),[loaded,ready]=useState(false),[run,reset]=useState(0)
 const guarded=useRef(false),room=useRef<Room|null>(null),id=useRef(crypto.randomUUID()),dest=useRef('gallery')
 const [section,slug]=path.split('/'),work=catalog.find(w=>w.slug===slug)
 const update=useCallback(async(next:Vault)=>{
  disk.current=next;put(next)
  try{await persist(next);return true}catch{warn('기기 저장에 실패했어요. 이전 기록이 남아 있을 수 있습니다.');return false}
 },[])
 const save=useCallback((draft?:Draft)=>{
  if(!slug)return
  const v=disk.current
  void update({...v,drafts:[...(draft?[draft]:[]),...v.drafts.filter(d=>d.slug!==slug)]})
 },[slug,update])
 function close(){
  if(room.current){void request('withdraw',credentials(room.current)).catch(()=>{});room.current=null}
  guarded.current=false;rest(false);ask(false);show(undefined);id.current=crypto.randomUUID();reset(n=>n+1)
 }
 function exit(){dest.current='gallery';ask(true)}
 useEffect(()=>{
  load().then(v=>{disk.current=v;put(v);list(v.entries)}).catch(()=>warn('기존 기록을 읽지 못해 이번 관람은 메모리에서 시작합니다.')).finally(()=>ready(true))
 },[])
 useEffect(()=>{
  function change(){
   if(guarded.current){dest.current=route();window.history.pushState(null,'','#/'+path);ask(true);return}
   close();go(route());window.scrollTo(0,0)
  }
  function visibility(){if(document.hidden&&guarded.current)rest(true);hush(document.hidden||pause||leave)}
  function key(e:KeyboardEvent){if(e.key==='Escape'&&guarded.current){if(leave)ask(false);else rest(!pause)}}
  function before(e:BeforeUnloadEvent){if(guarded.current)e.preventDefault()}
  window.addEventListener('hashchange',change);document.addEventListener('visibilitychange',visibility);window.addEventListener('keydown',key);window.addEventListener('beforeunload',before)
  return ()=>{window.removeEventListener('hashchange',change);document.removeEventListener('visibilitychange',visibility);window.removeEventListener('keydown',key);window.removeEventListener('beforeunload',before)}
 },[path,pause,leave])
 const [playing,guard]=useState(false)
 useEffect(()=>{guarded.current=playing},[playing])
 useEffect(()=>{volumes(a,b)},[a,b])
 useEffect(()=>{document.body.classList.toggle('reduce',reduced);document.body.classList.toggle('contrast',contrast)},[reduced,contrast])
 const paused=pause||leave
 useEffect(()=>{
  if(!paused)return
  const d=document.querySelector('dialog')!;d.showModal();hush(true);document.body.classList.add('paused')
  return ()=>{d.close();document.body.classList.remove('paused');hush(false)}
 },[paused])
 const remove=(s:string)=>{
  list(entries.filter(e=>e.slug!==s));void update({...vault,entries:vault.entries.filter(e=>e.slug!==s),drafts:vault.drafts.filter(d=>d.slug!==s)})
 }
 const finished=entries.length===12
 return <><div inert={paused} onClick={e=>{if((e.target as Element).closest('a,button'))play('click',0,.095)}}>
 {!playing&&<header className={'bar '+(!path?'overlay':'')}><a className="brand" href="#/" aria-label="내면의 우주 첫 화면"><Orbit/><span>INNER UNIVERSE</span></a><nav>
 <a href="#/gallery" aria-label="전시관"><Orbit/><span>전시관</span></a><a href="#/passport" aria-label="여권"><BookOpen/><span>여권</span></a><a href="#/collection" aria-label="보관함"><Archive/><span>보관함</span></a><a href="#/settings" aria-label="설정"><Settings2/><span>설정</span></a>
 <button aria-label={sound?'소리 켜짐':'소리 꺼짐'} onClick={()=>{toggle(!sound);hear(!sound)}}>{sound?<Volume2/>:<VolumeX/>}<span>{sound?'소리 켜짐':'소리 꺼짐'}</span></button></nav></header>}
 {notice&&!playing&&<div role="status">{notice}</div>}
 <Boundary key={path}>
 {section==='gallery'?<Hall list={slug==='list'}/>:section==='work'&&work?(result||vault.entries.find(e=>path==='work/'+e.slug+'/print'&&e.print))?<Result print={result??vault.entries.find(e=>e.slug===slug)!.print!} work={work} multi={result?multi:false} store={async(p,alias)=>{
 const latest=entries.find(e=>e.slug===slug)!
 const entry={...latest,print:p,alias}
 list([entry,...entries.filter(e=>e.slug!==slug)])
 return update({...vault,entries:[entry,...vault.entries.filter(e=>e.slug!==slug)]})
 }} leave={()=>{guard(false);close();location.hash='/gallery'}} replay={()=>{guard(false);close();location.hash='/work/'+slug}}/>:
 loaded&&<Run key={run} {...{paused,sound,reduced,work,guard,exit,save}} setPause={rest} setSound={hear} roomRef={room} saved={vault.drafts.find(d=>d.slug===slug)} finish={(p,m)=>{
  if(vault.drafts.some(d=>d.slug===slug))save()
  guard(false);guarded.current=false;show(p);group(m);list(old=>stamp(old,slug,id.current));window.scrollTo(0,0)
 }}/>:
 section==='passport'?<main className={'panel passport '+(finished?'complete':'')}><small>OBSERVATION LOG　 /　{entries.length} OF 12</small><h1>내면 탐험 여권</h1>
 {finished&&<h2>열두 개의 별이 모여 천장이 열립니다.</h2>}
 <label><input type="checkbox" checked={dates} onChange={()=>calendar(!dates)}/> 마지막 관람일 표시</label>
 <div className="stamps">{catalog.map(w=>{const e=entries.find(x=>x.slug===w.slug);return <a key={w.id} style={{color:e?w.color:'#abb0c4'}} href={'#/work/'+w.slug}><Seal work={w}/>{w.title}<small>{e?e.visits+'회 '+(dates?e.date:''):'미관람'}</small></a>})}</div></main>:
 section==='collection'?<main className="panel"><h1>보관함</h1><p>이 기기에 남긴 최신 인화본과 도장을 모았습니다. 내려받은 파일은 기기 밖으로 복사될 수 있어요.</p>
 {vault.entries.length?<>{vault.entries.map(e=><div className="row" key={e.slug}><a href={'#/work/'+e.slug}>{catalog.find(w=>w.slug===e.slug)?.title}</a>{e.print&&<button onClick={()=>{location.hash='/work/'+e.slug+'/print'}}>인화본 열기</button>}<button onClick={()=>remove(e.slug)}>삭제</button></div>)}<Album key={vault.entries.map(e=>e.slug).join()} entries={vault.entries}/></>:<a href="#/gallery">전시관에서 첫 작품 만나기 →</a>}</main>:
 section==='settings'?<main className="panel"><h1>설정</h1><label>환경음 <input type="range" min="0" max="1" step=".01" value={a} onChange={e=>air(+e.target.value)}/></label><label>물체 효과음 <input type="range" min="0" max="1" step=".01" value={b} onChange={e=>fx(+e.target.value)}/></label>
 <label><input type="checkbox" checked={reduced} onChange={()=>reduce(!reduced)}/> 움직임 줄이기</label><label><input type="checkbox" checked={contrast} onChange={()=>bright(!contrast)}/> 고대비</label>
 <h2>이 기기의 기록</h2><p>호칭은 접근을 보호하지 않습니다. 저장을 원하지 않으면 결과 화면에서 바로 돌아가세요.</p>
 {catalog.map(w=>{const d=vault.drafts.find(x=>x.slug===w.slug),e=vault.entries.find(x=>x.slug===w.slug);return (d||e)&&<div className="row" key={w.id}><a href={'#/work/'+w.slug}>{w.title}</a>{d?'이어서 보기 ':''}{e?.print?'인화본':e?'도장':''}<button onClick={()=>remove(w.slug)}>삭제</button></div>})}
 <button onClick={()=>{if(confirm('내면의 우주 도장과 보관한 작품, 이어 보기 기록을 모두 지울까요?')){list([]);void update(blank())}}}>내면의 우주 기록 초기화</button></main>:<Lobby draft={vault.drafts[0]}/>}
 </Boundary></div>
 {paused&&<dialog onCancel={e=>{e.preventDefault();rest(false);ask(false)}}><h2>{leave?'작품을 나갈까요?':'잠시 쉬어 가세요'}</h2>
 {leave&&<p>{room.current?'방을 닫고 모두의 공유 내용과 진행을 지워요.':vault.drafts.some(d=>d.slug===slug)?'저장한 장면에서 이어 볼 수 있어요.':'진행 중인 선택과 입력은 보관되지 않아요.'}</p>}
 <button className="primary" onClick={()=>{rest(false);ask(false)}}>계속 보기</button> <button onClick={()=>{if(!leave)return exit();guard(false);close();location.hash='/'+dest.current}}> {leave?'나가기 확정':'나가기'}</button></dialog>}</>
}
createRoot(document.getElementById('root')!).render(<App/>)
