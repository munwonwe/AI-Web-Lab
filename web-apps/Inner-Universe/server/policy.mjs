// No draft objects are accepted. Each stage has its own explicit public shape.
const exact=(obj,keys)=>obj&&typeof obj==='object'&&!Array.isArray(obj)&&Object.keys(obj).sort().join(' ')===[...keys].sort().join(' ')
const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max
const text=t=>typeof t==='string'&&t.length<=2000
const bool=v=>typeof v==='boolean'
const list=(x,size,validate)=>Array.isArray(x)&&x.length<=size&&x.every(validate)
const vote=p=>exact(p,['_vote'])&&bool(p._vote)
const mutual=(p,len,fn)=>exact(p,['_mutual'])&&list(p._mutual,len,(x,i)=>x===null||fn(x,i))&&p._mutual.length===len
const chamber=p=>exact(p,['seed','soil','weather','heights','path','plants'])&&integer(p.seed,0,4294967295)&&integer(p.soil,0,2)&&integer(p.weather,0,2)&&list(p.heights,9,Number.isFinite)&&p.heights.length===9&&list(p.path,2,Number.isInteger)&&list(p.plants,18,x=>exact(x,['col','row','id','kind'])&&integer(x.col,0,5)&&integer(x.row,0,2)&&integer(x.kind,0,4)&&Number.isInteger(x.id))
export function accepts(r,me,p){
 const h=r.history,n=h.length,first=h[0]?.[me]
 switch(r.slug){
  case 'worlds':
   if(!n)return exact(p,['land','clues','_mutual'])&&integer(p.land,0,3)&&list(p.clues,2,text)&&list(p._mutual,4,x=>x===null||x===true)&&p._mutual.length===4
   if(n<3)return mutual(p,4,(x,i)=>first._mutual[i]&&exact(x,['give','want','guess','reason'])&&Object.values(x).every(text))
   if(n===3)return exact(p,['line'])&&text(p.line)
   return exact(p,['pick'])&&(!p.pick||h[3].some(x=>x.line===p.pick))&&text(p.pick)
  case 'escape':
   if(!n)return exact(p,['variant'])&&bool(p.variant)
   if(n===4)return exact(p,['piece'])&&['기호의 순서','빛의 길이','두 경유지','서로의 설명'].includes(p.piece)
   return exact(p,['help'])&&integer(p.help,0,3)
  case 'letters':
   return !n?vote(p):mutual(p,1,x=>first._vote&&exact(x,['from','sentence','reply','stamp'])&&integer(x.from,0,5)&&integer(x.sentence,0,5)&&text(x.reply)&&integer(x.stamp,0,8))
  case 'crossroads':
   return !n?vote(p):mutual(p,1,x=>first._vote&&exact(x,['route','old','picks'])&&list(x.old,0,()=>false)&&list(x.route,3,(v,i)=>integer(v,0,i?1:2))&&x.route.length===3&&list(x.picks,2,text)&&x.picks.length===2)
  case 'cinema':
   return exact(p,['cuts'])&&list(p.cuts,5,c=>exact(c,['place','time','prop','owner'])&&c.owner===me&&[c.place,c.time,c.prop].every(v=>integer(v,0,3))&&(!n||first.cuts.some(prev=>prev.time===c.time&&prev.place===c.place&&prev.prop===c.prop)))
  case 'train':
   return !n?exact(p,[]):exact(p,['words'])&&list(p.words,8,text)
  case 'garden':
   return exact(p,['bed','link'])&&integer(p.link,-1,3)&&(p.bed===null||chamber(p.bed)&&(!n||!!first.bed))
  case 'tapestry':
   if(n===0)return exact(p,['ink','grain','motif','words','title'])&&integer(p.ink,-1,5)&&integer(p.grain,-1,2)&&integer(p.motif,-1,4)&&list(p.words,5,text)&&p.words.length===5&&text(p.title)
   if(n===1)return exact(p,['rotate','swap'])&&integer(p.rotate,0,360)&&integer(p.swap,-1,r.count-1)
   if(n===2)return mutual(p,new Set(h[0].map(x=>x.words[4]).filter(Boolean)).size,x=>x===true)
   return exact(p,['piece','words','_vote'])&&bool(p._vote)&&bool(p.piece)&&bool(p.words)&&(!p.words||p.piece)
  default:return false
 }
}
