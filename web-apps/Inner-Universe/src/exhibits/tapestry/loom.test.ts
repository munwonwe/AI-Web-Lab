import {expect,it} from 'vitest'
import {agreed,arrange,blank,ending,publicPiece,revise,shuffled,weave} from './loom'
for(let n=2;n<=6;n++)it(n+'개의 판은 같은 면적과 서로 다른 기호를 받는다',()=>{
 const plates=Array.from({length:n},blank)
 const positions=plates.map((_,i)=>({swap:i,rotate:0}))
 expect(new Set(shuffled(n,25)).size).toBe(n)
 expect(new Set(arrange(n,888,positions)).size).toBe(n)
 expect(weave(plates,28,positions).match(/class="loom-print"/g)).toHaveLength(n)
 expect(ending(plates,[])).toBe('여백이 있는 무제 판화')
})
it('비공개와 철회를 반영하고 전원 동의한 제안만 인화',()=>{
 const a=blank(),b=blank()
 a.words[4]='걷기';b.words[4]='비공개'
 const pieces=[a,publicPiece(b,true,false,[],false)]
 const choices=[{_mutual:[true]},{_mutual:[true]}]
 expect(agreed(pieces,choices,pieces)).toEqual(['걷기'])
 const withdrawn=revise(pieces,[{piece:true,words:false,_vote:true},{piece:true,words:true,_vote:false}])
 expect(agreed(pieces,choices,withdrawn)).toEqual([])
 expect(JSON.stringify(pieces)).not.toContain('비공개')
})
