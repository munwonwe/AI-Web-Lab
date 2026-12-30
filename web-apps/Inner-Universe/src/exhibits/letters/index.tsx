import {useEffect,useState} from 'react'
import type {WorkProps} from '../../core/types'
import {mail,tones,stamps} from './story'
import {postcard,desk} from './post'
import './style.css'

const blank={step:0,from:0,sentence:-1,stamp:0,reply:'',dest:0}
type Draft=typeof blank
type Letter=Pick<Draft,'reply'|'stamp'|'from'|'sentence'>
export default function Letters({draft,round,me,count,submit,finish,remember,history,play,scene,paused,reduced}:WorkProps){
 const [d,set]=useState((draft as Draft)||blank)
 const joint=round===2
 const multi=count===2
 const approved=(history[0]?.[0] as {_vote:boolean}|undefined)?._vote
 const inbox=(history[1] as {_mutual:(Letter|null)[]}[]|undefined)?.map(r=>r._mutual[0]).filter((r):r is Letter=>!!r)??[]
 const step=joint?4:round===1?3:d.step
 const {from,sentence,stamp,reply}=d
 const dest=joint?(inbox.length?2:1):d.dest
 const entries=joint?inbox:[{from,sentence,stamp,reply}]
 const art=postcard(entries.map(r=>r.stamp),dest,entries[0]?.from??0)
 const current=mail[from]
 const ending=['첫차에 실린 편지','책갈피에 접은 편지','두 개의 소인'][dest]
 useEffect(()=>scene(step),[step,scene])
 useEffect(()=>{if(!multi)remember(d)},[d,remember,multi])
 function edit(change:Partial<Draft>){set({...d,...change});play('paper',.3,.27)}
 function post(choice:number){if(multi)submit({_vote:choice===2},{...d,dest:choice});else edit({dest:choice,step:4})}
 return <div className="il-post">
 <div className={'il-desk '+(paused||reduced?'il-still':'')} aria-hidden dangerouslySetInnerHTML={{__html:desk}}/>
 <div className="il-work">
 <small>POSTE RESTANTE　/　0{step+1}　{multi&&!joint&&(me?'B':'A')+'의 차례'}</small>
 <h2>{step===4?ending:['빗속의 우체국','접힌 문장','답장지 위에','도착지'][step]}</h2>
 {step===0?<><p>여섯 통의 편지는 모두 이곳에서 지어낸 이야기입니다.<br/>어떤 봉투의 모서리를 펼쳐 볼까요?</p>
 <div className="il-box">{mail.map((m,i)=><button key={m.from} onClick={()=>edit({from:i,step:1,stamp:i%3})}><span aria-hidden>0{i+1}</span>{m.from}</button>)}</div></>:
 step===1?<><div className="il-paper" key={from}><b>From.　{current.from}</b>
 {current.letter.map((s,i)=><button key={s} aria-pressed={sentence===i} onClick={()=>edit({sentence:i})}>{s}</button>)}</div>
 <p>답장을 건네고 싶은 문장에 밑줄을 그어 보세요.</p><button onClick={()=>set(blank)}>다른 봉투 고르기</button>
 {sentence>=0&&<button className="primary" onClick={()=>edit({step:2})}>답장지 꺼내기</button>}</>:
 step===2?<><blockquote>“{current.letter[sentence]}”</blockquote>
 {tones.map((t,j)=><button key={t} onClick={()=>edit({reply:current.replies[j]})}>{t}</button>)}
 <div className="il-paper"><textarea aria-label="답장" rows={4} maxLength={300} value={reply} onChange={e=>set({...d,reply:e.target.value})} placeholder="한 문장을 고쳐 쓰거나, 말없이 우표만 남겨도 좋아요."/></div>
 <div>{stamps.map((s,j)=><button key={s} aria-pressed={stamp===j} onClick={()=>edit({stamp:j})}>{s} 우표</button>)}</div>
 <button onClick={()=>edit({step:1,reply:''})}>다시 밑줄 긋기</button><button className="primary" onClick={()=>edit({step:3})}>{reply?'봉투 접기':'우표만 붙이기'}</button></>:
 step===3?<><div className="il-paper">{current.from}　/　{stamps[stamp]} 우표<p>{reply}</p></div>
 {round===0?<><p>실제 우편은 발송하지 않습니다. {multi&&'둘 다 교환을 고른 뒤 최종 동의해야 편지가 열려요. 그 외에는 각자의 봉투에 접어 둡니다.'}</p>
 <button onClick={()=>edit({step:2})}>고쳐 쓰기</button><button onClick={()=>post(0)}>이야기 속 우편함</button><button onClick={()=>post(1)}>나에게 접어두기</button>{multi&&<button className="primary" onClick={()=>post(2)}>서로에게 건네기</button>}</>:
 <><p>{approved?'두 분 모두 교환을 골랐어요. 답장과 우표, 발신지를 공개하고 함께 소장해도 될까요?':'각자의 봉투에 담았습니다. 개인 답장은 공동 결과에 실리지 않아요.'}</p>
 <button onClick={()=>submit({_mutual:[null]})}>{approved?'교환 철회':'봉투 닫기'}</button>
 {approved&&<button className="primary" onClick={()=>submit({_mutual:[{from,sentence,reply,stamp}]})}>교환과 소장 허용</button>}</>}</>:
 <><div className="il-postcard" role="img" aria-label={ending} dangerouslySetInnerHTML={{__html:art}}/>
 {entries.map((r,j)=><blockquote key={j}>{mail[r.from].from} · {stamps[r.stamp]}<br/>{r.reply}</blockquote>)}
 {!entries.length&&<p>봉투 두 개는 각자의 마음에 그대로 접어 두었습니다.</p>}
 <button className="primary" onClick={()=>finish({ending,art,ratio:1.45,lines:entries.map(r=>mail[r.from].from+' · '+stamps[r.stamp]+' 우표'),words:entries.map(r=>r.reply).filter(Boolean),question:'내게 온 편지에는 어떤 말로 밑줄을 그을까요?'})}>새벽 엽서 꺼내기</button></>}
 </div></div>
}
