import {catalog,type Work} from './catalog'
import type {Entry} from './vault'
import type {Print} from './types'
export function download(data:Blob,name:string){
 const a=document.createElement('a');a.href=URL.createObjectURL(data);a.download=name;a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
export function asBlob(c:HTMLCanvasElement,type='image/png'){
 return new Promise<Blob>((res,rej)=>c.toBlob(b=>b?res(b):rej(Error()),type,.94))
}
export function imageSource(markup:string){
 const svg=new DOMParser().parseFromString(markup,'image/svg+xml').documentElement
 if(svg.localName!=='svg')throw Error('SVG')
 const box=(svg.getAttribute('viewBox')||'0 0 800 600').split(/[ ,]+/).map(Number)
 svg.setAttribute('width','2000')
 svg.setAttribute('height',String(Math.round(2000*box[3]/box[2])))
 const xml=new XMLSerializer().serializeToString(svg)
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(xml.includes('xmlns=')?xml:xml.replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"'))
}
function lines(g:CanvasRenderingContext2D,s:string,w:number){
 const out:string[]=[]
 let t=''
 for(const ch of s){
  if(g.measureText(t+ch).width>w||ch==='\n'){out.push(t);t=''}
  if(ch!=='\n')t+=ch
 }
 if(t)out.push(t)
 return out
}
export async function draw(w:Work,p:Print,caption='',paper='밤빛',max=2000){
 await document.fonts.ready
 const img=new Image()
 img.src=imageSource(p.art);await img.decode()
 const c=document.createElement('canvas'),r=p.ratio||.8
 c.width=max*Math.min(1,r);c.height=max/Math.max(1,r)
 const g=c.getContext('2d')!
 const W=1200,H=W/r
 g.scale(c.width/W,c.height/H)
 if(paper!=='투명'){g.fillStyle=paper==='백색'?'#fff':'#0c1426';g.fillRect(0,0,W,H)}
 const light=paper!=='밤빛'
 const ink=light?'#132036':'#fff2de'
 const accent=light?'#544225':w.color
 const text=[...p.lines,...(p.words||[]),p.question,caption].filter(Boolean)
 const head=p.wallpaper?0:Math.min(145,H*.16)
 let font=Math.min(30,H*.038)
 const wrap=()=>{g.font=font+'px sans-serif';return text.flatMap(t=>lines(g,t,W-128))}
 let body=wrap()
 while(body.length*font*1.48>H*.46&&font>9){font--;body=wrap()}
 const foot=p.wallpaper?0:body.length*font*1.48+55
 const scale=Math.min((W-(p.wallpaper?0:96))/img.width,(H-head-foot)/img.height)
 g.drawImage(img,(W-img.width*scale)/2,head+(H-head-foot-img.height*scale)/2,img.width*scale,img.height*scale)
 if(!p.wallpaper){
  g.fillStyle=accent;g.font='20px monospace';g.fillText('INNER UNIVERSE    /    '+w.id+'     '+w.title,60,head*.32)
  g.fillStyle=ink;g.font=Math.min(54,head*.42)+'px serif';g.fillText(p.ending,58,head*.83,W-116)
  g.font=font+'px sans-serif'
  body.forEach((t,i)=>g.fillText(t,64,H-foot+font*1.48*(i+1),W-128))
 }
 return c
}
export async function render(...args:Parameters<typeof draw>){
 try{return await draw(...args)}catch{return draw(args[0],args[1],args[2],args[3],1200)}
}
export async function book(entries:Entry[],title:string,note:string,words:boolean,alias:boolean,light:boolean){
 const {PDFDocument}=await import('pdf-lib')
 const pdf=await PDFDocument.create()
 const c=document.createElement('canvas');c.width=1500;c.height=2121
 const g=c.getContext('2d')!
 const gold=light?'#79552a':'#efcf96'
 function page(label:string){
  g.fillStyle=light?'#f9f5eb':'#0a1224';g.fillRect(0,0,1500,2121)
  g.strokeStyle=gold;g.lineWidth=2;g.strokeRect(52,52,1396,2017)
  g.textAlign='center';g.fillStyle=gold;g.font='29px monospace';g.fillText('I N N E R   U N I V E R S E     /     '+label,750,154)
 }
 async function commit(){
  const art=await pdf.embedJpg(await (await asBlob(c,'image/jpeg')).arrayBuffer())
  pdf.addPage([500,707]).drawImage(art,{x:0,y:0,width:500,height:707})
 }
 function stars(n:number){
  for(let i=0;i<n;i++){
   const a=i*2.4;g.beginPath();g.arc(750+Math.cos(a)*Math.sqrt(i)*48,1010+Math.sin(a)*Math.sqrt(i)*48,2+i%5,0,7);g.fill()
  }
 }
 await document.fonts.ready;page(entries.length===12?'열두 개의 빛':'관측 기록')
 stars(120)
 for(let i=0;i<4;i++){g.beginPath();g.ellipse(750,1010,530,300,i*.8,0,Math.PI*2);g.stroke()}
 g.font='86px serif';g.fillText(title,750,420,1240);g.font='44px serif';g.fillText(entries.length+'개의 별을 지나',750,1780);await commit()
 page('별자리 목차')
 const works=entries.map(e=>catalog.find(w=>w.slug===e.slug)!)
 works.forEach((w,i)=>{
  const y=330+i*139,x=250+Math.sin(i*2.5)*73
  g.beginPath();g.arc(x,y,11,0,7);g.fill()
  if(i){g.beginPath();g.moveTo(x,y);g.lineTo(250+Math.sin((i-1)*2.5)*73,y-139);g.stroke()}
  g.textAlign='left';g.font='48px serif';g.fillText(w.id+'     '+w.title,420,y+14)
 });await commit()
 for(const [i,e] of entries.entries()){
  const w=works[i];page(w.title)
  if(e.print){
   const art=await render(w,{...e.print,words:words?e.print.words:[]},alias?e.alias:'',light?'백색':'밤빛')
   const scale=Math.min(1280/art.width,1720/art.height)
   g.drawImage(art,750-art.width*scale/2,1080-art.height*scale/2,art.width*scale,art.height*scale)
   art.width=1
  }else{
   g.beginPath();g.arc(750,1030,260,0,7);g.stroke();g.font='62px serif';g.fillText(w.ending,750,1050)
  }
  await commit()
 }
 page('마지막 한 줄');stars(60);g.font='55px serif';g.fillText(note,750,1710,1200);await commit()
 download(new Blob([new Uint8Array(await pdf.save())],{type:'application/pdf'}),'inner-universe.pdf')
}
