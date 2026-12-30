import type {Path} from './story'
function lines(route:number[],color:string,dotted=false) {
 const y=route.reduce<number[]>((a,n,i)=>[...a,a[i]+(i===0?n-1:n?1:-1)*(i===0?102:i===1?52:28)],[240])
 return y.map((h,j)=>{
 const x=95+j*252
 return `<g>${!j?'':`<path d="M${x-252} ${y[j-1]}c126 0 126 ${h-y[j-1]} 252 ${h-y[j-1]}" fill="none" stroke="${color}" stroke-width="${dotted?5:11}" stroke-dasharray="${dotted?'10 10':'none'}"/>`}
 <circle cx="${x}" cy="${h}" r="${dotted?8:15}" fill="#1c2333" stroke="${color}" stroke-width="6"/></g>`
 }).join('')
}
export function map(paths:Path[]){
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 950 480">
 <defs><pattern id="ic-grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M0 32V0H32" fill="none" stroke="#b2bad4" opacity=".16"/></pattern></defs>
 <rect width="950" height="480" fill="#192231"/><rect width="950" height="480" fill="url(#ic-grid)"/>
 ${Array.from({length:12},(_,i)=>lines([i>>2,(i>>1)%2,i%2],'#323e51')).join('')}
 ${paths.map((r,j)=>lines(r.old,'#bda9b4',true)+lines(r.route,j?'#94dbed':'#ff8d6b')).join('')}
 ${[0,1,2,3].map(j=>`<g fill="#ffe6c4" font-family="monospace" font-size="22"><text x="${70+j*252}" y="39">0${j+1}</text></g>`).join('')}</svg>`
}
const icons=[
 '<circle cx="-26" r="22"/><path d="M-5 0H43V17M27 0V12"/>',
 '<path d="M-45 -23H45V-9a9 9 0 0 0 0 18V23H-45V9a9 9 0 0 0 0 -18Z M20 -20V20"/>',
 '<path d="M-30 -35H30V35H-30ZM-18 -33V32M-9 -15H18M-9 -4H18"/>',
 '<rect x="-41" y="-20" width="82" height="51" rx="11"/><path d="M-44 -6H44M-14 -20V-31H14V-20"/>',
 '<path d="M-17 -48L0 -13 17 -48M-36 -13H36V32H-36ZM-9 0H17M-9 12H17"/>',
 '<path d="M-42 -27H42V27H-42ZM-42 -27L0 7 42 -27"/>'
]
export function film(route:number[],step:number){
 const first=route[0]??1,last=route[2]??0,n=first*2+route[1],offset=first*80-80
 const sky=['#9d3e42','#325574','#5e4657'][first]
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1120 425">
 <defs><linearGradient id="ic-sky" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset=".76" stop-color="#ffb076"/><stop offset="1" stop-color="#f5dfb4"/></linearGradient>
 <radialGradient id="ic-beam"><stop stop-color="#ff6145"/><stop offset="1" stop-color="#ff5749" stop-opacity="0"/></radialGradient></defs>
 <rect width="1120" height="425" fill="url(#ic-sky)"/>
 <circle cx="${751+offset}" cy="${110+step*21}" r="81" fill="#ffe3ab"/>
 ${[0,1].map(k=>Array.from({length:24},(_,j)=>{
 const h=70+(j*37+step*14)%115,x=j*50-30
 return `<g transform="translate(${x} ${279-h+k*58})" fill="${k?'#273147':'#693746'}" opacity="${k?.88:.37}">
 <rect width="53" height="${h}"/><path d="M29 10V-18" stroke="#553941" stroke-width="4"/>
 ${Array.from({length:4},(_,m)=>`<path d="M6 ${17+m*14}H40" stroke="#ffc585" stroke-dasharray="4 ${5+(j+m)%5}" stroke-opacity=".${j%8+1}" stroke-width="5"/>`).join('')}</g>`
 }).join('')).join('')}
 <path d="M0 270L${567+offset} 219 1120 281V425H0Z" fill="#181f2e"/>
 ${[-1,0,1].map((v,j)=>`<path d="M485 455Q${478+v*50} 309 ${559+v*397} 229 M643 455Q${627+v*50} 309 ${574+v*397} 229" stroke="${j===first?'#ff8564':'#72808b'}" stroke-width="8" fill="none"/>`).join('')}
 <path d="M0 33Q334 140 1120 0M0 80Q554 155 1120 58" fill="none" stroke="#251c2c" stroke-width="3"/>
 <path d="M223 0V425" stroke="#111b2a" stroke-width="19"/>
 <rect x="156" y="63" width="134" height="213" rx="54" fill="#161c2b" stroke="#704553" stroke-width="6"/>
 <circle cx="223" cy="124" r="102" fill="url(#ic-beam)"/><circle cx="223" cy="124" r="39" fill="#ff7350"/>
 <circle cx="223" cy="215" r="40" fill="#1f3345" stroke="#384057" stroke-width="5"/>
 <g class="ic-car" transform="translate(${340+offset+last*54} ${248-step*4})">
 <path d="M0 0H302L355 34V63H0Z" fill="#f4caaa"/><path d="M0 45H354" stroke="#a03530" stroke-width="11"/>
 <path d="M8 21H294" stroke="#292638" stroke-width="22" stroke-dasharray="22 8"/><path d="M307 13L332 32H307Z" fill="#273243"/></g>
 ${icons[n]?`<g transform="translate(921 283) rotate(-14) scale(1.62)" fill="none" stroke="#ffe8b5" stroke-width="4"><circle r="61" fill="#272236"/>${icons[n]}</g>`:''}
 </svg>`
}
