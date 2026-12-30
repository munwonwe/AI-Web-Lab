import { playPaths } from './helper'
import {expect} from '@playwright/test'
playPaths('maze',1,async(page,alt)=>{
 const hit=(name:string)=>page.getByRole('button',{name,exact:true}).click()
 await hit(alt?'나무문 밀기':'검은 문에 등불 비추기')
 await hit(alt?'빈손':'손전등')
 await hit(alt?'실을 되감기':'발자국을 좇기')
 await hit(alt?'두 손으로 창문 열기':'손전등 켜기')
 await expect(page.getByText(alt?/아침 바람/:/벽에 잠들어/)).toBeVisible()
 await hit('벽 너머로 실 잇기')
 if(alt){await hit('갈림길 바꾸기');await hit('멈춰 살피기')}
 await hit('벽에 걸기');await hit('거울 90° 돌리기')
 await page.getByPlaceholder('생략하면 길만 남아요').fill('돌아온 길')
 await hit('동판에 새기기')
 await expect(page.getByText(alt?'두 갈래의 실':'이어진 실',{exact:true}).first()).toBeVisible()
})
