import {expect,test} from 'vitest'
import {stations,endAt,revise,difference} from './story'
test('세 출발역과 두 갈래씩, 총 열두 개의 결말',()=>{
 const all=new Set<string>()
 for(let a=0;a<3;a++)for(let b=0;b<2;b++)for(let c=0;c<2;c++){
  const route=[a,b,c]
  all.add(endAt(route)[1])
  expect(stations(route).every(Boolean)).toBe(true)
  const reset=revise({route,picks:[],old:[]},1)
  expect(reset.route).toEqual([a])
  expect(reset.old).toEqual(route)
  expect(difference(route,[a,b,1-c])).toContain('뜻밖의 연락')
 }
 expect(all.size).toBe(12)
})
