import {audio} from './core/audio'
import {lettering} from './letter'
import type {Run} from './city/run'
const key='neondino.circuit.v1'
const stamp=(ticks:number)=>`${Math.floor(ticks/3600)}:${(ticks/60%60).toFixed(2).padStart(5,'0')}`
export function screens(status:HTMLElement,title:string,start:(fresh:boolean)=>void){
  let best=0,local=true
  try{
    const n=Number(localStorage.getItem(key));if(Number.isSafeInteger(n)&&n>0)best=n
    const volume=localStorage.getItem('nd.volume');if(volume!==null&&+volume>=0&&+volume<=1)audio.volume=+volume
  }catch{local=false}
  function store(k:string,value:number){try{localStorage.setItem(k,String(value))}catch{local=false}}
  let keys:(e:KeyboardEvent)=>void
  window.addEventListener('keydown',e=>{if(status.querySelector('main'))keys(e)},true)
  return (mode:'start'|'pause'|'end',run?:Run)=>{
    const end=mode==='end',pause=mode==='pause',win=end&&!!run?.won,record=win&&(!best||run!.score<best)
    if(record){best=run!.score;store(key,best)}
    const sound=()=>{audio.unlock();audio.play('step')}
    function draw(page='',index=0){
      const head=page||(end?win?'City lit':'Game over':pause?'Paused':title)
      const options=page==='Options',controls=page==='Controls'
      const labels=options?['Volume','Back']:controls?['Back']:[pause?'Resume':end?'Retry':'Play',...(pause?['Restart']:[]),'Options','Controls']
      const copy=controls?'WASD　Move　/　Shift　Run<br>Drag or arrows　Look　/　C　Slide<br>Space　Jump twice　/　Hold to glide<br>A D　Bank　/　W S　Dive & flare<br>E　Use　/　M　Map　/　Esc　Pause':page?'':end?win?`${record?'New best!  ':''}${stamp(run!.score)}　·　${run!.count} cubes`:run!.cause+'?  Ouch.':pause?`${stamp(run!.ticks)}　·　${run!.count} cubes`:best?`${local?'Best':'Session'}  ${stamp(best)}`:''
      status.innerHTML=`<main class="${end&&!win?'loss':''}"><h1>${lettering(head,head===title)}</h1>${copy?`<p>${copy}</p>`:''}<nav>${labels.map(s=>`<button aria-label="${s}">${lettering(s)}${s==='Volume'?'<span></span>':''}</button>`).join('')}</nav></main>`
      const buttons=Array.from(status.querySelectorAll('button'))
      function select(i:number){index=(i+labels.length)%labels.length;buttons.forEach((b,j)=>b.classList.toggle('on',j===index))}
      function volume(step:number){const n=Math.round(audio.volume*10);audio.volume=(step?Math.max(0,Math.min(10,n+step)):n)/10;status.querySelector('span')!.textContent=`‹ ${Math.round(audio.volume*10)} ›`;if(step){store('nd.volume',audio.volume);sound()}}
      function go(){
        const label=labels[index];audio.unlock();audio.play('mark')
        if(label==='Volume')volume(audio.volume===1?-10:1)
        else if(label==='Back')draw()
        else if(label==='Options'||label==='Controls')draw(label)
        else start(label!=='Resume')
      }
      select(index);if(options)volume(0)
      buttons.forEach((b,i)=>{b.onpointermove=()=>{if(index!==i){select(i);sound()}};b.onclick=()=>{select(i);go()}})
      keys=e=>{
        e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return
        const k=e.code
        if(k==='Escape'){if(page)draw();else if(pause)start(false)}
        if(k==='KeyR'&&!page)start(true)
        if(k==='ArrowUp'||k==='KeyW'||k==='ArrowDown'||k==='KeyS'||k==='Tab'){select(index+(k==='ArrowUp'||k==='KeyW'||e.shiftKey?-1:1));sound()}
        if(options&&(k==='ArrowLeft'||k==='ArrowRight'))volume(k==='ArrowLeft'?-1:1)
        if(k==='Enter'||k==='Space')go()
      }
    }
    draw()
  }
}
