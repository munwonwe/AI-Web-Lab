import {useState,useEffect} from 'react'
import type {WorkProps} from '../../core/types'
import {type Cut,describe,frame,poster,times,places,props,suggest,transition} from './film'
import './style.css'
const themes=['행복','용기','고마움','돌아가고 싶은 날','지금을 만든 사건','가상의 장면 모음']
type State={step:number;theme:string;next:Cut;cuts:Cut[];index:number;parallel:boolean;title:string;thanks:string}
type Share={cuts:Cut[]}
function approved(batch:unknown[]){
 return (batch as Share[]).flatMap((item,owner)=>Array.isArray(item?.cuts)?item.cuts.slice(0,5)
   .filter(c=>c&&[c.place,c.prop,c.time].every(x=>Number.isInteger(x)&&x>=0&&x<4))
   .map(c=>({place:c.place,prop:c.prop,time:c.time,owner})):[])
}
export default function Cinema({count,round,submit,history,me,scene,play,ambient,paused,reduced,draft,remember,finish}:WorkProps){
 const solo=count===1, review=!solo&&round===1
 const [s,set]=useState<State>(()=>solo&&draft?draft as State:{step:round?2:0,theme:'',next:{time:0,place:0,prop:0},cuts:round?approved(history[round-1]):[],index:0,parallel:false,title:'',thanks:''})
 const {step,next,cuts,index,parallel}=s
 const edit=(a:Partial<State>)=>set(v=>({...v,...a}))
 const [running,run]=useState(false)
 const [silent,mute]=useState(false)
 useEffect(()=>{ambient?.('film',silent?0:.4,silent?0:.35)},[ambient,silent])
 const stride=parallel?2:1
 useEffect(()=>{scene(step);if(solo)remember(s)},[s,scene,step,solo,remember])
 useEffect(()=>{
   if(!running||paused||step!==3)return
   if(!silent)play('film',-.4,.42)
   const timer=setTimeout(()=>{if(index+stride<cuts.length)set(v=>({...v,index:index+stride}));else run(false)},2700)
   return ()=>clearTimeout(timer)
 },[index,step,stride,cuts.length,running,paused,silent,play])
 const view=step<2?[next]:parallel?cuts.slice(index,index+2):cuts.slice(index,index+1)
 function reorder(i:number,j:number){if(j<0||j>=cuts.length||i<0||i>=cuts.length)return;const copy=[...cuts];copy.splice(j,0,...copy.splice(i,1));edit({cuts:copy,index:j,title:''});play('film')}
 const [expose,toggle]=useState<number[]>([])
 const timing=transition(cuts)
 return <div className="cin-house" style={{animationPlayState:paused?'paused':'running'}}>
 <small>CINÉMA DE MINUIT　 /　0{step+1}</small><h2>{['매표소','기억 현상실','편집실','시사회','엔딩 크레딧'][step]}</h2>
 <div className={'cin-curtain '+(step===3?'cin-open':'')}><div className={'cin-projection '+(!reduced&&step===3?'cin-move':'')} key={index} style={{animationPlayState:paused||!running?'paused':'running'}}>
 {view.map((c,i)=><div key={i} aria-label={describe(c)} role="img" dangerouslySetInnerHTML={{__html:frame(c,'proj'+i)}}/>)}
 {!view.length&&<p>비어 있는 객석에 빛이 내려앉습니다.</p>}
 </div><div className="cin-seats" aria-hidden="true"/></div>
 <section>
 {step===0&&<><p>당신의 인생에서 지우고 싶지 않은 한 장면은 무엇인가요?</p>{themes.map((theme,i)=><button key={theme} onClick={()=>{play('film');edit({theme,step:1,next:{time:i%4,place:i%4,prop:i%4},cuts:i===5?[{place:1,time:2,prop:1},{place:2,time:3,prop:2}]:[]})}}>{theme}</button>)}</>}
 {step===1&&<><p>{s.theme}의 필름 · {cuts.length} / 5</p>
 {([['time',times],['place',places],['prop',props]] as const).map(([k,options])=><div key={k}>{options.map((o,i)=><button key={o} aria-pressed={next[k]===i} onClick={()=>edit({next:{...next,[k]:i,...(k==='place'?{prop:i}:{})}})}>{o}</button>)}</div>)}
 <button disabled={cuts.length>=5} onClick={()=>{play('film');edit({cuts:[...cuts,{...next,owner:me}]})}}>한 컷 현상하기</button>
 {!solo&&<p>체크한 컷만 상대에게 공개합니다. 비워 두어도 괜찮아요.</p>}
 {cuts.map((c,i)=><div key={i}>{!solo&&<input type="checkbox" aria-label={i+1+'번째 컷 공개'} checked={expose.includes(i)} onChange={()=>toggle(expose.includes(i)?expose.filter(x=>x!==i):[...expose,i])}/>}{describe(c)} <button onClick={()=>{edit({cuts:cuts.filter((_,j)=>i!==j)});toggle([])}}>제거</button></div>)}
 <button className="primary" disabled={solo&&!cuts.length} onClick={()=>solo?edit({step:2}):submit({cuts:cuts.filter((_,i)=>expose.includes(i)).map(c=>({...c,owner:me}))})}>{solo?'편집대로':'선택한 컷 공개'}</button></>}
 {step===2&&<><p>{timing} · {review?'내 컷을 빼거나 그대로 남길 수 있어요.':'필름을 끌거나 화살표로 순서를 정하세요.'}</p>
 <div className="cin-roll">{cuts.map((c,i)=><div key={i} draggable={!review} onDragStart={e=>e.dataTransfer.setData('text/plain',String(i))} onDragOver={e=>e.preventDefault()} onDrop={e=>{if(!review)reorder(Number(e.dataTransfer.getData('text/plain')),i)}}>
 <button aria-pressed={index===i} onClick={()=>edit({index:i})}>{i+1} · {describe(c)}</button>
 {!review&&<><button aria-label="앞으로" disabled={!i} onClick={()=>reorder(i,i-1)}>←</button><button aria-label="뒤로" disabled={i===cuts.length-1} onClick={()=>reorder(i,i+1)}>→</button></>}
 {!solo&&(!review||me===c.owner)&&<button onClick={()=>edit({cuts:cuts.filter((_,j)=>i!==j),index:0,title:''})}>컷 철회</button>}</div>)}</div>
 {review?<button className="primary" onClick={()=>submit({cuts:cuts.filter(c=>c.owner===me)})}>내 필름 확정</button>:<>
 {!solo&&cuts.length>1&&<button aria-pressed={parallel} onClick={()=>edit({parallel:!parallel,index:0})}>{parallel?'이어 붙이기':'두 컷 병치'}</button>}
 <button className="primary" onClick={()=>{edit({step:3,index:0});run(true)}}>막 열기</button></>}</>}
 {step===3&&<><p aria-live="polite">{view.map(describe).join(' / ')}　{timing}</p>
 <button disabled={!index} onClick={()=>{run(false);edit({index:index-stride})}}>이전</button>
 <button onClick={()=>{if(!running&&index+stride>=cuts.length)edit({index:0});run(!running)}}>{running?'정지':'재생'}</button>
 <button disabled={index+stride>=cuts.length} onClick={()=>{run(false);edit({index:index+stride})}}>다음</button>
 <button aria-pressed={silent} onClick={()=>mute(!silent)}>영사기 음소거</button><button onClick={()=>{run(false);edit({step:2,index:0})}}>다시 편집</button>
 <button className="primary" onClick={()=>{run(false);edit({step:4,index:0,title:suggest(cuts)})}}>크레딧 쓰기</button></>}
 {step===4&&<><p>{solo?s.theme:'함께 고른 필름'} · {timing}</p>
 <label>영화 제목 <input value={s.title} maxLength={60} onChange={e=>edit({title:e.target.value})}/></label>
 <label>고마운 대상 (선택) <input value={s.thanks} maxLength={50} onChange={e=>edit({thanks:e.target.value})}/></label>
 <button onClick={()=>edit({step:2})}>다시 편집</button>
 <button className="primary" onClick={()=>finish({ending:!cuts.length?'빈 극장':solo?'단독 상영':'공동 상영',art:poster(cuts),ratio:.62,lines:[s.theme,timing,parallel?'두 화면으로 병치':'',...cuts.map(describe)].filter(Boolean),words:[s.title,s.thanks&&'고마운 사람 · '+s.thanks].filter(Boolean),question:'다시 빛을 비춰 보고 싶은 장면은 어디인가요?'})}>포스터 인화</button></>}
 </section></div>
}
