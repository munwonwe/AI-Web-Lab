export const directions=['아래','오른쪽','위','왼쪽']
export const digits:Record<string,string>={별:'2',잎:'7',달:'4',파도:'9'}
const step=[3,1,-3,-1]
export function puzzle(seed=0){
 const order=['달','파도','잎','별']
 for(let i=4,s=seed%24;i>1;i--){const j=i-1-s%i;[order[i-1],order[j]]=[order[j],order[i-1]];s=Math.floor(s/i)}
 const beats=[0,1,0].map((x,j)=>x^((Math.floor(seed/24)>>j)&1))
 // 8 symmetries of the 3 x 3 grid. Coordinates are zero-based internally.
 const symmetry=Math.floor(seed/192)%8
 const transform=(n:number)=>{
  let x=n%3,y=Math.floor(n/3)
  if(symmetry&1)x=2-x
  if(symmetry&2)y=2-y
  return symmetry&4?3*x+y:3*y+x
 }
 const path=[0,3,6,7,8].map(transform)
 const start=path[0],end=path[4],blocked=[1,4].map(transform),via=[path[1],path[3]]
 const cable=path.slice(1).map((pos,j)=>directions[step.indexOf(pos-path[j])])
 return {order,beats,start,end,blocked,via,answers:[[],order.map(x=>digits[x]),beats.map(b=>b?'오른쪽':'왼쪽'),cable]}
}
export type Puzzle=ReturnType<typeof puzzle>
export function walk(p:Puzzle,inputs:string[]){
 const path=[p.start]
 for(const input of inputs){
  const prev=path[path.length-1],pos=prev+step[directions.indexOf(input)]
  if(pos<0||pos>8||!Number.isInteger(pos)||p.blocked.includes(pos)||Math.abs(pos%3-prev%3)>1)return null
  path.push(pos)
 }
 return path
}
export function correct(p:Puzzle,stage:number,inputs:string[]){
 if(stage!==3)return p.answers[stage].join(',')===inputs.join(',')
 const path=walk(p,inputs)
 return !!path&&path.at(-1)===p.end&&p.via.every(n=>path.includes(n))
}
