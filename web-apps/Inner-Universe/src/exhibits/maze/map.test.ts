import {expect,it} from 'vitest'
import {nodes,chart} from './map'
it('keeps the earlier path separate and gives every itinerary a different plate',()=>{
 const paths=new Set<string>()
 for(let door=0;door<3;door++)for(let item=0;item<4;item++)for(let path=0;path<3;path++)paths.add(chart({door,item,path}))
 expect(paths.size).toBe(36)
 const black={door:1,item:2,path:0},wood={door:0,item:3,path:1}
 expect(nodes(black)[3]).toContain('벽화')
 expect(nodes(wood)[3]).toContain('창문')
 expect(chart(black,wood)).toContain('stroke-dasharray')
 expect(chart(black)).not.toContain('stroke-dasharray')
})
