import {it,expect} from 'vitest'
import {changeCar,lines,initial} from './window'
it('차창에서 지운 말과 지나친 객실은 출력하지 않는다',()=>{
 const s=changeCar({...initial,step:1,phrase:'discard-me'},2,true)
 expect(lines(s)).toEqual([])
 expect(JSON.stringify(s)).not.toContain('discard-me')
})
