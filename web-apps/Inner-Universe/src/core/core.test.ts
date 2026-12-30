import {test,expect} from 'vitest'
import {catalog} from './catalog'
import {blank,stamp,valid} from './vault'
import {completeRound} from './rules.mjs'
test('twelve unique routes, stamps and schema',()=>{
 expect(new Set(catalog.map(w=>w.slug)).size).toBe(12)
 expect(new Set(catalog.map(w=>w.id)).size).toBe(12)
 expect(catalog.every(w=>w.scenes.length===5)).toBe(true)
 const a=stamp([],'maze','a')
 expect(stamp(a,'maze','a')).toEqual(a)
 expect(stamp(a,'maze','b')[0].visits).toBe(2)
 expect(valid(blank())).toBe(true)
 expect(valid({...blank(),version:0} as unknown as ReturnType<typeof blank>)).toBe(false)
})
test('withdrawal removes prior text from all rounds and preserves the remaining vote index',()=>{
 const a={words:['private','','','','first'],title:'private'},b={words:['','','','','second'],title:''}
 const votes=[{_mutual:[null,true]},{_mutual:[null,true]}]
 const result=completeRound('tapestry',[[a,b],[],votes],[{piece:false,words:false,_vote:true},{piece:true,words:true,_vote:true}])
 expect(JSON.stringify(result)).not.toContain('private')
 expect(result[2][0]._mutual).toEqual([true])
 const x={_mutual:[{reason:'private'}]}
 expect(JSON.stringify(completeRound('worlds',[[],[x,x]],[x,{_mutual:[null]}]))).not.toContain('private')
})
