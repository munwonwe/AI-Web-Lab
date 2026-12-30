import {useEffect,useRef,useState} from 'react'
import {render,download,asBlob} from '../core/print'
import type {Print} from '../core/types'
import type {Work} from '../core/catalog'
export function Result({work,print,multi,store,replay,leave}:{work:Work;print:Print;multi:boolean;store:(p?:Print,alias?:string)=>Promise<boolean>;replay:()=>void;leave:()=>void}){
 const [body,edit]=useState(print.lines.join('\n')),[words,set]=useState((print.words||[]).join('\n')),[include,allow]=useState(!multi),[date,show]=useState(false),[alias,name]=useState(''),[paper,color]=useState('밤빛'),[question,ask]=useState(print.question)
 const [message,say]=useState(''),[ready,done]=useState(false),canvas=useRef<HTMLDivElement>(null)
 const output=():Print=>({...print,lines:body.split('\n').filter(Boolean),words:include?words.split('\n').filter(Boolean):[],question})
 useEffect(()=>{
  let alive=true;done(false);canvas.current?.replaceChildren()
  render(work,output(),[alias,date?new Date().toLocaleDateString('ko-KR'):''].filter(Boolean).join(' · '),paper).then(c=>{
   if(alive){canvas.current?.replaceChildren(c);done(true)}
  }).catch(()=>{if(alive)say('그림을 불러오지 못했어요. 배경을 바꿔 다시 시도해 주세요.')})
  return ()=>{alive=false}
 },[body,words,include,alias,date,paper,question,print,work])
 async function save(full:boolean){
  const ok=await store(full?output():undefined,full?alias:undefined)
  say(ok?(full?'보관함에 저장했어요.':'기기에 도장을 남겼어요.'):'저장이 차단됐어요. 이번 관람에서만 볼 수 있어요.')
 }
 return <main className="result"><div className="proof" ref={canvas} role="img" aria-label={work.export+' 미리보기'}/><section>
 <small>{work.id}　{work.title}　 /　{work.export}</small><h1>{print.ending}</h1>
 {body.split('\n').filter(Boolean).map((line,i)=><p key={i}>{line}</p>)}{include&&words&&<blockquote>{words}</blockquote>}<p>{question}</p>
 {print.noSave?<p>저장 동의가 모이지 않아 이번에만 감상해요.</p>:<>
 {!print.wallpaper&&<details><summary>기록 편집과 인화 설정</summary>
 <label>내가 고른 장면<textarea rows={4} value={body} onChange={e=>edit(e.target.value)}/></label>
 <label><input type="checkbox" checked={include} onChange={e=>allow(e.target.checked)}/> 내가 남긴 말 포함</label>
 {include&&<textarea aria-label="내가 남긴 말" value={words} onChange={e=>set(e.target.value)}/>}
 <label>다시 생각해 볼 질문<input value={question} onChange={e=>ask(e.target.value)}/></label>
 <label>호칭 (선택)<input value={alias} maxLength={25} onChange={e=>name(e.target.value)}/></label>
 <label><input type="checkbox" checked={date} onChange={e=>show(e.target.checked)}/> PNG에 날짜 포함</label>
 <select aria-label="바탕" value={paper} onChange={e=>color(e.target.value)}>{['밤빛','백색','투명'].map(s=><option key={s}>{s}</option>)}</select></details>}
 <p className="fine">다운로드한 파일은 브라우저 밖에 남습니다. 같은 작품을 보관하면 이전 인화본을 교체해요.</p>
 <div className="actions"><button disabled={!ready} className="primary" onClick={async()=>download(await asBlob(canvas.current!.querySelector('canvas')!),'inner-'+work.id+'.png')}>PNG 저장</button><button onClick={()=>save(true)}>선택한 작품 보관</button><button onClick={()=>save(false)}>이 기기에 도장만</button></div></>}
 <p role="status">{message}</p><div className="actions"><button onClick={replay}>다시 하기</button><button onClick={leave}>전시관 복귀</button></div><p className="fine">보관하지 않으면 이번에만 볼 수 있어요.</p>
 </section></main>
}
