import {useState,useEffect} from 'react'
import type {WorkProps} from '../../core/types'
import {puzzle,walk,correct,directions,digits} from './puzzle'
import './style.css'

const point=(n:number)=>'('+(Math.floor(n/3)+1)+', '+(n%3+1)+')'
const gears=['별자리 자물쇠','소리를 보는 창','마지막 배선']
const apparatus=(level:number,angle:number,light:string,guided=false,flash=-1)=>{
 const brass='#efc88b'
 const gear=(x:number,y:number,r:number,i:number)=>`<g transform="translate(${x} ${y}) rotate(${(i%2?-1:1)*angle})">
 ${Array.from({length:20},(_,j)=>`<path d="M-6 -${r-5}v-18h12v18" transform="rotate(${18*j})" fill="${brass}"/>`).join('')}
 <circle r="${r}" stroke="${brass}" stroke-width="9" fill="#162433"/>
 <circle r="${r-12}" fill="none" stroke="${level>i||flash===i?light:brass}" stroke-width="${level>i||flash===i?7:2}" stroke-dasharray="2 6"/>
 <path d="M-${r-20} 0H${r-20}M0 -${r-20}V${r-20}" stroke="${brass}" stroke-width="8"/>
 <circle r="18" fill="url(#escGem)" stroke="${brass}" stroke-width="3"/></g>`
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 580 370"><defs>
 <radialGradient id="escGem" cx=".4" cy=".35"><stop stop-color="#fff"/><stop offset=".28" stop-color="${light}"/><stop offset="1" stop-color="#154258"/></radialGradient>
 <pattern id="escGrid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#698db3" stroke-opacity=".28"/></pattern></defs>
 <rect width="580" height="370" fill="#10273c"/><rect width="580" height="370" fill="url(#escGrid)"/>
 <g stroke="${light}" stroke-opacity=".5" fill="none"><circle cx="290" cy="184" r="171"/><circle cx="290" cy="184" r="159" stroke-width="7" stroke-dasharray="2 8"/><path d="M0 184H580M290 0V370"/></g>
 ${level<3?`<g transform="rotate(${angle} 290 185)">${gear(149,185,53,0)}${gear(290,185,72,1)}${gear(431,185,53,2)}</g>`:
 `<path d="M291 185L197 341M291 185L391 341M291 185V340" stroke="${brass}" stroke-width="10"/><g transform="rotate(-31 290 176)">
 <rect x="115" y="163" width="210" height="23" fill="${brass}"/><rect x="177" y="145" width="231" height="60" rx="10" fill="#24364a" stroke="${brass}" stroke-width="7"/>
 <rect x="273" y="131" width="165" height="89" rx="10" fill="#79553b" stroke="${brass}" stroke-width="7"/><ellipse cx="437" cy="176" rx="20" ry="46" fill="url(#escGem)" stroke="${brass}" stroke-width="5"/></g>
 ${gear(263,207,37,0)}${gear(334,180,23,1)}${gear(168,250,21,2)}
 <path d="M53 108L119 45 145 88 225 31 240 90 312 52" stroke="${light}" stroke-width="2" fill="none"/>
 ${guided?'<path d="M53 108L291 185 119 45 240 90 312 52 291 185" stroke="#ffbf79" stroke-width="2" stroke-dasharray="4 6" fill="none"/>':''}
 ${[[53,108],[119,45],[145,88],[225,31],[240,90],[312,52]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="6" fill="#fff7be"/>`).join('')}`}
 </svg>`
}
const hints=[
 [],
 ['기호를 순서대로 읽고 다른 면의 표에서 숫자를 찾아보세요.','한 기호에 한 숫자씩, 왼쪽부터 네 칸이에요.'],
 ['박자의 길이는 방향을 나타냅니다.','시간과 무관하게 짧은 빛은 왼쪽, 긴 빛은 오른쪽이에요.'],
 ['행이 먼저예요. 첫 숫자는 위에서 아래로 읽어요.','출발점과 도착점을 잇는 바깥 테두리 중 두 경유지가 모두 있는 쪽을 따라가요.']
]
type Action={variant?:boolean;help?:number;piece?:string}
export default function Escape({round,me,seed,history,scene,play,paused,reduced,submit,memo,setMemo,finish}:WorkProps){
 const past=history as Action[][]
 const [variant,toggle]=useState(false),[angle,turn]=useState(0),[sequence,move]=useState<string[]>([]),[note,write]=useState(memo)
 const [help,hint]=useState(0),[msg,report]=useState(''),[flash,light]=useState(-1),[replay,restart]=useState(0)
 const varied=past[0]?.some(x=>x.variant)
 const id=varied?seed%1535+1:0
 const p=puzzle(id),guided=past.some(group=>group.some(r=>r.help))
 const answer=p.answers[round]
 const pass=round>0&&round<4&&correct(p,round,sequence)
 const color=me?'#ffd295':'#8affe0'
 const path=walk(p,sequence)
 useEffect(()=>scene(Math.min(4,round)),[scene,round])
 useEffect(()=>{
  if(!replay||paused)return
  const timers:number[]=[]
  p.beats.forEach((beat,j)=>{
   const duration=beat?650:240
   timers.push(window.setTimeout(()=>{light(j);play('glass',j-.95,duration/1000)},j*950))
   timers.push(window.setTimeout(()=>light(-1),j*950+duration))
  })
  return ()=>timers.forEach(t=>clearTimeout(t))
 },[replay,paused,id])
 const press=(s:string)=>{
  play('gear')
  const list=[...sequence,s]
  if(round===3&&!walk(p,list)){report('여기에는 선을 놓을 수 없어요. 다른 방향을 찾아보세요.');return}
  if(round<3&&list.length>answer.length)return
  report(round<3&&list.length===answer.length&&!correct(p,round,list)?'걸쇠가 아직 잠겨 있어요. 이 장치만 다시 살펴볼까요?':'')
  move(list)
 }
 const art=apparatus(Math.min(round-1,3),round===0?angle:sequence.length*8,color,guided,flash)
 const ending=guided?'안내선을 품은 별자리':'투명한 별자리'
 return <div className={'ie-room '+(me?'ie-amber':'')}>
 <div className="ie-drawing" key={round}>
 <div role="img" aria-label={round>=4?'세 톱니가 모인 망원경':'서로 맞물린 황동 톱니 세 개'} dangerouslySetInnerHTML={{__html:art}}/>
 <div className="ie-led">{gears.map((s,j)=><span key={s}>{round>j+1?'●':'○'} 0{j+1}</span>)}</div>
 </div>
 <div className="ie-panel"><small>OBSERVATORY　/　{round===5?'공동 관측':me?'B · 호박색 황동':'A · 청록 유리'}</small>
 {round===0?<><h2>고장 난 관측소</h2><p>내가 읽을 수 있는 기호를 상대는 숫자로 보고 있습니다. 두 손잡이를 차례로 90°에 맞추세요.</p>
 <button className="ie-handle" onClick={()=>{turn((angle+45)%180);play('gear')}}>손잡이 돌리기　{angle}°</button>
 <label><input type="checkbox" checked={variant} onChange={e=>toggle(e.target.checked)}/>한 명이라도 고르면 변형 퍼즐로 도전</label>
 {angle===90&&<button className="primary" onClick={()=>submit({variant})}>불 켜고 잠그기</button>}</>:
 round<=3?<><h2>{gears[round-1]}</h2>
 {!me?<>{round===1?<div className="ie-order">{p.order.join('　')}</div>:
 round===2?<><div className="ie-order">{p.beats.map((b,j)=><span key={j} className={flash===j?'ie-on':''}>{b?'━━ 길게':'━ 짧게'}</span>)}</div><button onClick={()=>restart(replay+1)}>빛과 소리 재생</button></>:
 <p>행, 열 순서로 읽으세요. 시작 {point(p.start)} · 도착 {point(p.end)}<br/>막힌 칸 {p.blocked.map(point).join(' · ')}</p>}
 <p>다른 면을 맡은 분에게 말하거나 공유 메모를 남겨 주세요.</p></>:
 <>{round===1?<p>{Object.entries(digits).map(([k,v])=>k+' = '+v).join('　')}</p>:round===2?<p>짧게 = 왼쪽　·　길게 = 오른쪽</p>:<><p>경유지 {p.via.map(point).join(' · ')}　상하좌우로만 이동하세요. 행과 열은 1부터 시작해요.</p>
 <div className="ie-grid">{Array.from({length:9},(_,n)=><span className={path?.includes(n)?'ie-on':''} key={n}>{path?.at(-1)===n?'●':p.via.includes(n)?'◇':point(n)}</span>)}</div></>}
 <output>{sequence.join(' · ')||'—'}</output>
 <div className={round===1?'ie-dial':''}>{(round===1?'1234567890'.split(''):round===2?['왼쪽','오른쪽']:directions).map(s=><button key={s} disabled={pass} onClick={()=>press(s)}>{s}</button>)}</div>
 <button onClick={()=>{move(sequence.slice(0,-1));report('')}}>되돌리기</button><button onClick={()=>{move([]);report('')}}>장치 초기화</button>
 <p role="status">{pass?'딸깍, 걸쇠가 열렸어요.':msg}</p>
 {!pass&&help<3&&<button onClick={()=>hint(help+1)}>{help===2?'해설 보기':'힌트 '+(help+1)}</button>}
 {help>0&&<p>{hints[round][Math.min(help,2)-1]}</p>}
 {help===3&&!pass&&<><p>{['','A의 순서를 B의 숫자로 바꾸면','빛의 길이를 방향으로 읽으면','막힌 칸을 피해 두 경유지를 거치면'][round]}　{answer.join(' → ')}</p><button onClick={()=>move(answer)}>해설대로 맞추기</button></>}
 </>}
 <details open={!!memo}><summary>공유 메모 {memo?'· 내용 있음':''}</summary><p>{memo}</p><textarea aria-label="공유 메모 작성" value={note} onChange={e=>write(e.target.value)} maxLength={150}/><button onClick={()=>setMemo(note)}>메모 공유</button></details>
 {(!me||pass)&&<button className="primary" onClick={()=>submit({help})}>{me?'장치 연결':'덮개 닫기'}</button>}</>:
 round===4?<><h2>문 밖의 밤하늘</h2><p>세 장치가 하나의 망원경으로 맞물렸습니다. 어떤 정보가 도움이 됐나요?</p>{['기호의 순서','빛의 길이','두 경유지','서로의 설명'].map(piece=><button key={piece} onClick={()=>submit({piece})}>{piece}</button>)}</>:
 <><h2>{ending}</h2><p>{past[4].map(r=>r.piece).join('　·　')}</p><button className="primary" onClick={()=>finish({ending,ratio:1.3,art:apparatus(3,0,'#85fadb',guided),lines:['관측 번호 '+id,...past[4].map((r,j)=>(j?'B':'A')+'의 실마리 · '+r.piece)],question:'다음에는 어떤 단서를 먼저 건넬까요?'})}>관측소 청사진 펼치기</button></>}
 {!reduced&&<div className="ie-light"/>}</div></div>
}
