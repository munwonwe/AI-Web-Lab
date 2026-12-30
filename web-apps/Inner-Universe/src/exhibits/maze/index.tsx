import { useEffect,useState,lazy,Suspense } from 'react'
import type { WorkProps } from '../../core/types'
import { chart,doors,objects,routes,glow,nodes,type Way } from './map'
import './style.css'
const Stairs=lazy(()=>import('./Stairs'))
const phrases=['잘해야 한다','어긋나면 안 된다','내 속도로 가고 싶다','직접 쓰기']
const rooms=['익숙한 부엌에서 찻잔의 김이 올라옵니다.','등불이 공중에 걸린 계단을 깨웁니다.','거울 너머 그림자가 반대쪽으로 걸어갑니다.']
const titles=['문지기 없는 입구','한 칸짜리 주머니','두 방향의 발자국','기대의 벽','출구가 된 거울']
const passages=['서랍 밑 메모에 “다시 와도 돼”라고 적혀 있습니다.','공책의 선이 돌 틈으로 이어져 길이 됩니다.','손전등이 벽에 잠들어 있던 새들의 날개를 비춥니다.','두 손을 높이 뻗자 창문 너머로 아침 바람이 듭니다.']
type State=Way & {s:number;old?:Way;edit:keyof Way|null;opened:boolean;phrase:number;own:string;wall:string;turned:boolean;note:string;ink:number[][]}
const init:State={door:0,item:0,path:-1,s:0,edit:null,opened:false,phrase:2,own:'',wall:'',turned:false,note:'',ink:[]}
function Portal({d}: {d:State}){
 const color=glow[d.door]
 return <svg viewBox="0 0 720 550" role="img" aria-label="푸른 석재 회랑을 지나 문틈으로 번지는 빛과 붉은 실">
 <defs>
 <linearGradient id="mzfloor" x2="0" y2="1"><stop stopColor={color}/><stop offset="1" stopColor="#1a253e" stopOpacity="0"/></linearGradient>
 <radialGradient id="mzsky"><stop stopColor={color}/><stop offset="1" stopColor="#213248"/></radialGradient>
 </defs>
 <rect width="720" height="550" fill="url(#mzsky)"/>
 {[0,1,2,3].map(i=><g key={i} transform={'translate(360 310) scale('+(1-i*.16)+') translate(-360 -310)'}>
 <path fill={['#091325','#13223a','#253c55','#395573'][i]} stroke="#8495a4" fillRule="evenodd" d="M0 0H720V490H0ZM78 490V280a282 282 0 0 1 564 0V490Z"/>
 {Array.from({length:11},(_,j)=><path key={j} d="M360 -1v-150" stroke="#6e8095" transform={'rotate('+(j-5)*16+' 360 280)'}/>)}
 </g>)}
 <path d="M220 550L306 370H414L500 550" fill="url(#mzfloor)" opacity=".62"/>
 {Array.from({length:10},(_,i)=><path key={i} d={'M0 '+(395+i*i*2)+'h720'} stroke="#a7bfc7" opacity=".25"/>)}
 {[0,1,2].map(i=><g transform={'translate('+(200+i*160)+' 0)'} key={i} opacity={d.s&&d.door!==i?.28:1}>
 <path d="M-58 386V242a58 58 0 1 1 116 0V386Z" fill={glow[i]} stroke="#071527" strokeWidth="14"/>
 <path d="M-57 386V242a54 57 0 1 1 108 0V382Z" fill={['#6a392a','#07111f','#769aa5'][i]} opacity={d.s?.25:1}/>
 <path d="M-47 373V242a45 47 0 1 1 90 0V373Z" fill="none" stroke={glow[i]} opacity=".44"/>
 {i===0?[0,1,2,3,4,5].map(n=><path key={n} d={'M'+(n*16-44)+' 216v165'} stroke="#301e25" opacity=".6"/>):i===1?<path d="M-34 346h18v-18h18v-18h18v-18h18" stroke="#c8dfef" fill="none"/>:<path d="M-40 330l80-90m-60 100l58-64" stroke="#d9f2ff" strokeWidth="7"/>}
 <circle cx="37" cy="308" r="5" fill="#ffe2af"/>
 {d.s>0&&d.door===i&&(i===0?<g fill="#fff5df"><path d="M-26 304h49q0 30-25 30t-24-30"/><path d="M-10 300q-13-13 0-25t0-25" fill="none" stroke="#fff" strokeWidth="4"/></g>:i===2?<g fill="#243343"><circle cy="282" r="14"/><path d="M-34 367Q-30 230 33 367Z"/></g>:<circle cy="254" r="24" fill="#fcf9dc"/>)}
 </g>)}
 <path d={'M120 565Q545 432 276 453T'+(200+160*d.door)+' 385'} stroke="#ff5545" fill="none" strokeWidth="5"/>
 {d.s===1&&<g className="mzArrive">
 <path d="M143 368H577L692 523H28Z" fill="#4f302a" stroke="#e8af6e" strokeWidth="6"/>
 {Array.from({length:6},(_,i)=><path key={i} d={'M'+(142+72*i)+' 373L'+(32+i*109)+' 522'} stroke="#9c6751"/>)}
 <g transform="translate(195 422) rotate(24)" stroke="#ffce70" strokeWidth="9" fill="none"><circle r="21"/><path d="M22 0H83M65 0V16M79 0V12"/></g>
 <path d="M327 404L427 394L410 466L311 481Z" fill="#cf9b59" stroke="#f8e5c6" strokeWidth="5"/>
 <path d="M345 401L328 476" stroke="#a92c2a" strokeWidth="5"/>
 <path d="M484 447L540 403L570 426L518 478Z" fill="#263747" stroke="#9ebac6" strokeWidth="4"/>
 <ellipse cx="492" cy="461" rx="29" ry="15" transform="rotate(39 492 461)" fill="#fff9c5"/>
 </g>}
 {d.s===2&&!d.opened&&<g fill="#d8c49f">{Array.from({length:10},(_,j)=><ellipse key={j} cx={390+j*18} cy={515-13*j+j%2*14} rx={11-j*.6} ry={22-j} transform={'rotate(42 '+(390+j*18)+' '+(515-13*j+j%2*14)+')'}/>)}</g>}
 {d.opened&&d.item===0&&<g transform="translate(360 297) rotate(6)" fill="#eed7b2" className="mzArrive"><rect x="-92" y="-64" width="184" height="128"/><path d="M-70-25H65M-70 0H30M-70 25H50" stroke="#77543d" strokeWidth="5"/></g>}
 {d.opened&&d.item===1&&<g transform="translate(210 220)"><rect width="300" height="170" fill="#eed7b2"/><polyline points={d.ink.length?d.ink.map(pt=>pt.join(',')).join(' '):'0,120 160,90 105,40 300,10'} fill="none" stroke="#a72d21" strokeWidth="4"/></g>}
 {d.opened&&d.item===2&&[0,1,2,3,4].map(n=><path key={n} transform={'translate('+(255+n*48)+' '+(146+Math.sin(n)*25)+')'} d="M-21-9Q0-8 0 7Q9-13 25-10Q9 0 0 15Z" fill="#ffdfab"/>)}
 {d.opened&&d.item===3&&<path d="M273 128h174v217H273zM360 128v217M273 228h174" fill="url(#mzfloor)" stroke="#ffe8ba" strokeWidth="7"/>}
 {d.s===3&&<g className="mzArrive"><rect x="115" y="178" width="490" height="243" fill="#243349" stroke="#958278" strokeWidth="4"/>
 {Array.from({length:4},(_,i)=><path key={i} d={'M115 '+(226+i*49)+'H605M'+(165+i*112)+' 178V421'} stroke="#627c8a" strokeWidth="3"/>)}
 <path d="M100 218Q320 285 620 205" stroke="#ff5048" strokeWidth="5" fill="none"/>
 {phrases.map((q,i)=><g key={q} transform={'translate('+(162+i*108)+' 232) rotate('+(i*4-6)+')'}><rect width="83" height="122" fill={d.phrase===i?'#ffdfa6':'#ab8968'}/><path d="M16 33H65M16 50H59M16 67H68M16 84H40" stroke="#784737" strokeWidth="3"/><circle cx="41" cy="9" r="5" fill="#c73435"/></g>)}</g>}
 {d.s===4&&<g className="mzArrive"><ellipse cx="360" cy="288" rx="142" ry="197" fill="#83a6be" fillOpacity=".72" stroke="#f5ce90" strokeWidth="14"/><path d="M242 296L428 129M278 326L472 149" stroke="#e5f7fa" opacity=".6" strokeWidth="13"/><path d="M348 486V533M272 531H449" stroke="#e7bd81" strokeWidth="12"/></g>}
 </svg>
}
export default function Maze(p:WorkProps){
 const [d,set]=useState((p.draft as State)||init)
 function patch(values:Partial<State>){set(prev=>({...prev,...values}))}
 useEffect(()=>{p.remember(d);p.scene(d.s)},[d,p.remember,p.scene])
 const phrase=d.phrase===3?d.own.trim():phrases[d.phrase]
 const way={door:d.door,item:d.item,path:d.path}
 const choose=(key:keyof Way,n:number)=>{
  p.play('foot',(n-1)*.4,.45+.22*n)
  if(d.edit)patch({[key]:n,edit:null,old:d.old||way,ink:key==='item'?[]:d.ink})
  else patch({[key]:n,s:key==='door'?1:2})
 }
 function buttons(names:string[],key:keyof Way){return names.map((name,n)=><button key={name} disabled={!!d.edit&&way[key]===n} aria-pressed={d.path===n&&key==='path'} onClick={()=>choose(key,n)}>{name}</button>)}
 const fork=['사람들의 낮은 속삭임이 곁을 스칩니다.',rooms[d.door],'위에서 내려다본 지도가 펼쳐집니다.'][d.path]
 return <section className="iu-maze">
 <div className="mzView">
 {d.turned||d.path===2&&d.s===2&&!d.opened?<div className="mzMap" dangerouslySetInnerHTML={{__html:chart(way,d.old)}}/>:<><Portal d={d}/>{!p.paused&&<Suspense fallback={null}><Stairs scene={d.s} reduced={p.reduced}/></Suspense>}</>}
 {d.s===0&&doors.map((v,i)=><button key={v} className="mzHotspot" aria-label={v+' 선택'} style={{left:(20+i*22.22)+'%'}} onClick={()=>choose('door',i)}/>)}
 {d.s===1&&objects.slice(0,3).map((v,i)=><button key={v} className="mzHotspot object" aria-label={v+' 담기'} style={{left:(20+i*22.22)+'%'}} onClick={()=>choose('item',i)}/>)}
 {d.s===2&&d.item===1&&!d.opened&&d.path>=0&&<svg className="mzInk" viewBox="0 0 300 170" onPointerMove={e=>{if(!e.buttons)return;const b=e.currentTarget.getBoundingClientRect();patch({ink:[...d.ink.slice(-255),[(e.clientX-b.left)*300/b.width,(e.clientY-b.top)*170/b.height]]})}}><polyline points={d.ink.map(i=>i.join(',')).join(' ')} stroke="#af4036" strokeWidth="3" fill="none"/></svg>}
 </div>
 <div className="mzPanel" key={d.s}>
 <small>LABYRINTH OF MIND　/　0{d.s+1}</small><h2>{titles[d.s]}</h2>
 {d.s===0&&<><p>세 개의 문이 서로 다른 쪽에서 당신을 비춥니다.</p>{buttons(['나무문 밀기','검은 문에 등불 비추기','거울문 닦기'],'door')}</>}
 {d.s===1&&<><p>{rooms[d.door]}</p><p>탁자에서 하나만 가져갈 수 있습니다.</p>{buttons(objects,'item')}</>}
 {d.s===2&&<><p>모두가 오른쪽으로 갔습니다. 왼쪽에는 당신이 남긴 실이 있습니다.</p>
 {!d.opened&&buttons(routes,'path')}{d.path>=0&&<><p>{fork}</p>
 {!d.opened?<>{d.item===1&&<p>공책 위에 길을 그리거나 첫 선을 맡겨 보세요.</p>}<button className="primary" onClick={()=>{p.play('foot',.2,1.2);patch({opened:true})}}>{['열쇠로 서랍 열기','공책에 길 내기','손전등 켜기','두 손으로 창문 열기'][d.item]}</button></>:<><p>{passages[d.item]}</p><button className="primary" onClick={()=>patch({s:3})}>벽 너머로 실 잇기</button></>}</>}</>}
 {d.s===3&&<><p>{nodes(d).join(' → ')}</p>
 {d.edit?<>{buttons({door:doors,item:objects,path:routes}[d.edit],d.edit)}<button onClick={()=>patch({edit:null})}>바꾸지 않기</button></>:<>
 {!d.old?<>{(['door','item','path'] as const).map((k,i)=><button key={k} onClick={()=>patch({edit:k})}>{['문','물건','갈림길'][i]} 바꾸기</button>)}</>:<p>옅은 실이 옛길에 남았습니다. {rooms[d.door]} {fork} {passages[d.item]}</p>}
 <p>어떤 구절이 마음에 걸리나요?</p>{phrases.map((v,i)=><button key={v} aria-pressed={i===d.phrase} onClick={()=>patch({phrase:i})}>{v}</button>)}
 {d.phrase===3&&<input placeholder="내 문장 · 선택" maxLength={100} value={d.own} onChange={e=>patch({own:e.target.value})}/>}
 <div>{(phrase?['벽에 걸기','주머니에 접기']:['빈칸 남기기']).map(w=><button className="primary" key={w} onClick={()=>patch({s:4,wall:w})}>{w}</button>)}</div></>}</>}
 {d.s===4&&<><p>{phrase} · {d.wall}</p>{!d.turned?<button className="primary" onClick={()=>{p.play('foot',0,1);patch({turned:true})}}>거울 90° 돌리기</button>:<>
 <p>그 길을 걸은 나에게 어떤 말을 남길까요?</p><input value={d.note} placeholder="생략하면 길만 남아요" maxLength={140} onChange={e=>patch({note:e.target.value})}/>
 <button className="primary" onClick={()=>p.finish({art:chart(d,d.old),ending:!d.note.trim()?'말 없는 동판화':d.old?'두 갈래의 실':'이어진 실',lines:[nodes(d).join(' → '),...(d.old?['옅은 실 · '+nodes(d.old).join(' → ')]:[]),d.wall],words:d.note.trim()?[phrase,d.note.trim()].filter(Boolean):[],question:'다시 이 길에 선다면 어떤 문을 조금 더 오래 바라볼까요?',ratio:1.24})}>동판에 새기기</button></>}</>}
 </div></section>
}
