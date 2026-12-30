import {expect,it} from 'vitest'
import {frame,initial,particles,views} from './landscape'
it('renders 25 independent films without UI or external assets',()=>{
 const films=new Set<string>()
 views.forEach((_,land)=>{
 for(let other=-1;other<5;other++)if(land!==other) {
 const state={...initial,time:1250,land,other,points:[[632,520]]}
 const art=frame(state)
 expect(art).not.toContain('NaN')
 expect(art).not.toMatch(/<text|href=/)
 expect(art).toBe(frame({...state}))
 films.add(art)
 expect(particles(state,300)).not.toEqual(particles(state,2400))
 }
 })
 expect(films.size).toBe(25)
})
