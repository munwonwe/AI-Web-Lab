import {it,expect} from 'vitest'
import {transition,suggest,poster} from './film'
it('컷 순서와 연결',()=>{const a={time:0,place:1,prop:1},b={time:2,place:2,prop:2}
expect(suggest([a,b])).not.toEqual(suggest([b,a]))
expect(transition([a,b])).toContain('디졸브')
expect(transition([a,b,a])).toBe('매치 컷')
expect(poster([a])).not.toContain('undefined')})
