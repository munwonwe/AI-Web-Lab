export const names=['기쁨','그리움','후회','분노','평온','외로움','이름 모를 감정']
export const textures=['금박','푸른 물결','보라 안개','붉은 불씨','초록 잎','은빛 눈']
export const colors=['#ffc343','#3275db','#a168d7','#fe563c','#4dc984','#c1dce9']
export const homes=['선반에 두기','창가에서 바라보기','흐르는 물에 띄우기']
export const modes=['돌려 섞기','가만히 층 만들기','두 병으로 나누기']
export type Mix={selected:number[];strength:number[];mode:number;color:string;texture:number;home:number[];time:number}
export function groups(d:Mix){
 return d.mode===2?[d.selected.length===1?d.selected:d.selected.slice(0,1),d.selected.length===1?d.selected:d.selected.slice(1)]:[d.selected]
}
const loop=(n:number,cb:(i:number)=>string)=>Array.from({length:n},(_,i)=>cb(i)).join('')
export function glass(d:Mix,end=false){
 d={...d,color:/^#[a-f0-9]{6}$/i.test(d.color)?d.color:"#f395bb",strength:d.strength.map(n=>Math.max(1,Math.min(100,Number(n)||1)))}
 const light=['#fff0a9','#ffbf8c','#bcdfff','#bcacf3'][d.time]
 const bottles=groups(d).map((group,k)=>{
 const x=d.mode===2?260+280*k:400
 const sum=group.reduce((a,b)=>a+d.strength[b],0)
 const height=Math.min(199,65+sum*1.32)
 let y=410
 const liquid=group.map((v,j)=>{
 const c=colors[v]||d.color
 const h=d.mode===0?height:height*d.strength[v]/sum
 if(d.mode===0)y=410
 y-=h
 const tex=v===6?d.texture:v
 return `<g><rect x="-130" y="${y}" width="260" height="${h+1}" fill="${c}" opacity="${d.mode===0?.28+d.strength[v]/210:.78}"/><ellipse cy="${y}" rx="116" ry="9" fill="${c}"/>${loop(8+Math.floor(d.strength[v]/4),i=>`<g fill="#fff1b7" opacity="${.4+i%5*.11}" transform="translate(${Math.sin(i*8+v*5+j)*94} ${y+((i*71+v*33)%103)/103*h}) scale(${.5+i%6*.16})">${['<path d="M0-6L4 0L0 6L-4 0Z"/>','<path d="M-15 0q8-7 15 0t15 0" fill="none" stroke="white" stroke-width="2"/>','<circle r="17" opacity=".2"/>','<path d="M0 5Q-8 0 2-12Q8 0 0 5Z"/>','<path d="M-5 6Q-9-5 7-7Q8 2-5 6Z"/>','<path d="M-6 0H6M0-6V6M-4-4L4 4M-4 4L4-4" stroke="white" stroke-width="2"/>'][tex]}</g>`)}</g>`
 }).join('')
 const path=k?'M-35 138V192L-120 365Q-131 418-89 418H89Q131 418 120 365L35 192V138Z':'M-39 138V178Q-140 211-111 354Q-106 418-68 418H68Q106 418 111 354Q140 211 39 178V138Z'
 if(end&&d.home[k]===2)return `<g transform="translate(${x} 455)" stroke="${light}" fill="none">${loop(5,i=>`<ellipse rx="${27+i*25}" ry="${3+i*4}" opacity="${1-i*.18}"/>`)}</g>`
 return `<g transform="translate(${x} ${end&&d.home[k]===1?-68:0})"><ellipse cy="423" rx="126" ry="12" fill="#000" opacity=".48"/><clipPath id="aClip${k}"><path d="${path}"/></clipPath>
 <g clip-path="url(#aClip${k})"><g class="aLiquid">${liquid}</g></g>
 <path d="${path}" stroke="#b0dadb" stroke-width="3" fill="url(#aGlass)"/><path d="M-83 257Q-65 206-31 200M75 382l9-27" stroke="white" opacity=".62" stroke-linecap="round" stroke-width="8" fill="none"/>
 <rect x="-49" y="125" width="98" height="26" rx="9" fill="url(#aGlass)" stroke="#dafaff"/>
 <path d="M-32 110h64l-6 38h-52Z" fill="#af7953" stroke="#e8b98a"/><ellipse cy="110" rx="32" ry="7" fill="#f4c282"/>
 ${end&&d.home[k]===1?`<path d="M-95 420L-26 522H160L97 420Z" fill="${colors[group[0]]||d.color}" opacity=".65"/>`:''}</g>`
 }).join('')
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 540"><defs>
 <linearGradient id="aGlass"><stop stop-color="#baf7ff" stop-opacity=".68"/><stop offset=".13" stop-color="#baf7ff" stop-opacity=".1"/><stop offset=".8" stop-color="#fff" stop-opacity=".03"/><stop offset=".98" stop-color="#a0dfff" stop-opacity=".58"/></linearGradient>
 <radialGradient id="aLight"><stop stop-color="${light}" stop-opacity=".82"/><stop offset="1" stop-color="#162c39" stop-opacity="0"/></radialGradient></defs>
 <rect width="800" height="540" fill="#0b1924"/>
 ${loop(4,i=>`<path d="M0 ${80+i*100}h800" stroke="#533b32" stroke-width="13"/>${loop(38,j=>`<rect x="${j*22}" y="${i*100+j%4*6}" width="16" height="${73-j%4*6}" fill="${['#183540','#372d33','#29333d','#1c252d','#253539'][(i+j)%5]}"/>`)}`)}
 <path d="M300 360V110a115 115 0 1 1 230 0V360Z" fill="${light}" opacity=".65"/><path d="M415 0V360M300 123H530M300 254H530" stroke="#172937" stroke-width="13"/>
 <path d="M51 412L135 25M130 412L214 25${loop(8,i=>'M'+(59+i*10)+' '+(377-i*46)+'h80')}" stroke="#87614a" stroke-width="10"/>
 <rect y="414" width="800" height="130" fill="${end&&d.home.includes(2)?'#194154':'#50352b'}"/>
 <ellipse cx="${290+d.time*65}" cy="160" rx="410" ry="440" fill="url(#aLight)"/>
 ${loop(79,i=>`<circle cx="${(i*141)%780}" cy="${(i*37)%518}" r="${i%3+.5}" fill="#ffeda9" opacity=".65"/>`)}
 ${bottles}</svg>`
}
