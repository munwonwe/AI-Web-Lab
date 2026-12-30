import { useState,useEffect } from 'react'
import type {WorkProps} from '../../core/types'
import {events, landscapes, compare, type Exchange} from './story'
import './style.css'

const object = [
 '<path d="M-45 -54H25L45 -34V56H-45Z" fill="#fff3cd"/><path d="M25 -54V-34H45 M-31 -20H26M-31 -7H15M-31 6H21" stroke="#804333" stroke-width="4"/><circle cx="16" cy="33" r="13" stroke="#c45c42" fill="none" stroke-width="3"/>',
 '<rect x="-35" y="-60" width="70" height="120" rx="12" fill="#183354" stroke="#ffdead" stroke-width="4"/><path d="M-23 -24H23V0H-9L-19 8V0H-23Z" fill="#ffbe80"/><circle cy="46" r="5" fill="#ffbe80"/>',
 '<circle r="57" fill="#34435b" stroke="#ffd8a3" stroke-width="5"/><circle r="48" fill="none" stroke="#ffd8a3" stroke-width="6" stroke-dasharray="2 23.13"/><path d="M-23 15L0 0V-39" stroke="#fff3ca" fill="none" stroke-width="5"/>',
 '<path d="M0 -62V38q-2 28-19 3" fill="none" stroke="#ffdaa4" stroke-width="5"/><path d="M-65 0Q-55 -52 0 -56Q55 -52 65 0Q45 -10 25 0Q0 -10 -25 0Q-45 -10 -65 0" fill="#ff8169"/><path d="M-25 0Q-24 -42 0 -56Q24 -42 25 0Q0 -10 -25 0" fill="#f6bf88"/>'
]
function islands(a:number,b:number,bridge=false, piers=false, distance=50, item=-1, shift=0, marks=0) {
 const land=(x:number,t:number)=>`<g transform="translate(${x} 225)">
 <path d="M-141 0l29 37 30 7 25 31 38 -5 21 32 44 -37 16 2 31 -39 28 1 20 -29Z" fill="url(#iwRock)"/>
 <path d="M-141 0l74 23 10 52 19 -62 40 89 14 -84 31 47 11 -52 32 19 51 -32" fill="#ffd7aa" opacity=".22"/>
 <ellipse rx="141" ry="24" fill="${['#f3b071','#7cccd0','#95b593','#dbc6d3'][t]}"/>
 ${t===0?'<path d="M-106 0v-101l47 -43 51 43V0" fill="#9e5c4c"/><path d="M-114 -94l55 -53 59 53" stroke="#ffc993" stroke-width="9" fill="none"/><path d="M-76 -76h34v44h-34z" fill="#fffcc5"/><path d="M-59 -76v44m-17 -22h34" stroke="#b07c65" stroke-width="4"/>':
 t===1?'<path d="M-129 0q38 -120 99 -72Q-90 -58 -3 -2" fill="#569cab"/><path d="M-130 0q40 -123 100 -72Q-80 -90 -110 -5" fill="#e7fffb"/><path d="M-71 -102q-6 -17 18 -22l-13 17M-36 -95q18 -25 38 -9" fill="#c7fff3"/>':
 t===2?'<path d="M-96 0V-126M-54 0V-90" stroke="#375456" stroke-width="9"/><path d="M-96 -153l-40 94h80zM-57 -106l-40 76h75z" fill="#406f6a"/>':
 '<circle cx="-70" cy="-100" r="37" fill="#ffe7cd"/><path d="M-136 -6l66 -91 44 60 27 -21 55 51" fill="#9296b4"/><path d="M-99 -57l29 -40 25 34 -16 -7 -9 11 -9 -10" fill="#f1efef"/>'}
 ${[0,1].map(i=>`<g transform="translate(${39+(i?1:-1)*(16+distance*.53)} 5) scale(${i?-1:1} 1)"><path d="M-14 1v-51m0 28h29v24" stroke="#352632" stroke-width="6" fill="none"/><path d="M-15 -28h28" stroke="#ffe3b0" stroke-width="5"/></g>`).join('')}</g>`
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 860 420"><defs>
 <linearGradient id="iwSky" x2="0" y2="1"><stop stop-color="#142647"/><stop offset=".52" stop-color="#ffb18d"/><stop offset=".77" stop-color="#ffdbaf"/><stop offset=".78" stop-color="#689fae"/><stop offset="1" stop-color="#1b4056"/></linearGradient>
 <linearGradient id="iwRock" x2=".6" y2="1"><stop stop-color="#815855"/><stop offset="1" stop-color="#283355"/></linearGradient>
 <radialGradient id="iwSun"><stop stop-color="#fff8cb"/><stop offset="1" stop-color="#ffb15d" stop-opacity="0"/></radialGradient></defs>
 <rect width="860" height="420" fill="url(#iwSky)"/><circle cx="430" cy="187" r="185" fill="url(#iwSun)"/><circle cx="430" cy="187" r="68" fill="#ffeeb5"/>
 <path d="M0 240L140 181 362 310 490 284 603 301 860 166V326H0" fill="#526482" opacity=".5"/>
 ${Array.from({length:68},(_,i)=>`<circle cx="${(i*159)%860}" cy="${i*i%150}" r="${i%3*.74+.4}" fill="#ffebc6"/><path d="M${i*157%860} ${331+i*i%89}h${10+i%9*8}" stroke="#ffd292" stroke-opacity=".52" stroke-width="2"/>`).join('')}
 ${land(185,a)}${land(675,b)}
 ${bridge?'<path d="M300 225Q430 335 560 225" fill="none" stroke="#714739" stroke-width="12"/><path d="M300 212Q430 322 560 212" fill="none" stroke="#fffa96" stroke-width="10" stroke-dasharray="9 15"/>':piers?'<path d="M300 225h60v28m199 -28h-60v28" stroke="#795b56" stroke-width="10" fill="none"/>':''}
 ${item<0?'':`<g transform="translate(${430+(item===3?shift-50:0)} 164) rotate(${item===2?shift*6:-8}) scale(1.45)">${object[item]}</g>`}
 ${Array.from({length:marks},(_,i)=>`<path d="M${392+i*25} 77l7 -10 7 10 -7 10z" fill="#ffdfa4"/>`).join('')}</svg>`
}
type Entry=Exchange & {open:boolean;shareReason:boolean;note:string;detail:number;feeling:string}
const fresh=():Entry=>({want:'',give:'',guess:'',reason:'',open:false,shareReason:false,note:'',detail:50,feeling:''})
type Private={name:string;land:number;keys:string[];entries:Entry[];distance:number}
type Shape={land:number;clues:string[];_mutual:(boolean|null)[]}
type Reveal={_mutual:(Exchange|null)[]}
const labels=['A','B']
const initial={name:'',land:0,keys:['','',''],entries:events.map(fresh),distance:50}
function Group({list,on,set,title}:{list:readonly string[];on:string;set:(v:string)=>void;title:string}) {
 return <fieldset><legend>{title}</legend>{list.map(s=><button key={s} aria-pressed={on===s} onClick={()=>set(s)}>{s}</button>)}</fieldset>
}
export default function Worlds({me,round,history,draft,submit,play,scene,finish,reduced}:WorkProps){
 const [d,set]=useState<Private>((draft as Private)||initial)
 const [i,go]=useState(round===0?-1:0), [shown,unfold]=useState(false),[clue,mark]=useState(false), [line,write]=useState(''), [pick,choose]=useState(''), [include,check]=useState<number[]>([])
 const l=round===0?(i<0?0:1):round===1?2:round===2?3:4
 useEffect(()=>scene(l),[scene,l])
 const worlds=history[0] as Shape[]|undefined, other=worlds?.[1-me]
 const released=history[round===2?1:2] as Reveal[]|undefined
 const proposals=(history[3] as {line:string}[]|undefined)?.map(x=>x.line).filter(Boolean)??[]
 const chosen=(history[4] as {pick:string}[]|undefined)?.map(x=>x.pick)
 const agree=chosen?.[0]&&chosen[0]===chosen[1]?chosen[0]:''
 const art=islands(worlds?.[0].land??d.land,worlds?.[1].land??d.land,!!agree,!!proposals.length,round===0?d.distance:50,l===1?i:-1,d.entries[i]?.detail,d.keys.slice(0,3).filter(Boolean).length+1)
 const evt=events[i], en=d.entries[i]
 function update(p:Partial<Entry>,index=i) {set({...d,entries:d.entries.map((v,j)=>index===j?{...v,...p}:v)})}
 function reveal():Reveal {return {_mutual:d.entries.map((e,j)=>e.open&&worlds?.[me]._mutual[j]?{want:e.want,give:e.give,guess:e.guess,reason:e.shareReason?e.reason:''}:null)}}
 function next(){
  play('water',i/4)
  if(i<3){go(i+1);unfold(false);window.scrollTo(0,0);return}
  if(round===0)submit({land:d.land,clues:clue?d.keys.slice(0,2).filter(Boolean):[],_mutual:d.entries.map(e=>e.open?true:null)},d)
  else submit(reveal(),d)
 }
 const comparisons=events.map((e,j)=>{
  const a=released?.[0]._mutual[j],b=released?.[1]._mutual[j]
  return a&&b?<section key={e.title}><h3>{e.title}</h3>{[compare(a,b,'A','B'),compare(b,a,'B','A')].map((s,k)=><p key={k}>{s}<br/><small>┄ {labels[k]}의 예상 · {[a,b][k].guess||'생략'}　{[a,b][k].reason&&'이유 · '+[a,b][k].reason}</small></p>)}
  {round===2&&<><input aria-label={e.title+' 내 말로 고치기'} placeholder="내 말로 고치기 · 해주려던 행동" maxLength={42} value={d.entries[j].give} onChange={ev=>update({give:ev.target.value},j)}/>
  <label><input type="checkbox" checked={!d.entries[j].open} onChange={ev=>update({open:!ev.target.checked},j)}/>이 항목은 닫기</label></>}
  {round===5&&<label><input type="checkbox" checked={include.includes(j)} onChange={e=>check(e.target.checked?[...include,j]:include.filter(n=>n!==j))}/>안내서에 이 사건 담기</label>}</section>:null
 })
 const ending=agree?'등이 켜진 다리':proposals.length?'두 개의 나루터':'두 섬 위의 일출'
 return <div className="iw-world">
 <div key={l} className={'iw-scape '+(round===1&&!reduced?'iw-dive':'')}>
 <div role="img" aria-label="새벽 수면 위에 떠 있는 두 섬" dangerouslySetInnerHTML={{__html:art}}/>
 {l===1&&<button className="iw-object" aria-expanded={shown} onClick={()=>{unfold(!shown);play(['paper','click','gear','rain'][i])}}>{shown?'잠시 덮기':evt.touch}</button>}
 </div>
 <div className="iw-script" key={round+'-'+i}>
 <small>ORBIT　/　{round===5?'A · B':labels[me]+' 의 차례'}　　0{l+1}　{['세계 만들기','같은 사건, 다른 마음','세계 교환','마음의 시차','우리의 세계 지도'][l]}</small>
 {l===0?<><h2>어떤 풍경에 의자를 놓을까요?</h2>
 <input value={d.name} placeholder="나만 보는 호칭 · 선택" maxLength={15} aria-label="호칭" onChange={e=>set({...d,name:e.target.value})}/>
 <Group title="둘이 볼 풍경" list={landscapes} on={landscapes[d.land]} set={v=>set({...d,land:landscapes.indexOf(v)})}/>
 <label>힘든 날 어느 정도의 거리가 편한가요? <input type="range" value={d.distance} onChange={e=>set({...d,distance:+e.target.value})}/></label>
 {['고민을 말했을 때 먼저 받고 싶은 것은?','연락이 뜸할 때 반가운 신호는?','갈등이 생기면?'].map((s,j)=><Group key={s} title={s} list={[['듣기','질문','해결책','잠시 쉬기','상황에 따라 다름'],['짧은 안부','통화','기다림','만날 날짜'],['바로 대화','시간을 약속하고 쉬기','글로 정리','직접 쓰기']][j]} on={d.keys[j]} set={v=>set({...d,keys:d.keys.map((w,k)=>j===k?v:w)})}/>)}
 {d.keys[2]==='직접 쓰기'&&<input placeholder="나만 보는 갈등 대처법" aria-label="갈등 대처법" maxLength={64} onChange={e=>set({...d,keys:[...d.keys.slice(0,3),e.target.value]})}/>}
 <label><input type="checkbox" checked={clue} onChange={e=>mark(e.target.checked)}/>고민과 연락에 관한 선택을 상대에게 단서로 보여주기</label>
 <button className="primary" onClick={next}>섬에 불 켜기</button></>:
 l===1||l===2?<><h2>{evt.title}</h2><p>{evt.quote}</p>
 {l===2?<><p>{d.name&&d.name+' 님, '}이번엔 그 사람이 앉았던 의자에서 보세요.</p><p>{landscapes[other!.land]}　{other?.clues.join(' · ')}</p><Group title="그 사람이 받고 싶은 행동을 예상해 보세요" list={evt.options} on={en.guess} set={v=>update({guess:v})}/></>:
 shown?<>{i===0?<Group title="‘어디서 잘못됐는지 같이 볼까?’라는 말을 들으면" list={['반가움','서운함','부담','복합 감정','보류']} on={en.feeling} set={v=>update({feeling:v})}/>:i===1?<label>전송하지 않는 미리보기<input placeholder="안부를 적어보세요" value={en.note} maxLength={120} onChange={e=>update({note:e.target.value})}/>{en.note}</label>:<label>{i===2?'대화까지 '+en.detail+'분':'우산 위치'}<input type="range" max={i===2?60:100} value={en.detail} onChange={e=>update({detail:+e.target.value})}/></label>}
 <Group title="내가 받고 싶은 행동" list={evt.options} on={en.want} set={v=>update({want:v})}/>
 <Group title="상대에게 해주려는 행동" list={evt.options} on={en.give} set={v=>update({give:v})}/>
 <input aria-label="선택 이유" placeholder="이유를 남겨도 좋아요" value={en.reason} maxLength={90} onChange={e=>update({reason:e.target.value})}/>
 <label><input type="checkbox" checked={en.open} onChange={e=>update({open:e.target.checked})}/>서로 동의하면 두 행동과 예상을 함께 공개</label>
 {en.open&&<label><input type="checkbox" checked={en.shareReason} onChange={e=>update({shareReason:e.target.checked})}/>이유도 공개</label>}</>:<p>섬 사이의 물건을 열어 보세요.</p>}
 {(shown||l===2)&&<button className="primary" onClick={next}>{i===3?(l===1?'세계 닫기':'예상 접기'):'다음 사건'}</button>}</>:
 round===2?<><h2>두 방향에서 건넨 마음</h2>{comparisons.some(Boolean)?comparisons:<p>서로 열기로 한 사건이 없어요. 각자의 섬에 그대로 두어요.</p>}
 <button className="primary" onClick={()=>submit(reveal())}>공개 범위 확정</button></>:
 round===3?<><h2>다음에는 어떤 한마디로 시작하면 좋을까요?</h2>{comparisons}
 <input aria-label="공개할 제안" placeholder="함께 볼 한 줄 · 생략 가능" maxLength={80} value={line} onChange={e=>write(e.target.value)}/>
 <button className="primary" onClick={()=>submit({line:line.trim()})}>{line.trim()?'한 줄 올리기':'빈 섬 남기기'}</button></>:
 round===4?<><h2>다리 위에 새길 말</h2><Group title="같은 문장을 고르면 다리에 등이 켜져요." list={[...new Set(proposals)]} on={pick} set={choose}/>
 <button onClick={()=>submit({pick:''})}>각자의 섬에 두기</button>{pick&&<button className="primary" onClick={()=>submit({pick})}>이 구절 남기기</button>}</>:
 <><h2>{ending}</h2><p>{agree||'다른 물결 위로 같은 아침이 찾아왔습니다.'}</p>{comparisons}
 <button className="primary" onClick={()=>finish({ending,art,ratio:1.4,question:'다음엔 어떤 말로 시작해 볼까요?',lines:worlds!.map((w,k)=>labels[k]+'의 섬 · '+landscapes[w.land]),words:[agree,...include.flatMap(j=>{const a=released![0]._mutual[j]!,b=released![1]._mutual[j]!;return [events[j].title,compare(a,b,'A','B'),compare(b,a,'B','A')]})].filter(Boolean)})}>세계 지도 펼치기</button></>}
 </div></div>
}
