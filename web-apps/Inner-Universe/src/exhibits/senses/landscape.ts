export const views=['비 오는 새벽','햇살의 초원','별바다','대나무 숲','눈 내리는 도시']
export const touch=['유리에 물길 그리기','바람결 바꾸기','물결 울리기','잎 사이로 빛 통과시키기','손바닥만큼 눈 지우기']
export const sounds=['rain','wind','water','leaf','wind']
export const elements=['빗방울','꽃씨','별빛','나뭇잎','눈송이']
export const initial={s:0,land:0,near:58,far:34,brightness:66,speed:48,other:-1,time:-1,portrait:false,points:[] as number[][]}
export type State=typeof initial
const sky=['#182a45','#408aad','#071432','#0c3837','#544569']
const glow=['#e79684','#ffe595','#d488b9','#e2de90','#ffbc9c']
const fog=['#526680','#977331','#1e456f','#647e47','#a08498']
const loop=(n:number,f:(i:number)=>string)=>Array.from({length:n},(_,i)=>f(i)).join('')
const rand=(n:number)=>Math.sin(n*123.456)*.5+.5
function buildings(snow:boolean){
 return loop(2,j=>loop(31,i=>{
 const x=i*42-13*j,y=290+rand(35+i*3)*142-j*129
 return `<g transform="translate(${x} ${y})"><rect width="44" height="430" fill="${j?snow?'#402e49':'#162940':snow?'#674965':'#344459'}"/>
 ${snow?'<path d="M0 0h44" stroke="#f8eef9" stroke-width="7"/>':''}
 ${loop(7,k=>rand(i*j+k)>.35?`<path d="M7 ${12+k*27}h${k%2?10:18}" stroke="${k%3?'#ffde9b':'#e49e77'}" stroke-width="11" opacity="${.34+rand(k+i)*.5}"/>`:'')}
 </g>`
 }))
}
function grass(x:number,wind:number){
 return loop(210,i=>{
 const xx=Math.round(i*6.1),y=Math.round(512+rand(i*4)*204),dx=Math.round((wind*.8+Math.sin(i*56)*.52)*(xx-x<0?-1:1)*57)
 return `<g transform="translate(${xx} ${y})"><path d="M0 0Q${dx} -65 ${dx} -92Q${dx+8} -40 4 0" fill="${['#8e9b46','#627931','#ced882','#dcaf42'][i%4]}"/>${i%4?'':`<circle cx="${dx}" cy="-91" r="7" fill="#fff1c2"/>`}</g>`
 })
}
function bamboo(){
 return loop(24,i=>{
 const x=i%2===0?i*21:1280-i*21
 return `<g transform="translate(${x} 720) rotate(${(i%2===0?1:-1)*(6+rand(i)*12)})" fill="${['#254f33','#47713c','#112e2a'][i%3]}" opacity="${.38+rand(i*17)*.6}"><rect x="-12" y="-900" width="24" height="980"/>${loop(6,j=>`<g transform="translate(0 ${-j*156})"><rect x="-15" width="30" height="6" fill="#081e21"/><path d="M0 0q43-60 114-54Q44-34 0 0M0 0q-23-75-86-91Q-44-39 0 0M0 2q91-9 127 14Q62 25 0 2"/></g>`)}</g>`
 })
}
export function backdrop(d:State,id:string){
 d={...d,points:d.points.slice(-35).map(([x,y])=>[Number(x)||0,Number(y)||0])}
 const l=d.land
 const pt=d.points.at(-1)||[630,460]
 const x=pt[0],y=pt[1],has=d.points.length>0
 const settings=`<defs><linearGradient id="${id}sky" x2="0" y2="1"><stop stop-color="${sky[l]}"/><stop offset=".58" stop-color="${glow[l]}"/><stop offset="1" stop-color="${fog[l]}"/></linearGradient><radialGradient id="${id}halo"><stop stop-color="#fff9dc"/><stop offset=".29" stop-color="${glow[l]}" stop-opacity=".72"/><stop offset="1" stop-color="${glow[l]}" stop-opacity="0"/></radialGradient><linearGradient id="${id}sea" x2="0" y2="1"><stop stop-color="${fog[l]}"/><stop offset="1" stop-color="${sky[l]}"/></linearGradient><mask id="${id}snow"><rect width="1280" height="720" fill="white"/>${d.points.map(([a,b])=>`<circle cx="${a}" cy="${b}" r="89" fill="black"/>`).join('')}</mask></defs>`
 const body=`<rect width="1280" height="720" fill="url(#${id}sky)"/><circle cx="710" cy="${l===1?157:284}" r="${148+d.far*3}" fill="url(#${id}halo)"/><circle cx="710" cy="${l===1?157:284}" r="${23+d.brightness*.44}" fill="#fff6c8"/>`
 const mountains=loop(3,j=>`<path d="M0 720V${247+74*j}${loop(20,i=>'L'+(i*69)+' '+Math.round(177+69*j+rand(i*9+j)*91))}V720Z" fill="${fog[l]}" opacity="${.26+.17*j}"/>`)
 const lake=`<rect y="386" width="1280" height="334" fill="url(#${id}sea)"/>${loop(120,i=>`<path d="M${Math.round(710+(rand(i)-.5)*i*3)} ${386+i*2.8}h${rand(2+i)*65}" stroke="#fceabc" stroke-width="${rand(i)*5}" opacity="${rand(i)*.55}"/>`)}`
 const scene=l===0?`${buildings(false)}${lake}<g fill="#0b192a"><path d="M0 605h1280v115H0ZM120 0h20v620h-20ZM1140 0h20v620h-20Z"/><path d="M445 563q0-23 17-23t17 23v48h-34zM474 565h16v30h-16Z"/></g><polyline fill="none" stroke="#daeff9" stroke-linecap="round" stroke-width="8" opacity=".74" points="${d.points.map(p=>p.join(',')).join(' ')}"/>`:
 l===1?`${mountains}<path d="M0 430Q320 301 720 412T1280 368V720H0Z" fill="#89934b"/><path d="M0 540Q700 330 1280 550V720H0Z" fill="#455f32"/>${grass(x,has?1:.15)}`:
 l===2?`${loop(119,i=>`<circle cx="${rand(i*31)*1280}" cy="${rand(i*9)*315}" r="${rand(i+1)*2+.8}" fill="#fff7df"/>`)}${mountains}${lake}${has?loop(6,i=>`<ellipse cx="${x}" cy="${Math.max(y,408)}" rx="${35+i*36}" ry="${7+i*9}" stroke="#fff3d1" stroke-width="${4-i*.53}" fill="none" opacity="${.9-i*.12}"/>`):''}<path d="M0 510L270 620L534 720H0ZM1280 577L889 696L755 720H1280Z" fill="#071830"/>`:
 l===3?`${mountains}<path d="M0 420Q660 357 1280 420V720H0Z" fill="#284537"/>${bamboo()}${has?`<path d="M744 0H792L${x+150} 720H${x-110}Z" fill="#fff3b1" opacity=".39"/><ellipse cx="${x}" cy="${y}" rx="295" ry="160" fill="url(#${id}halo)"/>`:''}`:
 `${buildings(true)}<path d="M0 503Q428 472 743 510T1280 556V720H0Z" fill="#c9bad1"/><g fill="#291c30"><rect x="532" y="306" width="11" height="313"/><path d="M512 302h50l-8-70h-33Z"/></g><circle cx="537" cy="272" r="128" fill="url(#${id}halo)"/><circle cx="537" cy="272" r="19" fill="#ffdc9e"/><rect width="1280" height="720" fill="#e8e7f9" opacity=".42" mask="url(#${id}snow)"/>`
 return settings+body+scene+`<rect width="1280" height="720" fill="#000a19" opacity="${(100-d.brightness)/166}"/>`
}
type Particle={x:number;y:number;r:number;c:string;dx:number;dy:number}
export function particles(d:State,t:number){
 const parts:Particle[]=[]
 for(const l of [d.land,d.other]){
 if(l<0)continue
 for(let i=0;i<60+Math.min(100,Number(d.near));i++){
 const k=i*67+l*29
 const s=t*(.25+rand(k)*.75)
 const x=((k*33+Math.sin(k+s/740)*34+(l===1||l===3?s*.18:0))%1320)-20
 const y=(k*71+s*[.54,.032,.004,.088,.11][l])%750-15
 const r=.68+rand(k*7)*2.1+d.near/54
 parts.push({x,y,r,c:['#bfeeff','#fff6c9','#fffddf','#b4d77c','#fff'][l],dx:[-6,4,0,10,0][l],dy:[26,-7,0,5,0][l]})
 }}
 return parts
}
export function frame(d:State){
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${d.portrait?'437.5 0 405 720':'0 0 1280 720'}">${backdrop(d,'fixed')}<g opacity=".78">${particles(d,d.time).map(({x,y,r,c,dx,dy})=>dx?`<path d="M${x} ${y}l${dx} ${dy}" stroke="${c}" stroke-width="${r}" stroke-linecap="round"/>`:`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('')}</g></svg>`
}
