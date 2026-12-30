export const inks=['남청','산호','쑥','겨자','자두','비취']
const pigments=['#205177','#bc473d','#647642','#c57c17','#774064','#1c7974']
export const grains=['올곧은 실','비껴난 실','가로지른 실']
export const patterns=['떠오르는 해','바다의 파도','밤의 별','이어진 산','둥근 꽃']
export const questions=['처음 왔을 때 무엇이 눈에 들어왔나요?','한 번 더 보고 싶은 장면은?','여기서 편하게 느끼는 순간은?','함께 있을 때 듣고 싶은 말은?','다음에는 무엇을 해볼까요?']
export const options=[
 ['커다란 창','낮은 탁자','노란 전등'],
 ['함께 걷던 뒷모습','웃음이 번진 저녁','기다리던 아침'],
 ['잠시 말이 없을 때','천천히 식사할 때','무언가 같이 만들 때'],
 ['여기 앉아도 돼','오늘은 쉬어도 돼','같이 가자'],
 ['걷고 싶은 길 그리기','한 끼 함께 만들기','서로의 그림 구경하기']
]
export const alias=['△','◎','◇','□','☆','⌁']
export type Piece={ink:number;grain:number;motif:number;words:string[];title:string}
export type Position={rotate:number;swap:number}
export type Consent={piece:boolean;words:boolean;_vote:boolean}
export type Choice={_mutual:(boolean|null)[]}
export const blank=():Piece=>({ink:-1,grain:-1,motif:-1,words:Array(5).fill(''),title:''})
function index(n:number,max:number){return Number.isInteger(n)&&n>=0&&n<max?n:-1}
export function clean(x:unknown):Piece{
 const v=x as Piece
 return {ink:index(v?.ink,6),grain:index(v?.grain,3),motif:index(v?.motif,5),title:typeof v?.title==='string'?v.title.slice(0,32):'',words:questions.map((_,i)=>typeof v?.words?.[i]==='string'?v.words[i].slice(0,54):'')}
}
export function publicPiece(p:Piece,color:boolean,pattern:boolean,allowed:boolean[],title:boolean):Piece{
 return {ink:color?p.ink:-1,grain:pattern?p.grain:-1,motif:pattern?p.motif:-1,title:title?p.title.trim():'',words:p.words.map((w,i)=>allowed[i]?w.trim():'')}
}
export function revise(pieces:Piece[],consent:Consent[]){
 return pieces.map((p,i)=>consent[i]?.piece?publicPiece(p,true,true,questions.map(()=>consent[i]?.words===true),consent[i]?.words===true):blank())
}
export function shuffled(count:number,seed:number){
 const order=Array.from({length:count},(_,i)=>i)
 let n=seed>>>0
 for(let i=count-1;i>0;i--){
  n=(Math.imul(n,1103515245)+12345)>>>0
  const j=n%(i+1)
  ;[order[i],order[j]]=[order[j],order[i]]
 }
 return order
}
export function arrange(count:number,seed:number,positions:Position[]){
 const order=shuffled(count,seed)
 positions.forEach((p,i)=>{
  const from=order.indexOf(i),to=index(p?.swap,count)
  if(from>=0&&to>=0)[order[from],order[to]]=[order[to],order[from]]
 })
 return order
}
export const candidates=(pieces:Piece[])=>[...new Set(pieces.map(p=>p.words[4]).filter(Boolean))]
export function agreed(pieces:Piece[],choices:Choice[],surviving:Piece[]){
 const retained=candidates(surviving)
 return candidates(pieces).filter((x,i)=>retained.includes(x)&&choices.length===pieces.length&&choices.every(c=>c?._mutual?.[i]===true))
}
export const present=(p:Piece)=>p.ink>=0||p.motif>=0||p.words.some(Boolean)||!!p.title
export function ending(pieces:Piece[],actions:string[]){
 return actions.length?'다음 장면이 있는 그림':pieces.some(present)?'함께 짠 저녁':'여백이 있는 무제 판화'
}
const times=(n:number,fn:(i:number)=>string)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const motif=[
 '<circle r="39" fill="currentColor"/>'+times(16,i=>`<path d="M0 -48v-23" stroke="currentColor" stroke-width="6" transform="rotate(${i*22.5})"/>`),
 times(6,i=>`<path d="M-66 ${i*19-48}q18 -24 34 0t34 0t34 0t34 0" stroke="currentColor" stroke-width="6" fill="none"/>`),
 '<path d="M0 -79L16 -17L78 0L17 16L0 78L-17 16L-78 0L-16 -17Z" fill="currentColor"/><circle r="46" stroke="currentColor" stroke-width="3" fill="none"/>',
 '<path d="M-77 40L-32 -37L-7 0L27 -61L77 40ZM-78 53H79" fill="none" stroke="currentColor" stroke-width="7"/>',
 times(7,i=>`<ellipse cy="-39" rx="14" ry="32" fill="currentColor" transform="rotate(${360*i/7})"/>`)
]
export function tile(p:Piece,rot:number,id:string){
 const color=pigments[p.ink]||'#ead5ae',accent=p.ink<0?'#815237':'#fff0c6'
 const angle=[0,36,90][p.grain]||0
 return `<defs><pattern id="tw${id}" width="13" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(${angle})"><path stroke="#180e17" opacity=".14" stroke-width="3" d="M0 0H13M6 4V10"/><path stroke="#fff9c5" opacity=".27" d="M0 4H13M0 7H6"/></pattern></defs>
 <path d="M0 0H200V200H0Z" fill="${color}"/><path d="M9 9H191V191H9Z" fill="none" stroke="${accent}" opacity=".6" stroke-width="2" stroke-dasharray="5 5"/>
 <g color="${accent}" transform="translate(100 100) rotate(${Math.max(0,index(rot,4))*90})">${motif[p.motif]||''}</g>
 <path d="M0 0H200V200H0Z" fill="url(#tw${id})"/>
 ${times(12,i=>`<path d="M${i*16+4} 0v15M${i*16+4} 185v15" stroke="#f6d7ab" opacity=".36" stroke-width="4"/>`)}`
}
export function table(count:number,me:number,p:Piece,seed:number){
 const order=shuffled(count,seed)
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 390">
 <defs><radialGradient id="woodTable"><stop stop-color="#ab6d48"/><stop offset=".91" stop-color="#74432b"/><stop offset="1" stop-color="#402525"/></radialGradient></defs>
 <ellipse cx="400" cy="209" rx="381" ry="179" fill="#30181b"/><ellipse cx="400" cy="186" rx="381" ry="179" fill="url(#woodTable)" stroke="#b78350" stroke-width="5"/>
 ${times(23,i=>`<ellipse cx="400" cy="188" rx="${i*16}" ry="${i*7.5}" fill="none" stroke="#eec28c" opacity=".17"/>`)}
 ${times(count,i=>{
  const theta=i*2*Math.PI/count+Math.PI/2,active=order[i]===me
  const x=400+Math.cos(theta)*249,y=185+Math.sin(theta)*103
  return `<g transform="translate(${x} ${y}) rotate(${i*360/count}) scale(.68 .52) translate(-100 -100)"><rect x="-9" y="-9" width="218" height="218" rx="5" fill="${active?'#f6d38a':'#c29462'}" stroke="#492f27" stroke-width="7"/>${active?tile(p,0,'active'):'<path d="M0 48Q80 86 196 39M0 143Q120 123 194 136M0 188Q89 167 194 180" stroke="#8f5d3b" stroke-width="4" opacity=".5" fill="none"/>'}</g>`
 })}
 <circle cx="400" cy="185" r="39" fill="#3e2826"/><circle cx="400" cy="185" r="30" fill="#f4bd74"/><circle cx="400" cy="185" r="18" fill="#fff0ce"/></svg>`
}
export function weave(pieces:Piece[],seed:number,positions:Position[],animate=false){
 const n=pieces.length,order=arrange(n,seed,positions),cols=n===4?2:n===6?3:n,rows=n/cols,w=cols*200+58,h=rows*200+72
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">
 <rect width="${w}" height="${h}" fill="#392324"/>
 <path d="M11 14H${w-11}V${h-14}H11Z" fill="#e8c392" stroke="#af6d46" stroke-width="7"/>
 ${order.map((original,i)=>`<g transform="translate(${i%cols*200+29} ${Math.floor(i/cols)*200+36})"><g class="${animate?'loom-spin':'loom-print'}">${tile(pieces[original],positions[original]?.rotate??0,'art'+i)}</g></g>`).join('')}
 ${times(cols*18,i=>`<path d="M${i*11+32} 17v18M${i*11+32} ${h-36}v20" stroke="${i%2?'#784934':'#fff2c9'}" stroke-width="3"/>`)}
 ${times(rows*20,i=>`<path d="M19 ${i*10+40}h${w-38}" stroke="#fff2ce" stroke-opacity=".24" stroke-width="2"/>`)}
 </svg>`
}
