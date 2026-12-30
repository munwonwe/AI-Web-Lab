import {createServer} from 'node:http'
import {randomBytes,randomInt} from 'node:crypto'
import {pathToFileURL} from 'node:url'
import {rounds,completeRound} from '../src/core/rules.mjs'
import {accepts} from './policy.mjs'
const ttl=1800000
const id=(n=24)=>randomBytes(n).toString('hex')
export function service(clock=Date.now){
 const rooms=new Map()
 function sweep(){for(const [code,r] of rooms) if(clock()-r.time>=ttl) rooms.delete(code)}
 function call({op,code,token,slug,count,event,round,payload}){
   sweep()
   if(op==='create'){
     if(rooms.size>=100||!Object.hasOwn(rounds,slug)||!Number.isInteger(count)||count<2||count>(slug==='tapestry'?6:2)) throw Error('invalid')
     code=id(6)
     rooms.set(code,{slug,count,seed:randomInt(1,2**31),users:[],time:clock(),history:[],pending:new Map(),events:new Set(),memo:''})
   }
   const r=rooms.get(code)
   if(!r) throw Error('closed')
   if(op==='join'||op==='create'){
     if(r.users.length>=r.count||slug!==r.slug) throw Error('unavailable')
     token=id()
     r.users.push(token)
     r.time=clock()
   }
   const me=r.users.indexOf(token)
   if(me<0)throw Error('forbidden')
   if(op==='close'||op==='withdraw'){
     rooms.delete(code)
     return {closed:true}
   }
   if(!['join','create','read'].includes(op)){
     if(typeof event!=='string'||event.length>64||r.users.length!==r.count) throw Error('invalid')
     const key=me+':'+event
     if(!r.events.has(key)){
       if((r.done&&op!=='finish')||r.history.length!==round||r.events.size>=512)throw Error('phase')
       if(op==='submit'&&round<rounds[r.slug]&&!r.pending.has(me)&&payload!==undefined){
         if(!accepts(r,me,payload))throw Error('invalid')
         r.pending.set(me,payload)
         if(r.pending.size===r.count){
           r.history=completeRound(r.slug,r.history,r.users.map((_,i)=>r.pending.get(i)))
           r.pending.clear()
         }
       }else if(op==='memo'&&r.slug==='escape'&&typeof payload==='string'&&payload.length<=1000)r.memo=payload
       else if(op==='finish'&&round===rounds[r.slug]) r.done=true
       else throw Error('phase')
       r.events.add(key)
       r.time=clock()
     }
   }
   return {code,token,me,count:r.count,seed:r.seed,joined:r.users.length,memo:r.memo,history:r.history,waiting:r.pending.has(me),done:!!r.done}
 }
 return {call,sweep}
}
export function serve(){
 const {call,sweep}=service()
 const origins=new Set((process.env.ROOM_ORIGINS||'http://127.0.0.1:5186,http://localhost:5186,http://127.0.0.1:3000,http://localhost:3000').split(','))
 let hits=0
 setInterval(()=>{hits=0;sweep()},60000).unref()
 return createServer(async(req,res)=>{
  const origin=req.headers.origin
  res.setHeader('Cache-Control','no-store')
  res.setHeader('Content-Type','application/json')
  if(!origins.has(origin)||req.url!=='/'||++hits>2500){res.writeHead(403);res.end('{}');return}
  res.setHeader('Access-Control-Allow-Origin',origin)
  res.setHeader('Access-Control-Allow-Headers','content-type')
  res.setHeader('Access-Control-Allow-Methods','POST,GET,OPTIONS')
  if(req.method==='OPTIONS'||req.method==='GET'){res.end('{"ready":true}');return}
  try{
   if(req.method!=='POST'||req.headers['content-type']!=='application/json')throw Error()
   const buf=[]
   let size=0
   for await (const chunk of req){size+=chunk.length;if(size>32768)throw Error();buf.push(chunk)}
   const response=call(JSON.parse(Buffer.concat(buf).toString()))
   res.end(JSON.stringify(response))
  }catch(e){res.writeHead(e.message==='closed'?410:400);res.end('{"error":true}')}
 })
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
 serve().listen(5190,'127.0.0.1',()=>console.log('Inner Universe · http://127.0.0.1:5190'))
