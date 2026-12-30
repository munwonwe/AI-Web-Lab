import {useEffect,useState,useRef,useCallback,Suspense} from 'react'
import {Pause,LogOut,VolumeX,Volume2} from 'lucide-react'
import {type Work,attendance} from './catalog'
import {type Print} from './types'
import {credentials,request,endpoint,type Room} from './room'
import {completeRound} from './rules.mjs'
import {ambient,toggle,play,hush} from './audio'
import {Seal} from '../gallery/Hall'
import type {Draft} from './vault'
export function Run({work,saved,save,finish,sound,setSound,reduced,guard,exit,paused,setPause,roomRef}:{
 work:Work;saved?:Draft;save:(v?:Draft)=>void;finish:(p:Print,multi:boolean)=>void;sound:boolean;setSound:(v:boolean)=>void;reduced:boolean;guard:(b:boolean)=>void;exit:()=>void;paused:boolean;setPause:(v:boolean)=>void;roomRef:{current:Room|null}
}){
 const [count,choose]=useState(work.participants[0]),[playing,start]=useState(false),[seed,reseed]=useState(()=>crypto.getRandomValues(new Uint32Array(1))[0])
 const [index,scene]=useState(0),[me,turn]=useState(0),[history,advance]=useState<unknown[][]>([]),[covered,cover]=useState(false),[memo,setMemo]=useState('')
 const batch=useRef<unknown[]>([]),drafts=useRef<unknown[]>([]),saving=useRef(false)
 const [room,setRoom]=useState<Room|null>(null),[ready,online]=useState(false),[code,invite]=useState(''),[problem,report]=useState(''),[busy,block]=useState(false)
 const pending=useRef<{op:string;data:object}|null>(null)
 const round=history.length, joint=count>1&&round===work.transition
 const Render=work.renderer
 const remember=useCallback((value:unknown)=>{
  drafts.current[me]=value
  if(saving.current&&count===1)save({draft:value,slug:work.slug,seed})
 },[count,me,work.slug,seed,save])
 useEffect(()=>{
  if(!endpoint||!work.transition||playing)return
  const controller=new AbortController()
  fetch(endpoint,{signal:controller.signal}).then(r=>r.json()).then(r=>online(!!r.ready)).catch(()=>online(false))
  return ()=>controller.abort()
 },[work,playing])
 function begin(resume:boolean,remote?:Room){
  if(resume&&saved){reseed(saved.seed);drafts.current[0]=saved.draft;saving.current=true}
  else if(count===1&&saved)save()
  if(remote){reseed(remote.seed);choose(remote.count);turn(remote.me);setRoom(remote);roomRef.current=remote}
  guard(true);start(true);window.scrollTo(0,0)
 }
 async function connect(op:string){
  block(true)
  try{begin(false,await request(op,{slug:work.slug,count,code:code.trim()}));report('')}
  catch{report('초대 코드와 작품, 남은 자리를 확인해 주세요.')}
  finally{block(false)}
 }
 const receive=useCallback((r:Room)=>{
  roomRef.current=r;setRoom(r);setMemo(r.memo)
  advance(old=>old.length===r.history.length?old:r.history)
  report('')
 },[roomRef])
 const send=useCallback(async(op:string,data:object)=>{
  pending.current={op,data};block(true)
  try{const r=await request(op,data);pending.current=null;receive(r)}
  catch(e){report(e instanceof Error&&e.message==='410'?'방이 종료되었어요.':'연결이 끊겼어요. 같은 요청으로 다시 연결할 수 있어요.')}
  finally{block(false)}
 },[receive])
 useEffect(()=>{
  if(!room||busy||problem||room.done)return
  let alive=true
  const timer=setTimeout(()=>request('read',credentials(room)).then(r=>{if(alive)receive(r)}).catch(e=>{if(alive)report(e.message==='410'?'방이 종료되었어요.':'연결이 끊겼어요.')}),850)
  return ()=>{alive=false;clearTimeout(timer)}
 },[room,busy,problem,receive])
 const submit=(payload:unknown,draft?:unknown)=>{
  if(busy||joint||covered)return
  if(draft!==undefined)drafts.current[me]=draft
  if(room){void send('submit',{...credentials(room),round,event:crypto.randomUUID(),payload});return}
  batch.current[me]=payload
  const last=me===count-1
  if(last){advance(completeRound(work.slug,history,batch.current));batch.current=[]}
  turn((me+1)%count);cover(!(last&&round+1===work.transition))
 }
 const wrap=(print:Print)=>{
  if(room&&!room.done)void request('finish',{...credentials(room),event:crypto.randomUUID(),round}).catch(()=>{})
  finish(print,count>1)
 }
 useEffect(()=>{window.scrollTo(0,0);document.querySelector<HTMLElement>('.handoff button')?.focus()},[me,round,covered,index])
 useEffect(()=>{hush(paused||covered);return ()=>hush(false)},[paused,covered])
 useEffect(()=>{if(playing)ambient(['foot','glass','wind','wind','water','gear','rain','train','film','train','leaf','paper'][+work.id-1]);return ()=>ambient('wind')},[playing,work])
 if(!playing)return <main className="entry panel" style={{'--accent':work.color,'--hall':['4%','50%','96%'][Math.floor((+work.id-1)/4)]} as React.CSSProperties}>
 <div className="medal"><Seal work={work}/></div>
 <small>작품 {work.id}　 /　{attendance(work)} · 약 {work.time}분　 /　{work.theme}</small>
 <h1>{work.title}</h1><p>{work.quote}<br/>{work.action}</p>
 <div className="actions">{work.participants.map(n=><button key={n} aria-pressed={n===count} onClick={()=>choose(n)}>{n}인</button>)}</div>
 {count>1?<p className="fine">한 기기에서 번갈아 참여해요. 가림 화면은 본인 인증 기능이 없어요.<br/>나가거나 새로고침하면 진행 중인 내용은 사라져요. <a href="#/gallery/list">혼자 가능한 작품 찾기</a></p>:<label className="fine"><input type="checkbox" defaultChecked={saving.current} onChange={e=>saving.current=e.target.checked}/> 이 기기에 진행 내용과 입력을 저장하고 이어 보기</label>}
 <div className="actions">{saved&&count===1&&<button onClick={()=>begin(true)}>이어서 보기</button>}<button disabled={busy} className="primary" onClick={()=>begin(false)}>{saved&&count===1?'기존 진행 지우고 새로 시작':'체험 시작'}</button></div>
 {count>1&&(ready?<details><summary>각자 기기로 참여</summary><p>방을 나가면 전원의 연결과 기록이 지워집니다. 각자 같은 작품에서 참여해 주세요.</p><button disabled={busy} onClick={()=>connect('create')}>방 만들기</button> <input aria-label="초대 코드" value={code} placeholder="초대 코드" onChange={e=>invite(e.target.value)}/> <button disabled={busy||!code.trim()} onClick={()=>connect('join')}>참여하기</button><p role="status">{problem}</p></details>:<p className="fine">별도 연결 서버가 있어야 각자 휴대폰으로 참여할 수 있어요.</p>)}
 </main>
 const waiting=room&&(room.joined<count||room.waiting)
 return <><header className="bar runbar"><button onClick={exit}><LogOut/>나가기</button><span>{work.id}　{work.scenes[index]} {count>1&&!joint?' · '+(me+1)+'번':''}</span><div><button aria-label={sound?'소리 켜짐':'소리 꺼짐'} onClick={()=>{toggle(!sound);setSound(!sound)}}>{sound?<Volume2/>:<VolumeX/>}</button><button aria-label="잠시 쉬기" onClick={()=>setPause(true)}><Pause/></button></div></header>
 {problem&&<div className="panel"><h2>{problem}</h2>{!problem.includes('종료')&&<button onClick={()=>pending.current?send(pending.current.op,pending.current.data):report('')}>다시 연결</button>}<button onClick={exit}>참여 철회</button></div>}
 <div hidden={!!problem}>{
 waiting?<div className="panel"><h2>{room.joined<count?'초대 코드 '+room.code:'다른 분의 선택을 기다리고 있어요.'}</h2><p>{room.joined} / {count}명 연결</p><button onClick={exit}>참여 철회</button></div>:
 covered?<div className="handoff panel"><h2>다음 분에게 기기를 건네주세요</h2><p>{me+1}번 관람객의 차례입니다.</p><button className="primary" onClick={()=>cover(false)}>제가 받았어요</button></div>:
 <main className="stage" inert={paused||busy} style={{visibility:paused?'hidden':'visible'}}>
 <Suspense fallback={<div className="panel">장면을 밝히고 있어요…</div>}>
 <Render key={round+':'+me} {...{seed,count,me,round,paused,reduced,sound,play,ambient,scene,remember,history,submit,memo}} draft={joint?undefined:drafts.current[me]} finish={wrap}
 setMemo={text=>room?void send('memo',{...credentials(room),event:crypto.randomUUID(),round,payload:text}):setMemo(text)}/>
 </Suspense></main>}</div></>
}
