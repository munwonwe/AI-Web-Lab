import {expect,it} from 'vitest'
import {glass,groups} from './glass'
it('retains strengths across mix, separation and the last release',()=>{
 const d={selected:[1,3,5],strength:[1,21,1,54,1,98],mode:1,color:'#111111',texture:2,time:0,home:[0,0]}
 const orig=glass(d)
 expect(glass({...d,mode:0})).not.toEqual(orig)
 const two={...d,mode:2,home:[2,2]}
 expect(groups(two)).toEqual([[1],[3,5]])
 expect(glass(two,true)).not.toContain('aLiquid')
 expect(glass(d)).toEqual(orig)
 expect(glass({...d,strength:[1,25,1,45,1,97]})).not.toEqual(orig)
})
