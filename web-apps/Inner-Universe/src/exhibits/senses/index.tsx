import {useEffect,useRef,useState,useMemo} from 'react'
import type {WorkProps} from '../../core/types'
import {initial,views,touch,sounds,elements,particles,frame,backdrop,type State} from './landscape'
import './style.css'
const titles=['창문','첫 번째 감각','거리의 조절','한 겹 더','정지된 오후']
const presets=views.map((_,land)=>backdrop({...initial,land},'ws'+land))
function Landscape({d,update,clock,still}:{d:State;update:(v:Partial<State>)=>void;clock:{current:number};still:boolean}){
 const el=useRef<HTMLCanvasElement>(null)
 useEffect(()=>{
 const ctx=el.current?.getContext('2d')
 if(!ctx)return
 let id=0,last=performance.now()
 function draw(t:number){
 if(!ctx)return
 if(!still&&d.speed&&d.time<0)id=requestAnimationFrame(draw)
 if(t-last<28&&t>last&&id)return
 if(!still)clock.current+=Math.min(t-last,100)*d.speed/50
 last=t
 ctx.clearRect(0,0,1280,720)
 ctx.globalAlpha=.78
 for(const {x,y,r,c,dx,dy} of particles(d,clock.current)){
 ctx.beginPath();ctx.strokeStyle=ctx.fillStyle=c;ctx.lineWidth=r;ctx.lineCap='round'
 if(dx){ctx.moveTo(x,y);ctx.lineTo(x+dx,y+dy);ctx.stroke()}else{ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}
 }
 }
 draw(last)
 return ()=>cancelAnimationFrame(id)
 },[d,still,clock])
 const art=useMemo(()=>d.time<0?'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">'+backdrop(d,'stage')+'</svg>':frame(d),[d])
 function act(e:React.PointerEvent<HTMLCanvasElement>){
 const b=e.currentTarget.getBoundingClientRect()
 const x=Math.round((e.clientX-b.left)*1280/b.width),y=Math.round((e.clientY-b.top)*720/b.height)
 update({points:[...d.points.slice(-34),[x,y]]})
 }
 return <div className={'bsField '+(d.time>=0?'bsFrozen':'')+(d.time>=0&&d.portrait?' bsPortrait':'')}>
 <div dangerouslySetInnerHTML={{__html:art}}/>
 {d.time<0&&<canvas ref={el} width="1280" height="720" style={{touchAction:d.s===1?'none':'pan-y'}} onPointerDown={e=>{if(d.s===1){e.currentTarget.setPointerCapture(e.pointerId);act(e)}}} onPointerMove={e=>{if(e.buttons&&d.s===1)act(e)}}/>}
 </div>
}
export default function Senses(p:WorkProps){
 const [d,set]=useState((p.draft as State)||{...initial,portrait:matchMedia('(orientation: portrait)').matches})
 const clock=useRef(d.time<0?0:d.time)
 const swipe=useRef(0)
 const {ambient,paused,sound}=p
 useEffect(()=>{p.remember(d);p.scene(d.s)},[d,p.remember,p.scene])
 useEffect(()=>{
 if(sound&&!paused&&d.s&&d.time<0)ambient?.(sounds[d.land],d.near/100,d.far/100)
 return ()=>ambient?.(sounds[d.land],0,0)
 },[ambient,sound,paused,d.s,d.land,d.near,d.far,d.time])
 function update(v:Partial<State>){set(prev=>({...prev,...v}));if(v.s!==undefined)p.play('chime',-.4,.42)}
 const ready=d.time>=0
 return <section className={'iu-senses bsStep'+d.s+(ready?' still':'')}>
 <header><small>BEYOND SENSES　·　0{d.s+1}</small><h2>{titles[d.s]}</h2></header>
 {d.s===0?<><p>지금 머물고 싶은 곳의 창을 열어 보세요.</p><div className="bsWindows">{views.map((v,land)=><button key={v} aria-pressed={d.land===land} onClick={()=>update({land})} onPointerDown={e=>{swipe.current=e.clientY}} onPointerUp={e=>{if(Math.abs(e.clientY-swipe.current)>45)update({s:1,land})}}>
 <svg viewBox="436 0 408 720" preserveAspectRatio="xMidYMid slice" dangerouslySetInnerHTML={{__html:presets[land]}}/><span>{v}</span></button>)}</div><p>{views[d.land]} · 창을 쓸거나 아래에서 열어 보세요.</p><button className="primary" onClick={()=>update({s:1})}>창 열기</button></>:<>
 <Landscape d={d} update={update} clock={clock} still={paused||p.reduced}/>
 <div className="bsConsole">
 {d.s===1&&<><p>{views[d.land]} · 풍경 위를 직접 만져 보세요.</p>
 <button onClick={()=>{p.play(sounds[d.land]);update({points:[[630,156],[660,284],[618,361],[d.points.at(-1)?.[0]===723?536:723,531]]})}}>{touch[d.land]}</button>
 <button className="primary" disabled={!d.points.length} onClick={()=>update({s:2})}>거리 조절하기</button></>}
 {d.s===2&&<>{(['near','far','brightness','speed'] as const).map((key,i)=><label key={key}>{['가까운 소리','먼 소리','하늘의 밝기','움직임 속도'][i]}　{d[key]}<input type="range" min="0" max="100" value={d[key]} onChange={e=>update({[key]:+e.target.value})}/></label>)}<button className="primary" onClick={()=>update({s:3})}>풍경 겹치기</button></>}
 {d.s===3&&<><p>다른 창에서 빛 한 겹을 빌릴까요?</p>{elements.map((v,i)=>d.land!==i&&<button key={v} aria-pressed={d.other===i} onClick={()=>update({other:i})}>{v}</button>)}<button aria-pressed={d.other===-1} onClick={()=>update({other:-1})}>섞지 않기</button><button className="primary" onClick={()=>update({s:4})}>순간 고르기</button></>}
 {d.s===4&&<><p>{ready?(d.other>=0?'두 장의 투명 필름이 포개집니다.':'한 겹의 여백에 고요가 스며듭니다.'):'이 순간을 한 장 남길까요?'}</p>
 {ready?<><button aria-pressed={!d.portrait} onClick={()=>update({portrait:false})}>가로</button><button aria-pressed={d.portrait} onClick={()=>update({portrait:true})}>세로</button><button onClick={()=>update({time:-1})}>계속 머물기</button><button className="primary" onClick={()=>p.finish({art:frame(d),wallpaper:true,ratio:d.portrait?9/16:16/9,ending:d.other<0?'한 겹의 여백':'포개진 두 필름',lines:[views[d.land]+(d.other<0?'':' · '+elements[d.other]),touch[d.land]],question:'이 순간에 다시 듣고 싶은 소리가 있나요?'})}>배경화면 만들기</button></>:<button className="primary" onClick={()=>update({time:clock.current})}>프레임 고정</button>}</>}
 </div></>}
 </section>
}
