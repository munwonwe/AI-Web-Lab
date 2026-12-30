import { useEffect,useRef } from 'react'
import * as T from 'three'
export default function Stairs({scene,reduced}:{scene:number;reduced:boolean}){
 const ref=useRef<HTMLCanvasElement>(null)
 const refresh=useRef<(step:number,still:boolean)=>void>(()=>{})
 useEffect(()=>{
  const canvas=ref.current!
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
  if(!gl||gl.isContextLost())return
  let renderer:T.WebGLRenderer
  try{renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})}
  catch{canvas.hidden=true;return}
  const stage=new T.Scene(), camera=new T.PerspectiveCamera(48,1,.1,80)
  const box=new T.BoxGeometry(1,.21,.43)
  const stone=new T.MeshStandardMaterial({color:0x567390,roughness:.86})
  const light=new T.DirectionalLight(0xffdab2,3.2)
  light.position.set(-4,7,2)
  stage.fog=new T.FogExp2(0x132338,.056)
  stage.add(light,new T.HemisphereLight(0xc2eaff,0x1b2238,1.4))
  for(let i=0;i<6;i++){
   const flight=new T.Group()
   for(let j=0;j<28;j++){
    const step=new T.Mesh(box,stone)
    step.position.set(0,j*.19,-j*.36)
    flight.add(step)
   }
   flight.position.set(i%2?3:-3,-3,3-i*.68)
   flight.rotation.z=(i%2?1:-1)*Math.floor(i/2)*Math.PI/2
   if(i>1)flight.position.y=i>3?3:-1.3
   stage.add(flight)
  }
  let id=0, start=performance.now(), lost=false,step=0,still=false
  let scale=Math.min(1.4,devicePixelRatio),previous=0,slow=0
  function draw(now:number){
   if(lost||gl!.isContextLost())return
   if(previous&&now-previous>34&&++slow===4){
    scale=Math.max(.65,scale*.65)
    renderer.setPixelRatio(scale)
   }
   previous=now
   const t=still?1:Math.min(1,(now-start)/950)
   camera.position.set(Math.sin(step*2)*(1-t)*.45,.15,7+Math.cos(t*Math.PI)*.58)
   camera.lookAt(0,.04,-1)
   renderer.render(stage,camera)
   if(t<1)id=requestAnimationFrame(draw)
  }
  function resize(){
   const {clientWidth:w,clientHeight:h}=canvas
   if(w*h===0||lost||gl!.isContextLost())return
   camera.aspect=w/h
   camera.updateProjectionMatrix()
   renderer.setPixelRatio(scale)
   renderer.setSize(w,h,false)
   cancelAnimationFrame(id);draw(performance.now())
  }
  function loss(e:Event){e.preventDefault();lost=true;canvas.hidden=true;cancelAnimationFrame(id)}
  function restore(){lost=false;canvas.hidden=false;start=performance.now();resize()}
  const obs=new ResizeObserver(resize);obs.observe(canvas)
  refresh.current=(next,instant)=>{step=next;still=instant;start=performance.now();previous=0;slow=0;resize()}
  canvas.addEventListener('webglcontextlost',loss);canvas.addEventListener('webglcontextrestored',restore)
  return ()=>{cancelAnimationFrame(id);obs.disconnect();canvas.removeEventListener('webglcontextlost',loss);canvas.removeEventListener('webglcontextrestored',restore);box.dispose();stone.dispose();renderer.dispose()}
 },[])
 useEffect(()=>refresh.current(scene,reduced),[scene,reduced])
 return <canvas aria-hidden ref={ref}/>
}
