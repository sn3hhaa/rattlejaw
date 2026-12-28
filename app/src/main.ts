import R from '@dimforge/rapier3d-compat'
import {Clock,Input} from './core/input'
import {stage} from './render/stage'
import {Vector3} from 'three'
import {loadKit,districtView} from './render/relay'
import {crossroads} from './content/crossroads'
import {audio} from './core/audio'
import type {screens} from './screens'
import {session,colliders} from './city/district'
import {clearance} from './city/clearance'
import {Dino} from './player/Dino'
import {Motor} from './player/Motor'
import {Orbit} from './camera/Orbit'

export async function boot(status:HTMLElement,show:ReturnType<typeof screens>){
  const [dino,kit]=await Promise.all([Dino.load(),loadKit(),R.init()])
  const data=crossroads()
  const {scene,renderer,render,warm,fx}=stage(data),world=new R.World({x:0,y:-24,z:0})
  const pad=colliders(world,data);scene.add(dino.root)
  const motor=new Motor(world,new Vector3(...data.spawn)), orbit=new Orbit(),input=new Input(),clock=new Clock(),empty=new Input()
  motor.guard=clearance(data)
  const city=session(scene,data,dino,orbit,motor,pad),view=districtView(scene,data,kit)
  city.hud.hidden=true
  const {signal}=new AbortController()
  let mode='start',last=performance.now(),ending=0,redraw=true,intro=1
  function start(fresh:boolean){
    audio.unlock();if(fresh)city.reset()
    mode='play';status.textContent='';city.hud.hidden=false;input.clear();clock.debt=0;last=performance.now()
  }
  function menu(next:'start'|'pause'|'end'){
    mode=next;city.map.close();input.clear();city.hud.hidden=true;if(next!=='start')show(next,city.run)
  }
  orbit.follow(dino.root,world,motor.collider,0,motor.low,0)
  view(orbit.camera,dino.root.position,city.time,city.power,city.found)
  audio.prepare();await warm(orbit.camera,dino.root.position);last=performance.now()
  let opened=0
  input.bind(renderer.domElement,()=>{if(mode==='play')menu('pause');else if(mode==='pause')start(false)},signal)
  window.addEventListener('keydown',e=>{
    if(e.repeat)return
    if(mode==='play'&&e.code==='KeyM')city.map.toggle()

  })
  window.addEventListener('blur',()=>{if(mode==='play')menu('pause')},{signal})
  window.addEventListener('resize',()=>redraw=true)
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')menu('pause')},{signal})
  if(import.meta.env.DEV)Object.assign(window,{motor,orbit,dino,renderer,city,fx,scene,input,empty,data})
  function frame(now:number,draw=true){
    if(!draw||!opened)opened=now
    if(mode==='pause'&&!redraw)return
    redraw=false
    const seconds=mode==='pause'?0:Math.max(0,(now-last)/1000);last=now
    if(mode==='play')intro=Math.max(0,intro-seconds*1.2)
    const alpha=clock.advance(seconds,()=>{
      if(mode!=='play')return
      if(!city.shot)orbit.tick(input);city.move(input,empty);city.tick(motor.pos,input);input.endTick()
      if(city.run.over){
        mode='result';ending=city.run.won?1.25:.55;city.map.close();motor.prev.copy(motor.pos);motor.speed=0
        dino.react(city.run.won?'celebrate':'damage');audio.play(city.run.won?'win':'lose')
      }
    })
    if(mode==='result'&&(ending-=seconds)<=0)menu('end')
    dino.root.position.lerpVectors(motor.prev,motor.pos,alpha)
    dino.root.rotation.y=motor.oldYaw+(motor.yaw-motor.oldYaw)*alpha
    // While settling only the camera moves, so the dinosaur starts in the same pose as the title picture.
    if(draw)dino.update(motor,Math.min(5/60,seconds))
    const yaw=orbit.yaw,pitch=orbit.pitch,t=intro*intro*(3-2*intro)
    if(t){orbit.yaw+=t*(2.63+.15*Math.sin((now-opened)*.00045));orbit.pitch-=t*.16}
    if(draw&&mode==='start')dino.root.getObjectByName('jaw')?.rotateX(-.16*(1+Math.sin((now-opened)*.003)))
    if(mode==='end'&&dino.remaining<=0)dino.react(city.run.won?'celebrate':'damage')
    orbit.follow(dino.root,world,motor.collider,seconds,motor.low,motor.glide.active?1+.25*motor.glide.pitch:0)
    orbit.pitch=pitch;orbit.yaw=yaw
    if(t){orbit.camera.translateZ(-t*Math.max(0,orbit.boom-1.84));orbit.camera.rotation.order='YXZ';orbit.camera.rotateY(t*.42);orbit.camera.rotateX(-t*.09)}
    if(city.shot){
      // Crane from the player boom up above the strings, not through the shop roofs.
      const mix=Math.min(1,city.age*1.6,(data.relay.duration-city.age)*1.3)
      const t=Math.max(0,mix*mix*(3-2*mix)),[x,y,z]=data.relay.p
      const eye=orbit.camera.position,dir=new Vector3(x+.25,y+6,z+1.8).sub(eye).multiplyScalar(t)
      const hit=world.castShape(eye,{x:0,y:0,z:0,w:1},dir,orbit.probe,.02,1,true,R.QueryFilterFlags.EXCLUDE_SENSORS,undefined,motor.collider)
      eye.addScaledVector(dir,hit?Math.max(0,hit.time_of_impact-.02):1)
      orbit.camera.lookAt(dino.root.position.clone().add(new Vector3(0,1.12,0)).lerp(new Vector3(x-17,y+.4,z+8),t))
    }
    if(!draw)return
    view(orbit.camera,dino.root.position,city.time,city.power,city.found)
    render(orbit.camera,dino.root.position)
  }
  // Settle the camera unseen. The first live frame then matches the title picture, so fade from one to the other.
  menu('start');for(let i=0,t=last;i<150;i++)frame(t+=1000/60,false)
  opened=0;last=performance.now()
  document.body.append(renderer.domElement);renderer.domElement.animate([{opacity:0},{opacity:1}],350)
  renderer.setAnimationLoop(now=>frame(now))
  return start
}
