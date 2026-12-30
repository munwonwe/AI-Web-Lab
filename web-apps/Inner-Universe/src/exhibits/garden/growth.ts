export type Plant = { kind:number; col:number; row:number; id:number }
export type Bed = { seed:number; soil:number; heights:number[]; plants:Plant[]; weather:number; path:number[] }
export type State = { step:number; bed:Bed; season:number; kind:number; move:number; past:Bed[] }
export const soils = ['아침 이슬','한낮의 풀밭','저녁 해안']
export const weathers = ['햇빛','비','바람']
export const seasons = ['봄','여름','가을','겨울']
export const species = ['나무','꽃','돌','별빛','새싹']
export const meanings = ['소중한 기억','작은 행복','지나온 어려움','떠오르는 사람','앞으로 해보고 싶은 일']
export const bridges = ['함께 걸은 길','나누어 먹은 간식','한참 웃은 날','처음 만난 곳']
export const profiles = [
 [198,181,165,162,176,193,196,190,180],
 [165,178,194,205,214,201,178,158,150],
 [189,172,176,197,193,159,154,179,194]
]
export const W=600,H=356,cols=6,rows=3
export const freshBed=(seed:number):Bed=>({seed,soil:0,heights:profiles[0],plants:[],weather:0,path:[]})
export const fresh=(seed:number):State=>({step:0,bed:freshBed(seed),season:0,kind:0,move:-1,past:[]})
const pick=(v:unknown,max:number)=>typeof v==='number'&&Number.isInteger(v)&&v>=0&&v<max?v:0
export function safeBed(input:unknown):Bed|null{
 if(!input||typeof input!=='object')return null
 const b=input as Bed
 if(!Array.isArray(b.heights)||b.heights.length!==9||!Array.isArray(b.plants)||!Array.isArray(b.path))return null
 return {
  seed:typeof b.seed==='number'?b.seed>>>0:0, soil:pick(b.soil,3),weather:pick(b.weather,3),
  heights:b.heights.map(h=>Math.max(145,Math.min(218,Number(h)||180))),
  plants:b.plants.filter(Boolean).slice(0,18).map(p=>({kind:pick(p.kind,5),col:pick(p.col,cols),row:pick(p.row,rows),id:pick(p.id,99999)})),
  path:b.path.slice(0,2).map(x=>pick(x,99999))
 }
}
export function terrain(b:Bed,x:number){
 const r=Math.min(7.999,Math.max(0,x/W*8)),i=Math.floor(r)
 return b.heights[i]+(b.heights[i+1]-b.heights[i])*(r-i)
}
export function point(b:Bed,p:Plant) {
 const x=50+p.col*100
 return [x,terrain(b,x)+16+p.row*47]
}
export function place(b:Bed,kind:number,col:number,row:number,move=-1):Bed{
 const occupied=b.plants.find(p=>p.col===col&&p.row===row)
 if(occupied)return b
 if(move!==-1)return {...b,plants:b.plants.map(p=>p.id===move?{...p,col,row}:p)}
 return {...b,plants:[...b.plants,{kind,col,row,id:1+Math.max(0,...b.plants.map(p=>p.id))}]}
}
export function history(s:State,bed:Bed){
 return {...s,bed,past:[...s.past.slice(-29),s.bed],move:-1}
}
export function undo(s:State){
 return s.past.length?{...s,bed:s.past[s.past.length-1],past:s.past.slice(0,-1),move:-1}:s
}
const times=(n:number,fn:(i:number)=>string)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const f=(n:number)=>Number(n.toFixed(1))
function random(seed:number){
 let n=seed>>>0
 return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}
}
const palette=[
 ['#649766','#a6ae54','#b6c580','#df7284','#ffc4b1'],
 ['#184f47','#398755','#6f9d5c','#e69837','#e6c967'],
 ['#b34c26','#e9852b','#b78535','#9d3d38','#fbb05a'],
 ['#749697','#98a5a6','#a5b6bc','#9b7883','#fffdf7']
]
function drawPlant(b:Bed,p:Plant,season:number){
 const [x,y]=point(b,p),r=random(b.seed+p.id*9101),ink=palette[season]
 const wind=b.weather===2,sun=b.weather===0,rain=b.weather===1
 const leaf=(x:number,y:number,a:number,size:number,color:string)=>`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(size)}" ry="${f(size*.45)}" transform="rotate(${f(a)} ${f(x)} ${f(y)})" fill="${color}" opacity=".76"/>`
 function tree(x:number,y:number,len:number,a:number,depth:number):string {
  const nx=x+Math.sin(a)*len,ny=y-Math.cos(a)*len
  let line=`<path d="M${f(x)} ${f(y)}Q${f(nx-3)} ${f((y+ny)/2)} ${f(nx)} ${f(ny)}" stroke="#725141" stroke-width="${1+depth*1.45}" stroke-linecap="round" fill="none"/>`
  if(depth>0){
    const bias=sun?.13:wind?-.12:0
    line+=tree(nx,ny,len*(.64+r()*.16),a-.36-r()*.31+bias,depth-1)
    line+=tree(nx,ny,len*(.65+r()*.14),a+.31+r()*.31+bias,depth-1)
  }else if(season!==3){
    line+=times(4,i=>leaf(nx+r()*19-10,ny+r()*19-11,r()*160,6+r()*8,ink[i===3&&season===0?3:i%3]))
  }
  return line
 }
 const body=()=>{
  switch(p.kind){
   case 0:return tree(0,0,43+r()*9,wind?-.2:sun?.16:0,3)
   case 1:return '<path d="M0 0Q-11 -12 1 -42" stroke="#54724d" stroke-width="3" fill="none"/>'+leaf(-13,-20,28,12,ink[0])+leaf(5,-28,-31,11,ink[1])+times(8,i=>`<g transform="rotate(${i*45} 0 -42)">${leaf(0,-51,90,rain?15:season===3?5:9,ink[3+i%2])}</g>`)+'<circle cy="-42" r="6" fill="#ffbc40"/>'
   case 2:return '<path d="M-28 -4Q-17 -38 8 -31Q25 -28 25 -5Q-4 8 -28 -4" fill="#717678"/><path d="M-27 -6Q-8 -36 16 -25L-1 -12Z" fill="#c6baa6"/>'
   case 3:return '<circle cy="-71" r="32" fill="#f6ba35" opacity=".19"/><path d="M0 -99L7 -77L25 -71L7 -65L0 -42L-7 -65L-25 -71L-7 -77Z" fill="#cd7b22"/><circle cy="-71" r="6" fill="#fff7a9"/>'
   default:return '<path d="M0 0L-2 -24" stroke="#648656" stroke-width="3"/>'+leaf(-12,-28,24,16,ink[0])+leaf(10,-34,-42,18,ink[1])
  }
 }
 return `<g class="bot-sprout" transform="translate(${x} ${f(y)})"><ellipse rx="${season===1?42:27}" ry="6" fill="#263c36" opacity="${season===1?.29:.13}"/>${body()}${wind?times(5,i=>leaf(-14-i*8,-16-r()*35,18,3,ink[2])):''}</g>`
}
function drawBed(b:Bed,season:number,id:string,pot:boolean){
 const r=random(b.seed), sky=['#f2edcf','#f9ebc2','#efbb9a'][b.soil]
 const soil=['#a4bc82','#a8b257','#be9275'][b.soil]
 const ridge=times(9,i=>` ${i*75} ${b.heights[i]}`)
 const line='M0 '+b.heights[0]+' '+times(8,i=>`C${i*75+30} ${b.heights[i]} ${i*75+45} ${b.heights[i+1]} ${i*75+75} ${b.heights[i+1]} `)
 const path=b.path.map(i=>b.plants.find(p=>p.id===i))
 let trail=''
 if(path[0]&&path[1]){
  const [x,y]=point(b,path[0]),[X,Y]=point(b,path[1])
  trail=times(9,i=>`<ellipse cx="${f(x+(X-x)*(i+1)/10)}" cy="${f(y+(Y-y)*(i+1)/10+Math.sin((i+1)*.31)*12)}" rx="7" ry="4" fill="#e4d3a9" stroke="#81715b"/>`)
 }
 return `<defs><linearGradient id="gs${id}" x2="0" y2="1"><stop stop-color="${season===3?'#cbdde4':sky}"/><stop offset=".8" stop-color="#fff6d9"/></linearGradient></defs>
 <rect width="600" height="356" fill="url(#gs${id})"/>
 <circle cx="459" cy="${b.soil===2?122:71}" r="${b.weather===0?42:28}" fill="#f8c56f"/>
 ${times(3,i=>`<path d="M0 ${140+i*21}Q130 ${r()*95} 294 131T600 ${110+i*31}V290H0Z" fill="${['#8ca9a2','#6d9d97','#869674'][i]}" opacity=".32"/>`)}
 <path d="${line}V356H0Z" fill="${season===3?'#e2e6de':soil}"/>
 <path d="M${ridge}V356H0Z" fill="#805a32" opacity=".1" transform="translate(0 15)"/>
 ${times(100,()=>{const x=f(r()*600),y=f(terrain(b,x)+r()*155);return `<path d="M${x} ${y}q-2 -6 3 -10" fill="none" stroke="#536845" stroke-width="2" opacity=".23"/>`})}
 ${pot&&b.plants.length===1?(()=>{const [x,y]=point(b,b.plants[0]);return `<g transform="translate(${x} ${Math.min(304,y)})"><path d="M-35 0H35L24 39Q0 47 -24 39Z" fill="#b5684c"/><ellipse rx="37" ry="8" fill="#744939" stroke="#d28e68" stroke-width="5"/></g>`})():''}
 ${trail}${[...b.plants].sort((a,b)=>a.row-b.row).map(p=>drawPlant(b,p,season)).join('')}
 ${times(48,i=>`<g opacity=".6" transform="translate(${f(r()*600)} ${f(r()*340)})">${b.weather===1?'<path d="M0 0l-5 14" stroke="#63889f" stroke-width="2"/>':season===2?'<ellipse rx="5" ry="2" fill="#cc6b2c" transform="rotate(32)"/>':`<circle r="${i%4}" fill="${season===0?'#fff0cb':'white'}"/>`}</g>`)}
 ${times(225,()=>`<circle cx="${f(r()*600)}" cy="${f(r()*356)}" r="${f(1+r()*3)}" fill="#fffaf1" opacity=".12"/>`)}`
}
export function gardenArt(beds:(Bed|null)[],season:number,bridge=false,pot=false){
 const duo=beds.length===2
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${duo?1200:600} 356">${beds.map((b,i)=>`<svg x="${600*i}" width="600" height="356" viewBox="0 0 600 356">${b?drawBed(b,season,String(i),pot):'<rect width="600" height="356" fill="#ede5cf"/>'}</svg>`).join('')}
 ${duo?`<path d="M607 123Q551 202 608 266T585 376" fill="none" stroke="#94c7c4" stroke-width="27"/><path d="M608 123Q552 202 609 266T586 376" stroke="#c8eee5" fill="none" stroke-width="5"/>${bridge?'<path d="M525 257Q600 185 675 257" fill="none" stroke="#835339" stroke-width="15"/><path d="M525 244Q600 167 675 244" stroke="#f6cb7e" fill="none" stroke-width="7"/>':''}`:''}</svg>`
}
