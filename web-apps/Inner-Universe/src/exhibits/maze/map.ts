export const doors=['나무문','검은 문','거울문']
export const objects=['집 열쇠','빈 공책','손전등','빈손']
export const routes=['발자국을 좇기','실을 되감기','멈춰 살피기']
export const paths=['서랍 속 예전 메모','내가 그린 길','빛에 잠긴 벽화','두 손으로 들어 올린 창문']
export const glow=['#ffbe72','#93d4fe','#c1f6e9']
export type Way={door:number;item:number;path:number}
export const nodes=(w:Way)=>[doors[w.door],objects[w.item],routes[w.path],paths[w.item]]
export function chart(w:Way,old?:Way){
 const points=(v:Way)=>[[60,337],[90+v.door*45,220-v.door*60],[260,100+v.item*67],[421,311-v.path*100],[510+v.item*18,70+v.item*48],[657,194]]
 const thread=(v:Way)=>points(v).map(([x,y],i)=>i?' H'+x+' V'+y:'M'+x+' '+y).join('')
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 400">
 <rect width="720" height="400" fill="#121d2d"/>
 <g stroke="#d7a87c" fill="none"><rect x="10" y="10" width="700" height="380"/><rect x="16" y="16" width="688" height="368"/>
 ${Array.from({length:23},(_,i)=>`<path stroke-opacity=".56" d="M${32+i*29} 370v-${24+17*(i*3%13)}h${i%2?-13:15}v-55h-11 M${32+i*29} 30v${20+17*(i%7)}h12v35"/>`).join('')}
 ${old?`<path d="${thread(old)}" stroke="#f9d3b1" stroke-width="4" stroke-dasharray="4 8" opacity=".55"/>`:''}
 <path d="${thread(w)}" stroke-width="13" stroke="#132031"/><path d="${thread(w)}" stroke-width="5" stroke="#ff765d"/>
 ${points(w).map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="15" fill="#0e1828" stroke-width="2"/><circle cx="${x}" cy="${y}" r="${i===1?7+w.door*2:6}" fill="${glow[w.door]}"/>`).join('')}
 <path d="M649 223l4-16a13 13 0 1 1 8 0l4 16z" fill="#ffddae"/></g></svg>`
}
