import {useEffect,useState,useMemo,useRef} from 'react'
import type {WorkProps} from '../../core/types'
import {type State,type Bed,profiles,gardenArt,place,undo,history as advance,soils,weathers,seasons,meanings,species,bridges,safeBed,fresh,cols,rows,point} from './growth'
import './style.css'
type Share={bed:Bed|null;link:number}
function submitted(data:unknown[]):Share[]{
 return data.map(v=>{
  const d=v as Share
  return {bed:safeBed(d?.bed),link:Number.isInteger(d?.link)&&bridges[d.link]?d.link:-1}
 })
}
export default function Garden({count,round,history,draft,me,seed,reduced,paused,remember,scene,play,finish,submit}:WorkProps){
 const solo=count===1, pair=round===2,review=round===1
 const proposals=useMemo(()=>submitted(history[0]||[]),[history])
 const final=useMemo(()=>submitted(history[1]||[]),[history])
 const [s,set]=useState<State>(()=>{
   const saved=draft as State
   return solo&&safeBed(saved?.bed)&&Array.isArray(saved.past)?saved:{...fresh((seed+me*199)>>>0),step:pair?4:review?3:0}
 })
 const [link,setLink]=useState(-1)
 const [share,setShare]=useState(false)
 const {step,bed,kind,move,season}=s
 const before=useRef<Bed|null>(null)
 useEffect(()=>{scene(step);if(solo)remember(s)},[step,scene,remember,solo,s])
 const edit=(v:Partial<State>)=>set(old=>({...old,...v}))
 const change=(v:Partial<Bed>)=>set(advance(s,{...bed,...v}))
 const go=(n:number)=>{edit({step:n,move:-1});play('leaf')}
 const beds=useMemo(()=>pair?final.map(x=>x.bed):review?proposals.map(x=>x.bed):[bed],[bed,final,proposals,pair,review])
 const bridge=pair&&final.every(x=>x.bed&&x.link>=0&&x.link===final[0].link)
 const art=useMemo(()=>gardenArt(beds,season,bridge,solo&&step===4),[season,beds,bridge,solo,step])
 const elements=beds.flatMap(b=>b?.plants||[])
 const brush=(e:React.PointerEvent<HTMLDivElement>)=>{
  if(step!==0||!before.current)return
  const rect=e.currentTarget.getBoundingClientRect(), x=Math.max(0,Math.min(8,Math.round((e.clientX-rect.x)/rect.width*8))),y=Math.round((e.clientY-rect.y)/rect.height*356)
  set(old=>({...old,bed:{...old.bed,heights:old.bed.heights.map((height,i)=>i===x?Math.max(145,Math.min(218,y)):height)}}))
 }
 const choose=(col:number,row:number)=>{
  const plant=bed.plants.find(p=>p.col===col&&p.row===row)
  if(plant)edit({move:move===plant.id?-1:plant.id})
  else set(advance(s,place(bed,kind,col,row,move)))
  play('leaf',col*.32-.8)
 }
 const plot=(b:Bed)=>[soils[b.soil],weathers[b.weather],...b.plants.map(p=>species[p.kind])].join(' · ')
 return <div className={'bot-house '+(paused||reduced?'bot-still':'')}>
 <header><small>HERBARIUM　 /　0{step+1}</small><h2>{['흙 고르기','씨앗 상자','작은 날씨','길 놓기','계절 인화'][step]}</h2></header>
 <div className="bot-paper">
 <div className={'bot-view '+(step===0?'bot-draw':'')} onPointerDown={e=>{if(step===0){before.current=bed;e.currentTarget.setPointerCapture(e.pointerId);brush(e)}}} onPointerMove={brush} onLostPointerCapture={()=>{
  const prev=before.current
  before.current=null
  if(prev)set(old=>({...old,past:[...old.past.slice(-29),prev]}))
 }}>
 <div className="bot-land" role="img" aria-label={beds.map(b=>b?plot(b):'비공개 경계').join(' / ')} dangerouslySetInnerHTML={{__html:art}}/>
 {step===1&&Array.from({length:cols*rows},(_,i)=>{
  const col=i%cols,row=Math.floor(i/cols)
  const [x,y]=point(bed,{kind,col,row,id:i})
  const p=bed.plants.find(p=>p.col===col&&p.row===row)
  return <button key={i} className="bot-place" style={{left:x/6+'%',top:Math.min(88,y/3.56)+'%'}} aria-label={row+1+'행 '+(col+1)+'열 '+(p?species[p.kind]:'심기')} aria-pressed={p?.id===move} onClick={()=>choose(col,row)}>{p?'●':'+'}</button>
 })}
 </div>
 {step===4&&<div className="bot-caption">{seasons[season]}　 /　{bridge?bridges[final[0].link]:pair?'개울을 곁에 둔 두 정원':elements.length?'나의 식물도감':'비워 둔 땅의 새벽빛'}</div>}
 </div>
 <section>
 {step===0&&<><p>하늘빛을 고르고, 붓으로 흙 위를 쓸거나 지형을 고르세요.</p>
 {soils.map((x,i)=><button key={x} aria-pressed={i===bed.soil} onClick={()=>change({soil:i})}>{x}</button>)}
 <div>{['언덕','골짜기','물결'].map((x,i)=><button key={x} aria-pressed={profiles[i].join()===bed.heights.join()} onClick={()=>change({heights:profiles[i]})}>{x}</button>)}</div>
 <button className="primary" onClick={()=>go(1)}>씨앗 꺼내기</button></>}
 {step===1&&<><p>{move>=0?'옮길 빈자리를 누르거나 같은 자리를 눌러 취소하세요.':meanings[kind]+' · 빈자리에 심고 다시 눌러 옮겨 보세요.'}</p>
 {species.map((x,i)=><button key={x} aria-pressed={kind===i} onClick={()=>edit({kind:i,move:-1})}>{x}</button>)}
 <div>{move>=0&&<button onClick={()=>change({plants:bed.plants.filter(p=>p.id!==move),path:bed.path.filter(x=>x!==move)})}>선택한 사물 빼기</button>}
 <button className="primary" onClick={()=>go(2)}>{bed.plants.length?'하늘 살피기':'비워 두기'}</button></div></>}
 {step===2&&<><p>{['해를 향해 가지가 기웁니다.','빗방울이 꽃잎을 펼칩니다.','바람이 작은 씨앗을 흩어 놓습니다.'][bed.weather]}</p>
 {weathers.map((w,i)=><button key={w} aria-pressed={bed.weather===i} onClick={()=>{change({weather:i});play(['leaf','rain','wind'][i],.3,1.1)}}>{w}</button>)}
 <div><button onClick={()=>go(1)}>다시 배치하기</button><button className="primary" onClick={()=>go(3)}>날씨 남기기</button></div></>}
 {step===3&&!review&&<>
 <p>{bed.plants.length>1?'두 요소를 고르면 그 사이에 징검돌이 놓입니다.':'사물이 두 개 이상이면 징검돌을 놓을 수 있어요.'}</p>
 {bed.plants.map(p=><button key={p.id} aria-pressed={bed.path.includes(p.id)} onClick={()=>change({path:bed.path.includes(p.id)?bed.path.filter(i=>i!==p.id):[...bed.path.slice(-1),p.id]})}>{species[p.kind]} · {p.row+1}행 {p.col+1}열</button>)}
 {!solo&&<><p>함께 볼 정원을 고르세요. 공개하지 않으면 종이 여백으로 남습니다.</p><button aria-pressed={share} onClick={()=>setShare(!share)}>내 정원 공개</button></>}
 <div><button onClick={()=>go(1)}>다시 배치하기</button><button className="primary" onClick={()=>solo?go(4):submit({bed:share?bed:null,link:-1})}>{solo?'정원 인화실':share?'개울에 나란히 놓기':'비공개로 두기'}</button></div></>}
 {review&&<><p>두 정원을 공개하고 같은 기억을 놓으면 다리가 이어집니다. 선택은 합의할 때만 그림에 남아요.</p>
 {proposals.every(x=>x.bed)&&bridges.map((x,i)=><button key={x} aria-pressed={link===i} onClick={()=>setLink(link===i?-1:i)}>{x}</button>)}
 <div>{proposals[me].bed&&<button onClick={()=>submit({bed:null,link:-1})}>내 정원 공개 철회</button>}
 <button className="primary" onClick={()=>submit({bed:proposals[me].bed,link})}>{link===-1?'개울 그대로':'이 기억 놓기'}</button></div></>}
 {step===4&&<><p>{['꽃가루가 종이 위로 흩어집니다.','짙은 그늘이 한 뼘 자랍니다.','잎이 구릿빛으로 물듭니다.','가지의 가는 선이 드러납니다.'][season]}</p>
 {seasons.map((x,i)=><button key={x} aria-pressed={season===i} onClick={()=>{edit({season:i});play('leaf')}}>{x}</button>)}
 <div>{solo&&<button onClick={()=>go(3)}>길 고치기</button>}<button className="primary" onClick={()=>finish({ending:bridge?'기억을 잇는 다리':pair?'개울 옆 두 정원':!elements.length?'비워 둔 땅의 새벽빛':elements.length===1?'작은 화분':'한 뼘의 숲',art,ratio:pair?1.8:1.3,lines:[seasons[season]+'의 식물도감',...beds.flatMap(b=>b?[plot(b)]:[]),bridge?bridges[final[0].link]:''].filter(Boolean),question:'다음 계절에는 어느 자리에서 머물고 싶나요?'})}>이 계절 인화하기</button></div></>}
 {step<4&&!review&&s.past.length>0&&<button onClick={()=>set(undo(s))}>실행 취소</button>}
 </section></div>
}
