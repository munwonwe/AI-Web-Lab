import {useEffect,useState} from 'react'
import type {WorkProps} from '../../core/types'
import {values,routes,fares,objects,turns,stations,revise,endAt,difference,type Path} from './story'
import {film,map} from './film'
import './style.css'
type Draft=Path & {step:number;why:string;answer:string}
const initial:Draft={step:0,route:[],old:[],picks:[],why:'',answer:''}
const question='다시 선택해도 가지고 가고 싶은 한 가지는?'
const panels=['세 장의 승차권','첫 비용','뜻밖의 연락','한 번의 되감기','도착한 곳']
function receipt(p:Path) {
 const result=endAt(p.route)
 return ['처음 찍은 표 · '+p.picks.join(' · '),stations(p.route).join(' → '),'지킨 것 · '+result[2]+' / 미룬 것 · '+result[3]]
}
export default function Crossroads({draft,round,me,count,submit,history,finish,scene,play,remember,reduced}:WorkProps){
 const [d,set]=useState<Draft>((draft as Draft)||initial)
 const {picks,route,old,why,answer}=d
 const multi=count>1, joint=round===2
 const paths=joint?(history[1] as {_mutual:(Path|null)[]}[]).map(e=>e._mutual[0]).filter((v):v is Path=>!!v):[d]
 const approved=(history[0]?.[0] as {_vote:boolean}|undefined)?._vote
 const step=joint?4:d.step
 const index=route[0]*2+route[1]
 const end=endAt(route)
 const ending=joint?(paths.length===2?difference(paths[0].route,paths[1].route):'접어 둔 두 장의 표'):end?.[0]
 const art=map(paths)
 useEffect(()=>scene(step),[scene,step])
 useEffect(()=>{if(!multi)remember(d)},[d,remember,multi])
 function update(p:Partial<Draft>){set({...d,...p});play('gear')}
 function board(n:number){play('train',n*.7-.7,.65);set({...d,route:[...route,n],step:step===2&&old.length?4:step+1})}
 function save(){finish({ending,art,ratio:1.52,lines:paths.flatMap((p,k)=>receipt(p).map((s,i)=>multi&&i===0?(k?'B':'A')+'의 '+s:s)),words:multi?[]:[why,answer].filter(Boolean),question})}
 return <div className={'ic-film '+(reduced?'ic-still':'')}>
 <div className="ic-strip" key={route.join('')+'-'+step} role="img" aria-label={step<3?'붉은 신호 아래 갈라지는 선로':'지나온 선로와 점선으로 표시된 이전 길'} dangerouslySetInnerHTML={{__html:step<3?film(route,step):art}}/>
 <div className="ic-controls">
 <div className="ic-ticket">
 <small>ONE WAY　/　0{step+1}　{multi&&!joint&&(me?'B':'A')+'의 차례'}</small>
 <h2>{panels[step]}</h2>
 {!joint&&<><p>가상의 오후　{picks.join(' · ')}</p><p>{stations(route).join('　→　')}</p></>}
 {!!old.length&&!joint&&<small>점선　{stations(old).join(' → ')}</small>}</div>
 <div className="ic-event">
 {step===0?<><h3>“다른 도시에서 3년을 지내면 보수가 두 배가 됩니다.”</h3><p>지키고 싶은 두 가지를 표에 찍으세요.</p>
 <div>{values.map(v=><button className="ic-punch" key={v} disabled={picks.length===2&&!picks.includes(v)} aria-pressed={picks.includes(v)} onClick={()=>update({picks:picks.includes(v)?picks.filter(k=>k!==v):[...picks,v]})}>{v}</button>)}</div>
 {picks.length===2&&routes.map((s,j)=><button className="ic-switch" key={s} disabled={old[0]===j} onClick={()=>board(j)}>{s}</button>)}</>:
 step===1?<><h3>{['보증금과 첫 귀향 비용을 동시에 내기는 어렵습니다.','남은 저녁은 매주 하루뿐입니다.','조건이 정해지기까지 한 달의 공백이 생겼습니다.'][route[0]]}</h3>
 {fares.slice(route[0]*2,route[0]*2+2).map((s,j)=><button className="ic-switch" key={s} onClick={()=>board(j)}>{s}</button>)}</>:
 step===2?<><small>객실에 놓인 {objects[index]}</small><h3>{turns[index].call}</h3>{turns[index].options.map((s,j)=><button className="ic-switch" key={s} onClick={()=>board(j)}>{s}</button>)}</>:
 step===3?<><h3>분기기를 한 번만 되돌릴 수 있습니다.</h3>
 {stations(route).map((s,j)=><button key={s} onClick={()=>{const p=revise(d,j);if(j>0)p.route.push(1-route[j]);update({...p,step:j===0?0:j===1?2:4,why:'',answer:''})}}>{j+1}번 역 바꾸기</button>)}
 <label>이 길을 고른 이유<input maxLength={120} value={why} placeholder="한 줄 남기기 · 선택" onChange={e=>set({...d,why:e.target.value})}/></label>
 <button className="primary" onClick={()=>update({step:4})}>지금 선로 유지</button></>:
 joint?<><h3>{ending}</h3>{paths.map((p,j)=><p key={j}>{j?'B':'A'}　{receipt(p).join(' / ')}</p>)}<button className="primary" onClick={save}>두 장의 표 인쇄하기</button></>:
 <><h3>{end[0]}　·　{end[1]}</h3>
 <p>지킨 것　{end[2]}<br/>미룬 것　{end[3]}</p>
 {round===0?<><label>{question}<input value={answer} placeholder="나만 읽는 답 · 선택" maxLength={100} onChange={e=>set({...d,answer:e.target.value})}/></label>
 {multi?<><p>글은 나만 읽고, 두 사람 모두 허용할 때 선택한 가치와 노선만 공유합니다.</p><button onClick={()=>submit({_vote:false},d)}>내 표 접어두기</button><button className="primary" onClick={()=>submit({_vote:true},d)}>노선 비교에 동의</button></>:<button className="primary" onClick={save}>선택 영수증 받기</button>}</>:
 <><p>{approved?'두 분 모두 비교를 선택했어요. 표에 찍은 가치와 노선을 공개하고 함께 소장할까요?':'노선은 각자의 표에 남습니다.'}</p>
 <button onClick={()=>submit({_mutual:[null]})}>{approved?'공개 철회':'내 표 닫기'}</button>{approved&&<button className="primary" onClick={()=>submit({_mutual:[{route,old:[],picks}]})}>두 노선 겹치기</button>}</>}</>}
 </div></div></div>
}
