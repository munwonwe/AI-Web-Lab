export const reminders=['찻잔','접힌 우산','낡은 장갑']
export const destinations=['아침 산책','늦은 저녁 한 끼','조용한 휴일','함께 배우는 시간']
export const memories=['비 오던 하굣길','끝없이 웃던 식탁','혼자 해낸 오후']
export const phrases=['늦어도 돼','잘 돌아왔어','조금만 더 듣고 싶어']
export const gifts=['나에게','함께 온 사람에게','아무에게도 지정하지 않기']
export const stories=[
 '찻잔의 물이 식을 때까지, 한 번도 말을 끊지 않고 들어 준 사람이 있었습니다.',
 '길이 끝나는 곳까지 우산이 기울어 있었습니다. 두 사람의 운동화가 나란히 젖었습니다.',
 '한쪽 장갑을 건네받았습니다. 말없이 상자를 함께 옮기고 나니 해가 떠 있었습니다.'
]
export type State={ step:number; imaginary:boolean; object:number; thanks:string; phrase:string; memory:string; ticket:number; to:number; publish:string[] }
export const initial:State={step:-1,imaginary:true,object:-1,thanks:'',phrase:'',memory:'',ticket:-1,to:2,publish:[]}
export const lines=(s:State)=>[s.thanks.trim()&&'그때 '+s.thanks.trim()+' 해주어서 고마웠어.',s.phrase.trim(),s.memory.trim(),destinations[s.ticket]].filter(Boolean)
export function changeCar(s:State,step:number,skip=false):State{
 const empty=skip?[{object:-1,thanks:''},{phrase:''},{memory:''},{ticket:-1,to:2}][s.step]:{}
 return {...s,...empty,step,publish:[]}
}
const times=(count:number,fn:(i:number)=>string)=>Array.from({length:count},(_,i)=>fn(i)).join('')
function skyline(){
 return times(21,i=>{
 const h=35+(i*27)%83
 return `<g transform="translate(${40*i} ${248-h})"><path d="M0 0H38V${h}H0Z" fill="${['#293354','#182339','#3a405e'][i%3]}"/>${times(Math.floor(h/15)*3,j=>
 `<path stroke="${(j+i*7)%5===0?'#f4b567':'#656080'}" d="M${6+j%3*11} ${9+Math.floor(j/3)*15}h5" stroke-width="4"/>`)}
 ${i%4?'':'<path d="M18 0v-30" stroke="#272e4e" stroke-width="3"/><circle cx="18" cy="-30" r="2" fill="#ff846e"/>'}</g>`
 })
}
export function windowArt(dawn:boolean){
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 300" preserveAspectRatio="xMidYMid slice">
 <defs>
 <linearGradient id="railDawn" x2="0" y2="1"><stop stop-color="${dawn?'#709bc3':'#0c1435'}"/><stop offset=".65" stop-color="${dawn?'#ffc99f':'#55416e'}"/><stop offset="1" stop-color="#1a1e3a"/></linearGradient>
 <radialGradient id="railLight"><stop stop-color="#ffdf98" stop-opacity=".8"/><stop offset="1" stop-color="#ffab83" stop-opacity="0"/></radialGradient>
 </defs><path d="M0 0H840V300H0Z" fill="url(#railDawn)"/>
 ${times(58,i=>`<circle cx="${i*i*13%840}" cy="${i*33%100}" r="${i%4*.42}" fill="#ffead1" opacity=".68"/>`)}
 <circle cx="610" cy="${dawn?125:66}" r="105" fill="url(#railLight)"/>
 <circle cx="610" cy="${dawn?125:66}" r="${dawn?35:19}" fill="#fff4cc"/>
 <g class="rail-mountains">${times(2,i=>`<g transform="translate(${840*i})"><path d="M0 128L80 144L178 90L234 127L333 102L437 146L553 113L662 170L767 120L840 128V255H0Z" fill="${dawn?'#a18291':'#2c2b50'}"/><path d="M0 182L161 142L290 186L453 131L546 171L793 152L840 182V251H0Z" fill="${dawn?'#715e76':'#252645'}"/></g>`)}</g>
 <g class="rail-city">${times(2,i=>`<g transform="translate(${840*i})">${skyline()}</g>`)}</g>
 <path fill="#313650" d="M0 243H840V300H0Z"/>
 ${times(60,i=>`<path d="M${i*83%829} ${247+i*13%51}h${10+i%44}" stroke="${i%4?'#756581':'#dc9865'}" stroke-width="2"/>`)}
 <g class="rail-posts">${times(2,i=>`<g transform="translate(${840*i})"><path d="M0 228H840M0 269H840M21 0V300M595 0V300M626 0V300" fill="none" stroke="#0c1828" stroke-width="10"/>${times(12,j=>`<path d="M${j*70} 228v72" stroke="#121c30" stroke-width="7"/>`)}<path d="M21 34h54" stroke="#151728" stroke-width="6"/><ellipse fill="#ffdaa0" cx="68" cy="38" rx="16" ry="4"/><circle cx="68" cy="38" r="46" fill="url(#railLight)"/></g>`)}</g>
 <path d="M45 0L155 0L-25 300H-100ZM179 0H195L29 300H13Z" fill="white" opacity=".05"/>
 ${times(82,i=>`<path d="M${i*67%840} ${i*i%298}l${3+i%6} -2" stroke="#bceafa" opacity=".34"/>`)}
 </svg>`
}
export const souvenirs=[
 '<path d="M15 40H72Q70 80 44 80Q18 80 15 40Z" fill="#f9ddaa"/><path d="M70 47Q101 47 66 68" fill="none" stroke="#f9ddaa" stroke-width="6"/><ellipse cx="43" cy="40" rx="28" ry="5" fill="#835235"/><path d="M37 27q-10 -6 0 -11t-2 -12M52 24q7 -9 0 -14" fill="none" stroke="#fff4d2" stroke-width="2"/>',
 '<g transform="rotate(30 50 50)"><path d="M35 16q0 -19 13 0v79" fill="none" stroke="#f8bd79" stroke-width="5"/><path fill="#e85f49" d="M30 23H66L49 90Z"/><path d="M40 21L48 85L55 22" fill="#9a3a45"/></g>',
 '<path d="M31 84Q12 62 8 34Q15 27 23 41V13Q30 7 34 25V8Q41 0 45 22V12Q52 6 55 25Q63 9 66 22L59 75Z" fill="#c1896d"/><path d="M30 80L66 70" stroke="#f4cda6" stroke-width="14"/>',
 '<path d="M20 36H77V85H20Z" fill="#d38e4f" stroke="#ffd090" stroke-width="2"/><path d="M38 36V23H59V36M20 51H77M32 36V85M65 36V85" fill="none" stroke="#664031" stroke-width="5"/>'
]
export function ticketArt(letters:number,object:number){
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 396">${windowArt(true)}
 <path d="M0 221H720Q720 235 731 235Q742 235 742 221H840V396H742Q742 382 731 382Q720 382 720 396H0Z" fill="#ffe8bf"/>
 ${times(13,i=>`<circle cx="731" cy="${241+i*11}" r="2" fill="#775045"/>`)}
 <g fill="#332436" font-family="monospace"><text x="32" y="266" font-size="17" letter-spacing="6">NIGHT LINE　 /　10</text>
 <text x="29" y="325" font-size="52">02:17</text><path d="M222 305H475l-19 -13" stroke="#332436" stroke-width="3" fill="none"/><text x="535" y="325" font-size="46" font-family="sans-serif">현재역</text>
 ${times(29,i=>`<path d="M${32+i*7} 348v29" stroke="#332436" stroke-width="${1+i%5}"/>`)}
 ${times(Math.max(1,letters),i=>`<circle cx="${679-i*20}" cy="356" r="7"/>`)}</g>
 <g transform="translate(746 267) scale(.92)">${letters?'<rect y="16" width="92" height="60" fill="#d3956d"/><path d="M0 16L46 57L92 16" fill="#f1ba81"/>':souvenirs[object]??'<circle cx="46" cy="43" r="21" fill="#704857"/>'}</g></svg>`
}
