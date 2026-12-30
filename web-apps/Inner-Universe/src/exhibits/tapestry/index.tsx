import {useState,useEffect,useMemo} from 'react'
import type {WorkProps} from '../../core/types'
import {agreed,alias,arrange,blank,candidates,clean,ending,grains,inks,options,patterns,present,publicPiece,questions,revise,shuffled,table,weave,type Choice,type Consent,type Position} from './loom'
import './style.css'

const responses=['같이 해보고 싶다','다른 안을 더 보자','이번엔 정하지 않기']
const symbols=['M5 5H36V36H5ZM19 5V36M5 20H36','M3 27L12 13H29L38 27ZM6 27V36M35 27V36','M20 3V11M10 25Q20 -3 30 25ZM15 30H25M20 30V37']
export default function Tapestry({count,round,scene,history,seed,me,submit,finish,reduced,paused,play}:WorkProps){
 const [p,set]=useState(blank)
 const [q,ask]=useState(-1)
 const [color,allowColor]=useState(false)
 const [pattern,allowPattern]=useState(false)
 const [text,allowText]=useState<boolean[]>(Array(5).fill(false))
 const [title,allowTitle]=useState(false)
 const [pos,place]=useState<Position>({rotate:0,swap:-1})
 const [votes,vote]=useState<number[]>([])
 const [piece,include]=useState(true)
 const [words,show]=useState(true)
 const [save,permit]=useState(false)
 const step=round===0?(q<0?0:q===5?2:1):Math.min(4,round+1)
 useEffect(()=>{scene(step)},[scene,step])
 const name=alias[shuffled(alias.length,seed)[me]]
 const proposals=useMemo(()=>(history[0]||[]).map(clean),[history])
 const positions=(history[1]||[]) as Position[]
 const choice=(history[2]||[]) as Choice[]
 const consents=(history[3]||[]) as Consent[]
 const editing=round===1?Array.from({length:count},(_,i)=>i===me?pos:{rotate:0,swap:-1}):positions
 const preview=proposals.map((_,i)=>i===me?{piece,words,_vote:save}:{piece:true,words:true,_vote:true})
 const visible=round>2?revise(proposals,round===3?preview:consents):proposals
 const actions=candidates(proposals)
 const final=agreed(proposals,choice,visible)
 const outcome=ending(visible,final)
 const kept=visible.some(present)
 const headline=visible.find(x=>x.title)?.title||''
 const phrases=arrange(count,seed,editing).flatMap(i=>visible[i]?.words.slice(0,4).filter(Boolean)||[])
 const art=round===0?table(count,me,q===5?publicPiece(p,color,pattern,text,title):p,seed):weave(visible,seed,editing,round===4&&!reduced)
 const answer=(value:string)=>{set({...p,words:p.words.map((w,i)=>q===i?value:w)})}
 const consent=(ok:boolean)=>submit({piece,words:piece&&words,_vote:ok})
 const share=()=>submit(publicPiece(p,color,pattern,text,title),{})
 const noSave=consents.some(c=>c?._vote!==true)
 const unveil=()=>finish({ending:outcome,art:weave(visible,seed,positions),ratio:count===4||count===6?.86:1.36,lines:[kept?'공동 판화 · '+count+'개의 나무판':'비워 둔 판화',final.length?'다음 모임 행동 카드':''].filter(Boolean),words:[headline,...phrases,...final.map(x=>'다음에 함께 · '+x)].filter(Boolean),question:'다음에 같은 자리에 모이면 어떤 장면을 더하고 싶나요?',noSave})
 const turn=(n:number)=>{play('paper');ask(n)}
 const stamp=()=>{play('gear');submit(pos)}
 return <div className={'loom-house '+(paused?'loom-paused':'')}>
 <header><small>ATELIER　 /　{count} PLATES</small><h2>{round===4?outcome:['빈 액자','모임의 다섯 기억','판화 찍기','다음 장면','작품 공개'][step]}</h2>
 {round<4&&<span>내 표식　{name}</span>}</header>
 <div className={'loom-canvas '+(round?'loom-fabric':'')} role="img" aria-label={round?'공개된 색과 문양이 같은 크기의 면으로 모인 직물':count+'개의 나무판이 있는 둥근 탁자'} dangerouslySetInnerHTML={{__html:art}}/>
 <section key={round===0?q:round}>
 {round===0&&q===-1&&<>
 <p>작은 모임에서는 말투나 기억으로 서로를 짐작할 수 있어요. 이름을 적지 않아도 됩니다.</p>
 {me===0&&<label>모임 제목 (선택) <input value={p.title} maxLength={32} onChange={e=>set({...p,title:e.target.value})}/></label>}
 {([['ink','색',inks],['grain','결',grains],['motif','문양',patterns]] as const).map(([key,label,items])=><div key={key} className="loom-line"><b>{label}</b>{items.map((v,i)=><button key={v} aria-pressed={p[key]===i} onClick={()=>{play('gear');set({...p,[key]:i})}}>{v}</button>)}</div>)}
 <button className="primary" disabled={p.ink<0||p.grain<0||p.motif<0} onClick={()=>turn(0)}>판에 새기기</button></>}
 {round===0&&q>=0&&q<5&&<><small>기억 {q+1} / 5</small><h3>{questions[q]}</h3>
 {options[q].map((x,i)=><button key={x} aria-pressed={x===p.words[q]} onClick={()=>answer(x)}>
 <svg width="38" height="38" viewBox="0 0 41 41" aria-hidden="true"><path d={symbols[i]} fill="none" stroke="currentColor" strokeWidth="2"/></svg>{x}</button>)}
 <label><input aria-label="짧은 글" maxLength={54} placeholder="그림 대신 한 줄 적기" value={p.words[q]} onChange={e=>answer(e.target.value)}/></label>
 <button onClick={()=>turn(q-1)}>이전</button><button onClick={()=>{answer('');turn(q+1)}}>패스</button>
 <button className="primary" disabled={!p.words[q].trim()} onClick={()=>turn(q+1)}>이 조각 남기기</button></>}
 {round===0&&q===5&&<><p>함께 볼 내용만 눌러 주세요. 아무것도 고르지 않으면 빈 여백으로 찍힙니다.</p>
 <button aria-pressed={color} onClick={()=>allowColor(!color)}>색 공개 · {inks[p.ink]}</button>
 <button aria-pressed={pattern} onClick={()=>allowPattern(!pattern)}>결과 문양 공개 · {patterns[p.motif]}</button>
 {p.title.trim()&&<button aria-pressed={title} onClick={()=>allowTitle(!title)}>제목 공개 · {p.title}</button>}
 {p.words.map((w,i)=>w.trim()&&<button key={i} aria-pressed={text[i]} onClick={()=>allowText(text.map((on,j)=>i===j?!on:on))}>{i===4?'행동 제안 공개':'문구 공개'} · {w}</button>)}
 <div><button onClick={()=>{allowText(Array(5).fill(false));turn(4)}}>기억 수정</button><button className="primary" onClick={share}>공개 범위 확정</button></div></>}
 {round===1&&<><p>내 판은 왼쪽 위부터 {arrange(count,seed,editing).indexOf(me)+1}번째입니다. 서로 고른 교환을 차례로 반영합니다.</p>
 <button onClick={()=>place({...pos,rotate:(pos.rotate+1)%4})}>판 돌리기 · {pos.rotate*90}°</button>
 <label>자리 바꾸기 <select value={pos.swap} onChange={e=>place({...pos,swap:Number(e.target.value)})}><option value={-1}>지금 자리</option>
 {Array.from({length:count},(_,i)=><option value={i} key={i}>{i+1}번째 자리와 교환</option>)}</select></label>
 <button className="primary" onClick={stamp}>판화 찍기</button></>}
 {round===2&&<><p>{actions.length?'한 사람씩 마음을 고릅니다. 모두가 함께하고 싶은 행동만 남고, 누가 어떻게 골랐는지는 보이지 않아요.':'공개한 행동이 없어 다음 약속은 비워 둡니다.'}</p>
 {actions.map((x,i)=><div key={i}><h3>{x}</h3>{responses.map((v,j)=><button key={v} aria-pressed={votes[i]===j} onClick={()=>vote(actions.map((_,k)=>k===i?j:votes[k]))}>{v}</button>)}</div>)}
 <button className="primary" disabled={actions.some((_,i)=>votes[i]===undefined)} onClick={()=>submit({_mutual:actions.map((_,i)=>votes[i]===0?true:null)})}>{actions.length?'선택 봉인':'여백 남기기'}</button></>}
 {round>=3&&<>
 {headline&&<h3>{headline}</h3>}
 {phrases.length>0&&<blockquote>{phrases.join('　/　')}</blockquote>}
 {final.map((x,i)=><div key={i} className="loom-card"><small>다음 모임 행동 카드</small><strong>{x}</strong></div>)}
 {round===3?<><p>인화 전 미리보기입니다. 각자 자기 조각을 빼거나 글만 거둘 수 있어요. 모두가 동의해야 파일로 저장할 수 있습니다.</p>
 <button aria-pressed={!piece} onClick={()=>{include(!piece);permit(false)}}>{piece?'내 조각 빼기':'내 조각 되돌리기'}</button>
 <button disabled={!piece} aria-pressed={!words} onClick={()=>{show(!words);permit(false)}}>{words?'내 문구 철회':'내 문구 복원'}</button>
 <div><button onClick={()=>consent(false)}>이번만 보기</button><button className="primary" onClick={()=>consent(true)}>이 범위 저장 동의</button></div></>:<>
 <p>{noSave?'이번 작품은 화면에서만 함께 봅니다.':'공개와 저장에 동의한 조각만 담았습니다.'}</p><button className="primary" onClick={unveil}>작품 펼치기</button></>}</>}
 </section></div>
}
