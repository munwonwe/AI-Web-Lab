import {test} from 'node:test'
import assert from 'node:assert/strict'
import {service} from './rooms.mjs'
test('capacity, permissions, barrier, deduplication, withdrawal, expiry',()=>{
 let t=0
 const {call}=service(()=>t)
 const slug='tapestry'
 const host=call({op:'create',slug,count:6})
 const join=()=>call({op:'join',slug,code:host.code})
 const group=[host,...Array.from({length:5},join)]
 assert.throws(join)
 assert.throws(()=>call({...host,op:'close',token:'wrong'}))
 assert.throws(()=>call({...host,op:'finish',round:0,event:'end'}))
 const submit=(p,i)=>call({...p,op:'submit',event:'a',payload:{ink:i,grain:1,motif:0,words:['','','','',''],title:''},round:0})
 assert.throws(()=>call({...host,op:'submit',event:'bad',payload:{private:'secret'},round:0}))
 submit(host,0);submit(host,0)
 assert.equal(call({...group[1],op:'read'}).history.length,0)
 assert.throws(()=>call({...host,op:'submit',event:'b',round:0,payload:1}))
 group.slice(1).forEach((p,i)=>submit(p,i+1))
 const snapshot=call({...host,op:'read'})
 assert.equal(snapshot.history.length,1)
 assert(!JSON.stringify(snapshot).includes('secret'))
 assert.equal(snapshot.history[0].length,6)
 call({...group[4],op:'withdraw'})
 assert.throws(()=>call({...host,op:'read'}))
 const next=call({op:'create',slug,count:2})
 t+=1800001
 assert.throws(()=>call({...next,op:'read'}))
})
test('private refusal, invalid disclosure and unanimity',()=>{
 const {call}=service()
 const slug='letters'
 const a=call({op:'create',slug,count:2})
 const b=call({op:'join',slug,code:a.code})
 const submit=(p,round,payload)=>call({...p,op:'submit',round,payload,event:String(round)})
 submit(a,0,{_vote:true})
 assert.deepEqual(submit(b,0,{_vote:false}).history[0],[{_vote:false},{_vote:false}])
 assert.throws(()=>submit(a,1,{_mutual:[{reply:'secret',from:0,sentence:0,stamp:1}]}))
 submit(a,1,{_mutual:[null]})
 assert(!JSON.stringify(submit(b,1,{_mutual:[null]})).includes('secret'))
 for(const participant of [a,b]){
   assert.equal(call({...participant,op:'finish',round:2,event:'finish'}).done,true)
 }
 assert.throws(()=>call({...a,op:'submit',round:2,event:'late',payload:{}}))
})
