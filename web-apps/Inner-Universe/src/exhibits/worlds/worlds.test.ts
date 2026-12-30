import {expect,test} from 'vitest'
import {compare} from './story'
test('상대의 희망과 나의 제안을 방향별로 분리',()=>{
 const a={give:'해결책',want:'함께 걷기',guess:'저녁',reason:''}, b={...a,want:'듣기',give:'기다리기'}
 expect(compare(a,b,'A','B')).toBe('A의 제안 ‘해결책’ ↔ B의 바람 ‘듣기’')
 expect(compare(b,a,'B','A')).toBe('B의 제안 ‘기다리기’ ↔ A의 바람 ‘함께 걷기’')
})
