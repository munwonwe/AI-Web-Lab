export const rounds = Object.freeze({worlds:5,escape:5,letters:2,crossroads:2,cinema:2,train:2,garden:2,tapestry:4})
export function completeRound(slug,history,batch){
  const shared=reveal(batch)
  const next=[...history,shared]
  if(slug==='worlds'&&next.length===3)next[1]=shared
  if((slug==='garden'||slug==='cinema')&&next.length===2)next[0]=shared
  if(slug==='tapestry'&&next.length===4){
    const proposals=rows=>[...new Set(rows.map(p=>p.words[4]).filter(Boolean))]
    const old=proposals(next[0])
    next[0]=next[0].map((p,i)=>({
      ink:shared[i].piece?p.ink:-1,grain:shared[i].piece?p.grain:-1,motif:shared[i].piece?p.motif:-1,
      title:shared[i].words?p.title:'',words:shared[i].words?p.words:['','','','','']
    }))
    const kept=proposals(next[0])
    next[2]=next[2].map(row=>({_mutual:kept.map(x=>row._mutual[old.indexOf(x)])}))
  }
  return next
}
export function reveal(batch) {
  return batch.map(item=>{
    if (!item || typeof item!=='object' || Array.isArray(item)) return item
    const data={...item}
    if ('_vote' in data) data._vote=batch.every(row=>row?._vote===true)
    if (Array.isArray(data._mutual)) data._mutual=data._mutual.map((v,i)=>batch.every(row=>row?._mutual?.[i]!=null)?v:null)
    return data
  })
}
