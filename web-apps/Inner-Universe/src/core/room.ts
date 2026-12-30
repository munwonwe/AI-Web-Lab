const address=import.meta.env.VITE_ROOM_URL||(import.meta.env.DEV?'http://127.0.0.1:5190/':'')
export const endpoint=/^https:\/\//.test(address)||/^http:\/\/(127\.0\.0\.1|localhost):\d+\/?$/.test(address)?address:''
export type Room={code:string;token:string;me:number;count:number;seed:number;joined:number;history:unknown[][];memo:string;waiting:boolean;done?:boolean}
export async function request(op:string,data:object):Promise<Room>{
 if(!endpoint)throw Error()
 const r=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,...data}),signal:AbortSignal.timeout(4500),cache:'no-store'})
 if(!r.ok)throw Error(String(r.status))
 return r.json()
}
export const credentials=(r:Room)=>({token:r.token,code:r.code})
