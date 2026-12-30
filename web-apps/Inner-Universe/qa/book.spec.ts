import {test,expect} from '@playwright/test'
import {PDFDocument} from 'pdf-lib'
import {readFile,writeFile} from 'node:fs/promises'
import {routes,start} from '../tests/helper'
import '../tests/maze.spec'
import '../tests/archive.spec'
import '../tests/parallel.spec'
import '../tests/senses.spec'
import '../tests/worlds.spec'
import '../tests/escape.spec'
import '../tests/letters.spec'
import '../tests/crossroads.spec'
import '../tests/cinema.spec'
import '../tests/train.spec'
import '../tests/garden.spec'
import '../tests/tapestry.spec'
test('whole observatory album',async({page})=>{
 expect(routes.size).toBe(12)
 const errors:string[]=[]
 page.on('pageerror',e=>errors.push(e.message))
 let i=0
 for(const [slug,{count,run}] of routes){
  await start(page,slug,count)
  await run(page,false)
  await expect(page.locator('.result canvas')).toBeVisible()
  await page.getByRole('button',{name:'선택한 작품 보관'}).click()
  await expect(page.getByText('보관함에 저장했어요.')).toBeVisible()
  await page.getByRole('button',{name:'전시관 복귀'}).click()
  await expect(page).toHaveURL(/#\/gallery/)
  console.log(++i,slug)
  if([1,5,12].includes(i)){
   await page.getByRole('link',{name:'보관함',exact:true}).click()
   await page.getByLabel('마지막 한 줄').fill('오늘의 장면들을 한 권에 담아 둡니다.')
   if(i===5)await page.getByLabel('밝은 종이').check()
   const dl=page.waitForEvent('download',{timeout:60000})
   await page.getByText('PDF 아트북 저장').click()
   const file='.qa/book-'+i+'.pdf'
   await (await dl).saveAs(file)
   const bytes=await readFile(file)
   const pdf=await PDFDocument.load(bytes)
   expect(pdf.getPageCount()).toBe(i+3)
   console.log('PDF',i,bytes.length,pdf.getPageCount())
   let pos=0
   for(let j=0;j<i+3;j++){
    const idx=bytes.indexOf(Buffer.from([255,216,255]),pos)
    expect(idx).toBeGreaterThan(0)
    pos=bytes.indexOf(Buffer.from([255,217]),idx)+2
    await writeFile('.qa/book-'+i+'-'+j+'.jpg',bytes.subarray(idx,pos))
   }
  }
 }
 await page.getByRole('link',{name:'여권',exact:true}).click()
 await expect(page.getByText(/12 OF 12/)).toBeVisible()
 await page.screenshot({path:'.qa/complete.jpg',fullPage:true})
 await page.reload()
 await expect(page.getByText(/12 OF 12/)).toBeVisible()
 await start(page,'maze',1)
 await routes.get('maze')!.run(page,true)
 await page.getByRole('button',{name:'전시관 복귀'}).click()
 await page.getByRole('link',{name:'여권',exact:true}).click()
 await expect(page.getByText(/12 OF 12/)).toBeVisible()
 await expect(page.getByText('2회',{exact:true})).toBeVisible()
 expect(errors).toEqual([])
})
