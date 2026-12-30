import {catalog} from './catalog'
import type {Print} from './types'
export type Entry={slug:string;id:string;date:string;visits:number;print?:Print;alias?:string}
export type Draft={slug:string;seed:number;draft:unknown}
export type Vault={version:1;entries:Entry[];drafts:Draft[]}
export const blank=():Vault=>({version:1,entries:[],drafts:[]})
export function valid(v:Vault){
 const strings=(a:string[])=>Array.isArray(a)&&a.every(x=>typeof x==='string')
 return v?.version===1&&Array.isArray(v.entries)&&Array.isArray(v.drafts)&&v.entries.every(e=>e&&catalog.some(w=>w.slug===e.slug)&&typeof e.date==='string'&&Number.isInteger(e.visits)&&(!e.print||(typeof e.print.art==='string'&&typeof e.print.ending==='string'&&typeof e.print.question==='string'&&strings(e.print.lines)&&strings(e.print.words||[]))))&&v.drafts.every(d=>catalog.some(w=>w.slug===d.slug)&&Number.isSafeInteger(d.seed))
}
let db:Promise<IDBDatabase>|undefined
async function transaction(value?:Vault){
 db??=new Promise<IDBDatabase>((resolve,reject)=>{
  const req=indexedDB.open('inner-universe.observatory',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('books')
  req.onerror=req.onblocked=()=>reject(Error())
  req.onsuccess=()=>resolve(req.result)
 })
 const base=await db
 return new Promise<Vault>((resolve,reject)=>{
  const tx=base.transaction('books',value?'readwrite':'readonly')
  const store=tx.objectStore('books')
  const req=value?store.put(value,'v1'):store.get('v1')
  tx.oncomplete=()=>{const v=value??req.result??blank();try{if(valid(v))resolve(v);else reject(Error())}catch{reject(Error())}}
  tx.onabort=tx.onerror=()=>reject(Error())
 })
}
export const load=()=>transaction()
let chain=Promise.resolve(blank())
export function persist(v:Vault){
 chain=chain.catch(blank).then(()=>transaction(v))
 return chain
}
export function stamp(list:Entry[],slug:string,id:string){
 const prev=list.find(e=>e.slug===slug)
 if(prev?.id===id)return list
 return [{slug,id,date:new Date().toLocaleDateString('ko-KR'),visits:(prev?.visits||0)+1,print:prev?.print,alias:prev?.alias},...list.filter(e=>e.slug!==slug)]
}
