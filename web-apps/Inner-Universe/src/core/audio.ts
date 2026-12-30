let ctx:AudioContext|undefined
let bed:AudioBufferSourceNode|undefined
let air:GainNode|undefined
let ambientLevel=.38,fxLevel=.55
let last=['wind',.4,.3] as [string,number,number]
let active=false
const spectra:Record<string,number>={wind:220,rain:1500,paper:4200,train:130,foot:105,glass:2200,water:690,click:1200,gear:520,leaf:3300,chime:970,film:930}
function noise(c:AudioContext,seconds:number,effect:string){
 const n=c.createBufferSource()
 const b=c.createBuffer(1,Math.floor(seconds*c.sampleRate),c.sampleRate)
 const channel=b.getChannelData(0)
 for(let i=0;i<channel.length;i++){
  const t=i/c.sampleRate
  channel[i]=(Math.random()*2-1)*(effect==='train'||effect==='film'?.24+.76*Math.pow(Math.cos(t*(effect==='train'?12:38)),16):.8+.2*Math.sin(t*3.14))
 }
 n.buffer=b
 return n
}
export function play(effect:string,pan=0,duration=.28){
 if(!active||!ctx||ctx.state!=='running')return
 const c=ctx,t=c.currentTime,d=Math.max(.06,Math.min(5,duration))
 const n=noise(c,d,effect),filter=c.createBiquadFilter(),g=c.createGain(),p=c.createStereoPanner()
 filter.type='bandpass';filter.frequency.value=spectra[effect]??450
 filter.Q.value=['glass','chime','water'].includes(effect)?30:1.8
 if(effect==='water')filter.frequency.exponentialRampToValueAtTime(1500,t+d)
 p.pan.value=Math.max(-1,Math.min(1,pan))
 g.gain.setValueAtTime(fxLevel*.7,t);g.gain.exponentialRampToValueAtTime(.0001,t+d)
 n.connect(filter).connect(g).connect(p).connect(c.destination)
 n.start();n.onended=()=>{n.disconnect();p.disconnect();filter.disconnect();g.disconnect()}
}
export function ambient(effect:string,near=.4,far=.3){
 last=[effect,near,far]
 bed?.stop();bed=undefined
 if(!ctx||!active)return
 const c=ctx,n=noise(c,4,effect),filter=c.createBiquadFilter(),g=c.createGain(),p=c.createStereoPanner()
 air=g;bed=n;n.loop=true;filter.frequency.value=(spectra[effect]||300)*(.6+near)
 p.pan.value=(near-far)*.6;g.gain.value=ambientLevel*(near+far)*.17
 n.connect(filter).connect(g).connect(p).connect(c.destination);n.start()
 n.onended=()=>{n.disconnect();p.disconnect();filter.disconnect();g.disconnect()}
}
export function volumes(a:number,b:number){ambientLevel=a;fxLevel=b;if(air)air.gain.value=a*(last[1]+last[2])*.17}
export function toggle(on:boolean){
 active=on
 if(on){ctx??=new AudioContext();void ctx.resume();ambient(...last)}
 else {bed?.stop();bed=undefined;void ctx?.suspend()}
}
export function hush(paused:boolean){if(active&&ctx)void (paused?ctx.suspend():ctx.resume())}
