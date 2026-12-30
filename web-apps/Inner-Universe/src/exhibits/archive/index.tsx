import {useEffect,useState} from 'react'
import type {WorkProps} from '../../core/types'
import {glass,groups,colors,names,textures,homes,modes,type Mix} from './glass'
import './style.css'
const times=['오늘 아침','오래전 어느 오후','방금 전','가상 기억']
const titles=['도착한 빈 병','색을 고르는 손','섞이지 않는 층','보관인의 질문','새벽의 서가']
type State=Mix & {s:number;note:string;erase:boolean;title:string}
const start:State={s:0,note:'',time:0,selected:[],strength:names.map(()=>52),mode:1,color:'#f395bb',texture:0,home:[0,0],erase:true,title:''}
export default function Archive(p:WorkProps){
 const [d,set]=useState((p.draft as State)||start)
 const [tilt,move]=useState(0)
 useEffect(()=>{p.remember(d);p.scene(d.s)},[d,p.remember,p.scene])
 function change(patch:Partial<State>){set(prev=>({...prev,...patch}))}
 function go(s:number){p.play('glass',0,.47);change({s})}
 const color=(v:number)=>colors[v]||d.color
 const label=(v:number)=>names[v]+' · '+textures[v===6?d.texture:v]
 const bottles=groups(d)
 const sent=bottles.some((_,k)=>d.home[k]===2)
 const all=bottles.every((_,k)=>d.home[k]===2)
 return <section className="iu-archive">
 <div className="avTable" onPointerMove={e=>{if(e.buttons&&!p.reduced)move(Math.max(-9,Math.min(9,e.movementX*2)))}} onPointerLeave={()=>move(0)} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);p.play('glass',.2,.5)}} onPointerUp={()=>move(0)}>
 <div style={{transform:'rotate('+tilt+'deg)'}} dangerouslySetInnerHTML={{__html:glass(d,d.s===4)}}/>
 <span>ARCHIVE　／　{d.s===4?d.title||'무제':times[d.time]}</span>
 </div>
 <div className="avTools">
 <small>기록 보관소　·　0{d.s+1} / 05</small><h2>{titles[d.s]}</h2>
 {d.s===0&&<><p>오늘을 병에 담는다면 어느 순간부터 시작할까요?</p><input placeholder="짧은 사연 · 선택" aria-label="짧은 사연" maxLength={180} value={d.note} onChange={e=>change({note:e.target.value})}/>{times.map((t,n)=><button key={t} onClick={()=>{change({time:n});go(1)}}>{t}</button>)}</>}
 {d.s===1&&<><p>최대 세 가지의 빛을 골라 농도를 조절해 보세요.</p>
 {names.map((v,n)=>{const on=d.selected.includes(n);return <button key={v} disabled={!on&&d.selected.length>=3} aria-pressed={on} onClick={()=>{p.play('water');change({selected:on?d.selected.filter(i=>i!==n):[...d.selected,n]})}}><i style={{background:color(n)}}/>{v}</button>})}
 {d.selected.map(v=><label key={v}>{label(v)}　{d.strength[v]}<input type="range" min="1" max="100" style={{accentColor:color(v)}} value={d.strength[v]} onChange={e=>change({strength:d.strength.map((a,i)=>i===v?Number(e.target.value):a)})}/></label>)}
 {d.selected.includes(6)&&<div><input type="color" aria-label="나만의 색" value={d.color} onChange={e=>change({color:e.target.value})}/><select aria-label="나만의 질감" value={d.texture} onChange={e=>change({texture:+e.target.value})}>{textures.map((v,i)=><option key={v} value={i}>{v}</option>)}</select></div>}
 <div><button className="primary" disabled={!d.selected.length} onClick={()=>go(2)}>빛 담기</button></div></>}
 {d.s===2&&<><p>한순간에 두 마음이 있어도 괜찮습니다.</p><p>병을 쓸어 물결을 흔들거나 놓는 방법을 바꿔 보세요.</p>{modes.map((v,i)=><button key={v} aria-pressed={i===d.mode} onClick={()=>{change({mode:i,home:[0,0]});p.play('glass')}}>{v}</button>)}
 <div><button onClick={()=>go(1)}>색 다시 고르기</button><button className="primary" onClick={()=>go(3)}>병에 마개 끼우기</button></div></>}
 {d.s===3&&<>{bottles.map((g,k)=><fieldset key={k}><legend>{k+1} · {g.map(i=>names[i]).join(' + ')}</legend>{homes.map((v,j)=><button key={v} aria-pressed={d.home[k]===j} onClick={()=>change({home:d.home.map((a,n)=>n===k?j:a)})}>{v}</button>)}</fieldset>)}
 {sent&&d.note&&<label><input type="checkbox" checked={d.erase} onChange={e=>change({erase:e.target.checked})}/> 확정할 때 사연도 지우기 · 지우면 복구할 수 없어요.</label>}
 <button onClick={()=>go(2)}>배치 되돌리기</button><button className="primary" onClick={()=>{change({note:sent&&d.erase?'':d.note});go(4)}}>행방 확정</button></>}
 {d.s===4&&<><p>{all?'빈 선반 아래 물빛만 남았습니다.':d.home.includes(1)?'창을 통과한 그림자가 바닥에 번집니다.':'선반 위에 새벽빛이 앉았습니다.'}</p><label>오늘의 빛에 이름을 붙여 주세요.<input placeholder="비워두면 무제" value={d.title} onChange={e=>change({title:e.target.value})} maxLength={54}/></label>
 <button className="primary" onClick={()=>p.finish({art:glass(d,true),ending:all?'흘러간 물빛':d.home.includes(1)?'창가의 유리빛':'새벽의 서가',lines:[times[d.time]+' · '+modes[d.mode],...bottles.map((g,k)=>g.map(i=>label(i)+' '+d.strength[i]).join(' + ')+' / '+homes[d.home[k]])],words:[d.title.trim()||'무제',d.note].filter(Boolean),ratio:1,question:'이 빛을 어디에서 다시 만나고 싶나요?'})}>색채 표본 인화</button></>}
 </div></section>
}
