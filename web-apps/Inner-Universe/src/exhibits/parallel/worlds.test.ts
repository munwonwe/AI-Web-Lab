import {expect,it} from 'vitest'
import {first,order,postcard,speech} from './worlds'
it('has nine different opening scenes and places the chosen world at the center',()=>{
 expect(new Set(first.flat()).size).toBe(9)
 expect(new Set(speech.flat()).size).toBe(6)
 for(let i=0;i<3;i++)expect(order(i)[1]).toBe(i)
 const marks=[0,1,1]
 expect(postcard(0,marks,0)).not.toEqual(postcard(1,marks,0))
 expect(postcard(1,marks,1)).not.toEqual(postcard(1,marks,2))
})
