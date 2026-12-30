import {useState,useEffect,useRef} from 'react'
import type {WorkProps} from '../../core/types'
import {changeCar,destinations,gifts,initial,lines,memories,phrases,reminders,souvenirs,stories,ticketArt,windowArt,type State} from './window'
import './style.css'

type Share={words:string[]}
const sky=windowArt(false),dawn=windowArt(true)
const safe=(v:unknown):v is State=>!!v&&typeof v==='object'&&'step' in v&&typeof v.step==='number'&&v.step>=-1&&v.step<=4&&'publish' in v&&Array.isArray(v.publish)
export default function Train({count,round,submit,history,scene,play,ambient,paused,reduced,draft,remember,finish}:WorkProps){
 const solo=count===1
 const [s,set]=useState<State>(()=>round===2?{...initial,step:4}:safe(draft)?draft:initial)
 const [touched,touch]=useState(false),[erasing,erase]=useState(false)
 const canvas=useRef<HTMLCanvasElement>(null)
 const {step,object,imaginary,phrase,ticket}=s
 const edit=(a:Partial<State>)=>set(v=>({...v,...a}))
 useEffect(()=>{scene(Math.max(0,step));if(solo)remember(s)},[s,step,scene,solo,remember])
 useEffect(()=>{ambient?.('train',step===4?.04:touched?.72:.3,step===4?.03:.26)},[step,touched,ambient])
 useEffect(()=>{
   if(paused||step<0||step===4)return
   const beat=setInterval(()=>play('train',Math.sin(Date.now()/1500)*.7,.37),touched?720:1600)
   return ()=>clearInterval(beat)
 },[paused,step,touched,play])
 useEffect(()=>{
   const ctx=canvas.current?.getContext('2d')
   if(!ctx)return
   ctx.fillStyle='#c5e1efaa';ctx.fillRect(0,0,840,300)
 },[step])
 const go=(n:number,skip=false)=>{
   set(changeCar(s,n,skip));touch(false);erase(false);play('train',n%2?-.5:.5,.8)
 }
 const ownLines=lines(s)
 const finalText=solo?[s.thanks.trim()&&'그때 '+s.thanks+' 해주어서 고마웠어.',phrase,s.memory].filter(Boolean):round===2?(history[1] as Share[]).flatMap(h=>h.words):[]
 const m=memories.indexOf(s.memory),souvenir=step===2&&s.memory?(m===0?1:m===1?0:m===2?2:3):object
 const stopped=paused||reduced||step===4
 const publish=round===0&&step===3&&!solo
 const heading=['1호차 · 감사','2호차 · 남아 있는 말','3호차 · 어느 하루','4호차 · 아직 오지 않은 날','현재역'][step]
 return <div className={'rail-house '+(stopped?'rail-still ':'')+(touched?'rail-fast ':'')+(step===4?'rail-dawn':'')}>
 <header><span>02<span>:</span>17</span><b>{step===-1?'행선지 미정':heading}</b><small>LAST TRAIN</small></header>
 <div className="rail-window">
 <div className="rail-land" role="img" aria-label={step===4?'새벽 해가 뜬 현재역':'젖은 플랫폼과 달빛 아래의 도시'} dangerouslySetInnerHTML={{__html:step===4?dawn:sky}}/>
 {step===1&&<><canvas width={840} height={300} ref={canvas} aria-hidden="true" onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);erase(true)}} onPointerMove={e=>{
 if(!e.buttons)return
 const bounds=e.currentTarget.getBoundingClientRect(),ctx=e.currentTarget.getContext('2d')
 if(ctx){ctx.globalCompositeOperation='destination-out';ctx.beginPath();ctx.arc((e.clientX-bounds.x)*840/bounds.width,(e.clientY-bounds.y)*300/bounds.height,47,0,Math.PI*2);ctx.fill()}
 }}/><span>{phrase}</span></>}
 {step===2&&<button className="rail-touch" onClick={()=>{touch(!touched);play('wind',.65,1.1)}} aria-pressed={touched}>{touched?'풍경을 천천히':'차창에 손 대기'}</button>}
 {step===4&&<strong>이번 역은 현재입니다.</strong>}
 </div>
 <div className="rail-bench">
 {souvenir>=0&&<svg viewBox="0 0 96 96" aria-label={reminders[souvenir]??'작은 가방'} role="img" dangerouslySetInnerHTML={{__html:souvenirs[souvenir]}}/>}
 {ticket>=0&&<span>{destinations[ticket]}</span>}
 </div>
 <section key={step}>
 {step===-1&&<><h2>행선지가 비어 있는 표 한 장이<br/>발밑에 놓여 있습니다.</h2><p>오늘 하루의 막차입니다. 어떤 객실도 그냥 지나칠 수 있어요.</p>
 <div><button aria-pressed={imaginary} onClick={()=>edit({imaginary:true})}>가벼운 가상 이야기</button><button aria-pressed={!imaginary} onClick={()=>edit({imaginary:false})}>나의 이야기</button></div>
 <button className="rail-pass" onClick={()=>go(0)}>02:17　개찰구에 표 넣기　→</button></>}
 {step===0&&<><h2>{imaginary?'작은 마을의 야간 우체부가 남긴 물건들입니다.':'오늘 기억하고 싶은 사물을 골라 주세요.'}</h2>
 <div>{reminders.map((r,i)=><button key={r} aria-pressed={object===i} onClick={()=>{edit({object:i});play('glass',i*.45-.45)}}><svg width="46" height="46" viewBox="0 0 96 96" aria-hidden="true" dangerouslySetInnerHTML={{__html:souvenirs[i]}}/>{r}</button>)}</div>
 {object>=0&&<><p>{stories[object]}</p><label>그때 <input aria-label="고마웠던 일" placeholder="한마디만 (선택)" maxLength={60} value={s.thanks} onChange={e=>edit({thanks:e.target.value})}/> 해주어서 고마웠어.</label>
 <button className="primary" onClick={()=>go(1)}>작은 불 켜기</button></>}</>}
 {step===1&&<><h2>김이 서린 창에 오래 남은 말 한 줄</h2>
 {phrases.map(p=><button key={p} aria-pressed={p===phrase} onClick={()=>edit({phrase:p})}>{p}</button>)}
 <label><input aria-label="차창에 쓰는 말" value={phrase} onChange={e=>edit({phrase:e.target.value})} maxLength={65} placeholder="직접 쓰거나 차창을 문질러 보세요"/></label>
 {erasing?<><p>지운 문장은 이후 편지와 결과에서 사라집니다.</p><button onClick={()=>erase(false)}>그대로 두기</button><button onClick={()=>go(2,true)}>지우기 확정</button></>:<>
 <button onClick={()=>erase(true)}>손으로 지우기</button><button className="primary" disabled={!phrase.trim()} onClick={()=>{play('paper');go(2)}}>작은 종이에 옮기기</button></>}</>}
 {step===2&&<><h2>역 대신 하루에 이름을 붙여 보세요.</h2>
 {memories.map(x=><button key={x} aria-pressed={s.memory===x} onClick={()=>edit({memory:x})}>{x}</button>)}
 <label><input maxLength={42} aria-label="하루의 이름" placeholder="직접 이름 붙이기" value={s.memory} onChange={e=>edit({memory:e.target.value})}/></label>
 <button className="primary" disabled={!s.memory.trim()} onClick={()=>go(3)}>옆자리에 놓기</button></>}
 {step===3&&round===0&&<><h2>빈 좌석에 언젠가의 표를 놓아 볼까요?</h2>
 {destinations.map((x,i)=><button key={x} aria-pressed={ticket===i} onClick={()=>{edit({ticket:i,publish:[]});play('paper')}}>{x}</button>)}
 <div>{gifts.map((x,i)=><button key={x} aria-pressed={s.to===i} onClick={()=>edit({to:i})}>{x}</button>)}</div>
 {publish&&<p>수신자는 공개하지 않습니다. 다음 장면에서 공개할 문장만 고릅니다.</p>}
 <button className="primary" disabled={ticket<0} onClick={()=>solo?go(4):submit({},s)}>{solo?'현재역으로':'새벽 역 준비'}</button></>}
 {round===1&&<><h2>두 좌석 사이에 펼쳐도 좋을 문장만 골라 주세요.</h2>
 <p>선택한 문장만 서로에게 보이고, 작품에 남길 수 있어요.</p>
 {ownLines.map((x,i)=><button key={i} aria-pressed={s.publish.includes(x)} onClick={()=>edit({publish:s.publish.includes(x)?s.publish.filter(y=>y!==x):[...s.publish,x]})}>{x}</button>)}
 <div><button onClick={()=>submit({words:[]},{})}>모두 비공개</button><button className="primary" disabled={!s.publish.length} onClick={()=>submit({words:s.publish},{})}>이 문장만 공개</button></div></>}
 {step>=0&&step<4&&!round&&<button onClick={()=>step===3&&!solo?submit({},changeCar(s,3,true)):go(step+1,true)}>그냥 지나치기</button>}
 {step===4&&<>{finalText.length?<div className="rail-letter">{finalText.map((x,i)=><p key={i}>{x}</p>)}</div>:<><p>표의 작은 구멍 사이로 하늘이 비칩니다.</p><div className="rail-holes"/></>}
 <button className="primary" onClick={()=>finish({ending:finalText.length?'새벽의 편지':'하늘이 비치는 표',lines:['02:17 출발 → 현재역 도착',...(solo?[reminders[object],destinations[ticket]].filter(Boolean):[])],words:finalText,art:ticketArt(finalText.length,object),ratio:1.55,question:'오늘의 끝에서 잠시 더 보고 싶은 풍경이 있나요?'})}>하차</button></>}
 </section></div>
}
