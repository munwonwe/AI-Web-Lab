export type Cut={time:number;place:number;prop:number;owner?:number}
export const times=['새벽','한낮','노을','한밤'], places=['빈 운동장','식탁','바닷가','복도'], props=['자전거','빈 컵','젖은 신발','종이비행기']
export const describe=(c:Cut)=>[times[c.time],places[c.place],props[c.prop]].join(' · ')
export const suggest=(cuts:Cut[])=>cuts.length?places[cuts[0].place]+'에서 만난 '+props[cuts[cuts.length-1].prop]:'불이 꺼진 뒤'
export const transition=(cuts:Cut[])=>!cuts.length?'빈 영사실':cuts.length===1?'단편 · 멀어지는 카메라':cuts[0].prop===cuts[cuts.length-1].prop?'매치 컷':cuts.some(c=>c.time!==cuts[0].time)?'빛의 디졸브':'이어 붙이기'
export const repeat=(n:number,f:(i:number)=>string)=>Array.from({length:n},(_,i)=>f(i)).join('')
const objects=[
'<g fill="none" stroke="currentColor" stroke-width="4"><circle r="31" cx="-52"/><circle r="31" cx="52"/><path d="M-52 0H0L-23 -62H-38M-52 0L-19 -45H34L0 0M52 0L27 -70H44"/></g>',
'<ellipse cy="28" rx="65" ry="11" opacity=".28"/><path d="M-38 -39Q-34 37 0 32Q34 31 38 -39M29 -26Q77 -45 43 -3L30 2"/><ellipse cy="-38" rx="38" ry="9" fill="#efc898"/><ellipse cy="-38" rx="32" ry="7"/>',
'<path d="M-64 -27l28 5 34 29 4 14h-78zM12 -18h33l30 27v11H9z"/><path d="M-75 17h76m9 0h66m-109 -32l-8 13m17 -6l-8 12" stroke="#ffe7be" stroke-width="5"/>',
'<path fill="#f9e6bd" d="M-88 -14L90 -60L-23 35L-19 2Z"/><path fill="#b6815b" d="M-19 2L90 -60L-10 14L-23 35Z"/>'
]
export function frame(c:Cut,id:string){
 const [sky,haze,ground]=[['#35475c','#f6cb9f','#946260'],['#30889c','#fff1bc','#94613a'],['#873b57','#ffb35e','#793638'],['#111a31','#5f6890','#302b45']][c.time]
 const scenes=[
 '<path d="M0 185H640V320H0Z" fill="'+ground+'"/><path d="M55 211V124H214V211M0 245Q200 175 640 224M0 279Q300 193 640 259" fill="none" stroke="#fff2bc" stroke-width="4"/>'+repeat(14,i=>'<path d="M'+(55+i*12)+' 125v67" stroke="white" opacity=".35"/>'),
 '<path fill="'+ground+'" d="M0 0H640V320H0ZM110 0V153H535V0Z" fill-rule="evenodd"/><path d="M325 0v175M155 210v-79h80v79M425 210v-79h80v79" fill="none" stroke="#401b24" stroke-width="15"/><path d="M60 188H580L640 320H0Z" fill="#cb8353"/>'+repeat(8,i=>'<path d="M0 '+(201+i*16)+'h640" stroke="#9c6242"/>'),
 '<path fill="#1d5865" d="M0 158H640V320H0Z"/><path fill="'+ground+'" d="M0 295Q180 172 640 224V320H0Z"/>'+repeat(50,i=>'<path d="M'+(i*113%610)+' '+(164+i*17%52)+'h'+(8+i%20)+'" stroke="#ffecc5"/>'),
 '<path d="M0 0L265 119V165L0 320ZM640 0L375 119V165L640 320ZM0 320L265 165H375L640 320Z" fill="'+ground+'"/>'+repeat(7,i=>'<path d="M0 0V245M520 0V245M0 0H520" transform="translate('+(60+i*34)+' '+(18+i*17)+') scale('+(1-i*.14)+')" fill="none" stroke="#342239" stroke-width="9"/>')
 ]
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 320"><defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset=".58" stop-color="${haze}"/></linearGradient></defs><path fill="url(#${id})" d="M0 0H640V320H0Z"/><circle cx="${[178,320,455,483][c.time]}" cy="${[120,44,134,62][c.time]}" r="35" fill="#ffeabb"/>${scenes[c.place]}<g transform="translate(319 242)" fill="#291523" color="#291523">${objects[c.prop]}</g>${repeat(110,i=>`<circle cx="${i*57%638}" cy="${i*i*71%313}" r="${i%4*.6}" fill="#fff5cb" opacity=".26"/>`)}<rect width="636" height="316" x="2" y="2" fill="none" stroke="#472224" stroke-width="6"/></svg>`
}
export function poster(cuts:Cut[]){
 const cols=cuts.length<=3?1:2
 const w=cols===1?540:266,h=w/2
 const strip=cuts.map((c,i)=>`<svg x="${30+i%cols*274}" y="${106+Math.floor(i/cols)*(h+8)}" width="${w}" height="${h}" viewBox="0 0 640 320">${frame(c,'strip'+i)}</svg>`).join('')
 const length=cuts.length===1?760:Math.max(820,180+Math.ceil(cuts.length/cols)*(h+8))
 const gold='#efbc82'
 const insignia=`<g transform="translate(300 ${cuts.length?535:236})" stroke="${gold}" stroke-width="3" fill="none"><circle r="112"/><circle r="93"/>${repeat(6,i=>`<circle transform="rotate(${i*60})" cy="60" r="21"/>`)}<circle r="16"/><path d="M0 112Q145 144 184 23"/></g>`
 const seats=repeat(18,i=>`<rect x="${45+i%6*86}" y="${465+Math.floor(i/6)*90}" width="78" height="80" rx="20" fill="#80323a"/>`)
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 ${length}"><rect width="600" height="${length}" fill="#2a111f"/>${repeat(Math.floor(length/14),i=>`<path d="M10 ${7+i*14}h12m558 0h12" stroke="#d5a774" stroke-width="8"/>`)}
 <text x="300" y="63" font-size="21" fill="${gold}" text-anchor="middle" letter-spacing="8">CINÉMA • 09</text>${strip}${cuts.length<2?insignia:''}${!cuts.length?seats:''}
 <text x="300" y="${length-36}" font-size="17" text-anchor="middle" fill="${gold}" letter-spacing="6">FIN　 /　${String(cuts.length).padStart(2,'0')}</text></svg>`
}
