import {it,expect} from 'vitest'
import {fresh,gardenArt,place,history,undo,safeBed} from './growth'
it('시드 재현 및 이동 취소',()=>{
 const s=fresh(1783)
 const b=place(s.bed,0,2,2)
 expect(gardenArt([b],0)).toEqual(gardenArt([safeBed(JSON.parse(JSON.stringify(b)))],0))
 expect(gardenArt([b],0)).not.toEqual(gardenArt([b],1))
 expect(undo(history(s,b)).bed).toEqual(s.bed)
 const moved=place(b,0,0,0,b.plants[0].id)
 expect(moved.plants).toHaveLength(1)
 expect(moved.plants[0].col).toBe(0)
})
