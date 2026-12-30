import {useEffect,useState} from 'react'
import type {WorkProps} from '../../core/types'
import {events,replies,studios,first,costs,slots,speech,souvenirs,order,room,postcard} from './worlds'
import './style.css'
const start={s:0,event:0,hope:'',center:0,focus:0,marks:[-1,-1,-1],gift:0,from:1,action:'',fiction:false,season:0}
const chapters=['도착한 제안','세 개의 답장','세 달 뒤','일 년 뒤의 식탁','현재의 창문']
export default function Parallel(p:WorkProps){
 const [d,set]=useState((p.draft as typeof start)||start)
 useEffect(()=>{p.remember(d);p.scene(d.s)},[d,p.remember,p.scene])
 function change(v:Partial<typeof start>){set(prev=>({...prev,...v}));if(v.s!==undefined)p.play('paper')}
 function end(stay:boolean){
 p.finish({art:postcard(d.center,d.marks,d.gift),ratio:1.42,ending:stay?'여기, 잠시 머물기':souvenirs[d.gift]+'의 시작',lines:[events[d.event]+' · '+replies[d.center],...order(d.center).map(i=>studios[i]+' / '+slots[i][d.marks[i]]+' → '+slots[i][1-d.marks[i]]+' · 다음으로'),studios[d.from]+'에서 건넨 '+souvenirs[d.gift]],words:[d.hope,stay?'':d.action].filter(Boolean),question:'지금의 나는 어떤 시간을 지키고 싶은가요?'})
 }
 return <section className="iu-parallel">
 <header><small>PARALLEL ME　·　허구의 평행 이야기</small><h2>{chapters[d.s]}</h2></header>
 <div className="pmTriptych">{order(d.center).map(i=><div key={i} className={d.focus===i?'pmLit':''}>
 <div dangerouslySetInnerHTML={{__html:room(i,d.season,d.marks[i])}}/>
 {d.s===2?<button aria-pressed={d.focus===i} onClick={()=>change({focus:i})}>{'ABC'[i]} {studios[i]} {d.marks[i]>=0?'◆':''}</button>:<strong>{'ABC'[i]} · {studios[i]}</strong>}
 {d.s>=1&&d.s<=3&&<p>{d.s===3?speech[i][d.marks[i]]:first[d.event][i]}</p>}</div>)}</div>
 <div className="pmDesk">
 {d.s===0&&<><p>오늘까지 답을 달라는 편지가 도착했습니다.</p><label><input type="checkbox" checked={d.fiction} onChange={e=>change({fiction:e.target.checked})}/> 가상 인물 ‘솔’로 읽기</label>
 <input placeholder="기대하는 한 단어 · 선택" value={d.hope} maxLength={42} onChange={e=>change({hope:e.target.value})}/><div>{events.map((v,i)=><button key={v} onClick={()=>change({s:1,event:i})}>{v}</button>)}</div></>}
 {d.s===1&&<><p>{d.fiction?'솔':'나'}에게 온 제안, {events[d.event]}. 가운데 창에 놓을 답장을 고르세요.</p>
 {replies.map((v,i)=><button key={v} onClick={()=>change({center:i,focus:i,s:2,season:1})}>{v}</button>)}</>}
 {d.s===2&&<><label>시간 손잡이　{['봄','여름','가을','겨울'][d.season]} <input type="range" min="0" max="3" value={d.season} onChange={e=>change({season:+e.target.value})}/></label>
 <p>세 창을 눌러 지키고 싶은 약속에 표식을 남기세요.</p><strong>{studios[d.focus]} · {costs[d.focus]}</strong><div>{slots[d.focus].map((v,j)=><button key={v} aria-pressed={d.marks[d.focus]===j} onClick={()=>{change({marks:d.marks.map((n,k)=>k===d.focus?j:n)});p.play('chime',d.focus-.9)}}>{v}</button>)}</div>
 {d.marks[d.focus]>=0&&<p>{slots[d.focus][1-d.marks[d.focus]]} · 다음으로 옮겼습니다.</p>}
 <button className="primary" disabled={d.marks.includes(-1)} onClick={()=>change({s:3,focus:d.center,season:3})}>세 사람이 만나는 식탁</button></>}
 {d.s===3&&<><p>{d.hope&&'“'+d.hope+'”을 떠올리며, '}{studios[d.center]}에 무엇을 가져올까요?</p>{[0,1,2].filter(i=>i!==d.center).map(i=><div key={i}>{studios[i]}에서　{souvenirs.map((v,j)=><button key={j} onClick={()=>change({s:4,gift:j,from:i,season:0})}>{v}</button>)}</div>)}</>}
 {d.s===4&&<><p>{studios[d.from]}에서 건너온 {souvenirs[d.gift]}. 이번 주에 그중 어떤 한 조각을 살아볼까요?</p><input placeholder={['한 시간 비워 두기','차 한 잔 제안하기','낯선 길로 산책하기'][d.gift]} maxLength={140} value={d.action} onChange={e=>change({action:e.target.value})}/><button disabled={!d.action.trim()} className="primary" onClick={()=>end(false)}>현재에게 편지 쓰기</button><button onClick={()=>end(true)}>그대로 머물기</button></>}
 </div></section>
}
