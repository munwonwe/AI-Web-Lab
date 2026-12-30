import {expect,test} from 'vitest'
import {puzzle,correct} from './puzzle'
test('기준 관측소와 24×8×8 대칭 변형의 해법',()=>{
 expect(puzzle().answers.map(a=>a.join(''))).toEqual(['','4972','왼쪽오른쪽왼쪽','아래아래오른쪽오른쪽'])
 expect(correct(puzzle(),3,['오른쪽'])).toBe(false)
 const seen=new Set<string>()
 for(let seed=0;seed<1536;seed++){
  const p=puzzle(seed)
  seen.add(JSON.stringify(p))
  for(const i of [1,2,3])expect(correct(p,i,p.answers[i])).toBe(true)
 }
 expect(seen.size).toBe(1536)
})
