import {expect,test} from '@playwright/test'
import {playPaths,start} from './helper'
playPaths('senses',1,async(page,alt)=>{
 const hit=(name:string)=>page.getByRole('button',{name,exact:true}).click()
 await hit(alt?'별바다':'비 오는 새벽');await hit('창 열기')
 await hit(alt?'물결 울리기':'유리에 물길 그리기')
 await hit('거리 조절하기');await hit('풍경 겹치기');await hit(alt?'눈송이':'섞지 않기')
 await hit('순간 고르기');await hit('프레임 고정');await hit(alt?'세로':'가로');await hit('배경화면 만들기')
 await expect(page.getByText(alt?'포개진 두 필름':'한 겹의 여백',{exact:true}).first()).toBeVisible()
})
test('senses · keyboard and mute finish all five windows',async({page},info)=>{
 test.skip(info.project.name==='mobile')
 const routes=[['비 오는 새벽','유리에 물길 그리기'],['햇살의 초원','바람결 바꾸기'],['별바다','물결 울리기'],['대나무 숲','잎 사이로 빛 통과시키기'],['눈 내리는 도시','손바닥만큼 눈 지우기']]
 for(const [view,action] of routes){
   await start(page,'senses',1)
   for(const name of [view,'창 열기',action,'거리 조절하기','풍경 겹치기','순간 고르기','프레임 고정','배경화면 만들기']){
     await page.getByRole('button',{name,exact:true}).press('Enter')
   }
   await expect(page.locator('.result canvas')).toBeVisible()
   await expect(page.locator('.result').getByText(view,{exact:true})).toBeVisible()
   await page.getByRole('button',{name:'전시관 복귀'}).press('Enter')
   await expect(page).toHaveURL(/#\/gallery/)
 }
})
