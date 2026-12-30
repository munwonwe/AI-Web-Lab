import {expect,test} from 'vitest'
import {mail} from './story'
test('여섯 개의 봉투와 서로 다른 열여덟 문장',()=>{
 expect(mail.every(m=>m.letter.length>=3&&m.letter.length<=5&&m.replies.length===3)).toBe(true)
 expect(new Set(mail.flatMap(m=>m.replies)).size).toBe(18)
})
