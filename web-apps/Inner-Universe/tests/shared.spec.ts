import {test,expect,type Page} from '@playwright/test'
import {stations} from '../src/exhibits/crossroads/story'
const tap=(page:Page,name:string)=>page.getByRole('button',{name,exact:true}).click()
for(const slug of ['worlds','escape','crossroads','cinema','train','garden','tapestry'])test('two browsers '+slug,async({browser,baseURL},info)=>{
 test.skip(info.project.name!=='pc')
 const pages=await Promise.all([browser.newPage({baseURL}),browser.newPage({baseURL})])
 try{
  const [a,b]=pages
  for(const p of pages){
   await p.goto('/#/work/'+slug)
   await tap(p,'2인')
   await p.getByText('각자 기기로 참여',{exact:true}).click()
  }
  await tap(a,'방 만들기')
  const code=(await a.getByRole('heading',{name:/초대 코드/}).innerText()).split(' ').at(-1)!
  await b.getByLabel('초대 코드').fill(code)
  await tap(b,'참여하기')
  const errors:number[]=[]
  for(const p of pages)p.on('response',r=>{if(!r.ok())errors.push(r.status())})
  await Promise.all(pages.map(async(p,i)=>{
   const press=(name:string)=>tap(p,name)
   if(slug==='worlds'){
    await press(i?'아침 파도':'소나무 언덕')
    await press('섬에 불 켜기')
    for(const [j,t] of ['결과지 펴기','휴대폰 켜기','시계 돌리기','우산 펴기'].entries()){
     await press(t)
     if(j===0){
      await p.getByRole('group',{name:'내가 받고 싶은 행동'}).getByText('듣기').click()
      await p.getByRole('group',{name:'상대에게 해주려는 행동'}).getByText('원인 정리').click()
      await p.getByText('서로 동의하면',{exact:false}).click()
     }
     await press(j===3?'세계 닫기':'다음 사건')
    }
    await press('함께 걷기')
    for(let j=0;j<3;j++)await press('다음 사건')
    await press('예상 접기');await press('공개 범위 확정')
    await p.getByLabel('공개할 제안').fill('함께 걷자')
    await press('한 줄 올리기');await press('함께 걷자');await press('이 구절 남기기')
    await press('세계 지도 펼치기')
   }else if(slug==='escape'){
    for(let j=0;j<2;j++)await p.locator('.ie-handle').click()
    await press('불 켜고 잠그기')
    for(const sequence of [['4','9','7','2'],['왼쪽','오른쪽','왼쪽'],['아래','아래','오른쪽','오른쪽']]){
     if(i)for(const key of sequence)await press(key)
     await press(i?'장치 연결':'덮개 닫기')
    }
    await press(i?'두 경유지':'빛의 길이')
    await press('관측소 청사진 펼치기')
   }else if(slug==='crossroads'){
    for(const key of ['안정','시간',...stations([1,i,1]),'지금 선로 유지','노선 비교에 동의','두 노선 겹치기','두 장의 표 인쇄하기'])await press(key)
   }else if(slug==='cinema'){
    await press(i?'고마움':'행복');await press('한 컷 현상하기')
    await p.getByRole('checkbox').check()
    await press('선택한 컷 공개')
    if(!i)await press('컷 철회')
    for(const key of ['내 필름 확정','막 열기','크레딧 쓰기','포스터 인화'])await press(key)
   }else if(slug==='train'){
    await p.getByRole('button',{name:/개찰구/}).click()
    for(const key of ['그냥 지나치기',i?'늦어도 돼':'잘 돌아왔어','작은 종이에 옮기기','그냥 지나치기','그냥 지나치기'])await press(key)
    if(i){await press('늦어도 돼');await press('이 문장만 공개')}
    else await press('모두 비공개')
    await expect(p.locator('.rail-letter')).toHaveText('늦어도 돼')
    await press('하차')
   }else if(slug==='garden'){
    for(const key of ['씨앗 꺼내기',i?'꽃':'돌','1행 2열 심기','하늘 살피기','날씨 남기기','내 정원 공개','개울에 나란히 놓기'])await press(key)
    if(i)await press('내 정원 공개 철회')
    else {await press('함께 걸은 길');await press('이 기억 놓기')}
    await press('이 계절 인화하기')
   }else{
    for(const key of ['산호','올곧은 실','이어진 산','판에 새기기'])await press(key)
    for(let j=0;j<4;j++)await press('패스')
    await press('걷고 싶은 길 그리기');await press('이 조각 남기기')
    for(const label of ['색 공개','문양 공개','행동 제안 공개'])await p.getByRole('button',{name:new RegExp(label)}).click()
    for(const key of ['공개 범위 확정','판화 찍기','같이 해보고 싶다','선택 봉인','이 범위 저장 동의','작품 펼치기'])await press(key)
   }
   await expect(p.locator('.result canvas')).toBeVisible()
  }))
  expect(await a.locator('.result h1').innerText()).toBe(await b.locator('.result h1').innerText())
  const models=await Promise.all(pages.map(async p=>{
   await tap(p,'선택한 작품 보관')
   await expect(p.getByText('보관함에 저장했어요.')).toBeVisible()
   return p.evaluate(()=>new Promise((resolve,reject)=>{
    const open=indexedDB.open('inner-universe.observatory')
    open.onerror=()=>reject(Error())
    open.onsuccess=()=>{
     const db=open.result,req=db.transaction('books').objectStore('books').get('v1')
     req.onsuccess=()=>{resolve(req.result.entries[0].print);db.close()}
    }
   }))
  }))
  expect(models[0]).toEqual(models[1])
  await tap(a,'전시관 복귀')
  expect(errors).toEqual([])
 }finally{await Promise.all(pages.map(p=>p.context().close()))}
})
