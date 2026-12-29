const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const holdUntil=850
const dissolveTime=200

export function startBrandIntro(enabled=true){
  const intro=document.getElementById('brand-intro')
  if(!enabled||reduced.matches||typeof intro.show!=='function')return
  if(performance.getEntriesByType('navigation')[0]?.type==='back_forward')return
  const picture=intro.querySelector('img')
  const skip=intro.querySelector('button')
  const abort=new AbortController()
  const options={signal:abort.signal}
  let timer
  let fallback
  function finish(){
    clearTimeout(timer)
    clearTimeout(fallback)
    abort.abort()
    if(intro.open)intro.close()
    intro.classList.remove('intro-transfer')
  }
  function dissolve(){
    intro.classList.add('intro-transfer')
    fallback=setTimeout(finish,dissolveTime+50)
  }
  function open(){
    if(abort.signal.aborted||reduced.matches||document.body.dataset.screen!=='welcome'||!picture.naturalWidth)return
    try { intro.show() } catch { return }

    timer=setTimeout(dissolve,holdUntil)
  }

  skip.addEventListener('click',finish,options)
  intro.addEventListener('cancel',event=>{event.preventDefault();finish()},options)
  intro.addEventListener('animationend',event=>{
    if(event.target===intro&&event.animationName==='intro-dissolve')finish()
  },options)
  reduced.addEventListener('change',finish,options)
  window.addEventListener('hashchange',finish,options)
  window.addEventListener('pagehide',finish,options)
  if(picture.complete)open()
  else {
    const deadline=performance.now()+1000
    picture.addEventListener('load',()=>{
      if(performance.now()<=deadline)open()
      else finish()
    },{...options,once:true})
    picture.addEventListener('error',finish,{...options,once:true})
  }
}
