import {useState} from 'react'
import {ArrowUpRight,ArrowRight,Orbit,AlignLeft,ChevronRight} from 'lucide-react'
import {attendance,catalog,type Work} from '../core/catalog'
import type {Draft} from '../core/vault'
const marks=[
'M27 47l3-16a10 10 0 1 1 8 0l3 16Z',
'M25 12h14v6H25zM28 18v6Q12 32 21 48h22Q52 32 36 24v-6M20 36q7-5 13 0t12 0',
'M13 20l11-4v31l-11-4zM27 16h10v31H27zM40 16l11 4v23l-11 4z',
'M10 36a22 9 0 1 0 44 0a22 9 0 1 0-44 0M19 36a13 4 0 1 0 26 0a13 4 0 1 0-26 0M32 12q-11 16 0 16q11 0 0-16',
'M12 43a23 9 -34 1 0 40-22a23 9 -34 1 0-40 22M12 21a23 9 34 1 0 40 22a23 9 34 1 0-40-22',
'M13 25l4-3v-6l6 1 4-5 5 5 6-1v7l5 3-5 6v5l-6-1-5 5-4-5-6 1v-6zM34 41a10 10 0 1 0 20 0a10 10 0 1 0-20 0M22 26a5 5 0 1 0 10 0a5 5 0 1 0-10 0',
'M10 30l42-16-12 34-12-10-6 7v-9zM22 36l30-22-24 24',
'M17 14q0 14 11 19v18M47 14q0 14-11 19v18M24 14q0 10 8 14 8-4 8-14M26 40h12M26 46h12',
'M11 17h42v30H11zM11 24h42M11 40h42M18 17v7m10-7v7m10-7v7m8-7v7M18 40v7m10-7v7m10-7v7m8-7v7',
'M12 19h40v9a4 4 0 0 0 0 8v9H12v-9a4 4 0 0 0 0-8zM39 20v24M21 32h10',
'M32 51Q35 18 13 19Q12 36 32 35Q29 12 52 13Q52 35 32 33M18 51h28',
'M14 16l27 35M20 12l27 35M27 11l26 30M11 41l26-30M17 47l27-35M23 51l27-35']
export function Seal({work}:{work:Work}){
 return <svg className="seal" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.55" aria-hidden><circle cx="32" cy="32" r="30" strokeWidth=".6"/><circle cx="32" cy="32" r="27" strokeDasharray="1 4"/><path d={marks[+work.id-1]}/></svg>
}
export const city=import.meta.env.BASE_URL.endsWith('/Inner-Universe/')?<a href="../web-apps/?view=map">도시로 돌아가기 ↗</a>:null
export function Lobby({draft}:{draft?:Draft}){
 return <main className="lobby">
 <div className="dawn" aria-hidden><div className="orrery"><i/><i/><b/></div></div>
 <div className="invitation"><div className="eyebrow"><span/> INNER UNIVERSE</div>
 <h1>내면의 우주</h1><p>오늘, 누구의 세계를 들여다볼까요?</p>
 <div className="actions"><a className="primary" href="#/gallery">천문관 열기 <ArrowRight size={19}/></a><a href="#/gallery/list">바로 작품 보기 <ChevronRight size={16}/></a></div>
 {draft&&<a className="resume" href={'#/work/'+draft.slug}>이어서 보기 · {catalog.find(w=>w.slug===draft.slug)?.title}</a>}
 </div><footer><span>한 사람의 마음속에는 하나의 우주가 존재합니다.</span>{city??<small>01 — 12　 /　 새벽의 천문관</small>}</footer></main>
}
export function Hall({list}:{list:boolean}){
 const [who,filter]=useState(0),[length,time]=useState(0),[lit,light]=useState(0)
 return <main className={'hall '+(list?'directory':'spatial')}>
 <div className="heading"><h1>{list?'전시 목록':'별의 회랑'}</h1><a href={list?'#/gallery':'#/gallery/list'}>{list?<Orbit/>:<AlignLeft/>}{list?'공간 탐험':'전시 목록'}</a></div>
 {list?<><div className="filters">{['모두','혼자','둘이','여럿'].map((l,i)=><button key={l} aria-pressed={who===i} onClick={()=>filter(i)}>{l}</button>)}<select aria-label="관람 시간" value={length} onChange={e=>time(+e.target.value)}><option value={0}>모든 시간</option><option value={1}>짧게 · 10분 이내</option><option value={2}>천천히 · 10분 초과</option></select></div>
 {catalog.filter(w=>(!who||w.participants.includes(who))&&(!length||(+w.time.split('~').at(-1)!<=10?1:2)===length)).map(w=><a className="listing" key={w.id} href={'#/work/'+w.slug} style={{color:w.color}}><Seal work={w}/><div><small>{w.id}　{attendance(w)} · {w.time}분　{w.theme}</small><h2>{w.title}</h2></div><p>{w.quote}<br/>{w.action}</p><ArrowUpRight/></a>)}
 {!catalog.some(w=>(!who||w.participants.includes(who))&&(!length||(+w.time.split('~').at(-1)!<=10?1:2)===length))&&<p>조건에 맞는 작품이 없어요. 시간을 바꿔 보세요.</p>}</>:
 <div className="arcades">{['나를 만나는 공간','서로를 만나는 공간','기억과 함께 만드는 공간'].map((title,i)=><section key={title}>
 <div className="sky"><svg viewBox="0 0 300 60" preserveAspectRatio="none" aria-hidden><path d="M38 40L112 12L187 32L262 18" fill="none" stroke="#fff8"/></svg>
 {catalog.slice(4*i,4*i+4).map((w,n)=><a key={w.id} style={{top:[40,12,32,18][n]+'px',color:w.color}} className={lit===+w.id?'lit':''} onFocus={()=>light(+w.id)} onMouseEnter={()=>light(+w.id)} aria-label={w.title+' 별'} href={'#/work/'+w.slug}>✦</a>)}</div>
 <h2>{title}</h2>
 <div className="shelf">{catalog.slice(4*i,4*i+4).map(w=><a key={w.id} style={{color:w.color}} className={lit===+w.id?'lit':''} onFocus={()=>light(+w.id)} onMouseEnter={()=>light(+w.id)} href={'#/work/'+w.slug}><Seal work={w}/><small>{w.id}</small><strong>{w.title}</strong></a>)}</div>
 </section>)}</div>}
 <div className="city">{city}</div></main>
}
