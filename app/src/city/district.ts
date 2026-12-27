import R from '@dimforge/rapier3d-compat'
import * as T from 'three'
import type {District} from '../content/district'
import {Run,targets,quota} from './run'
import {course} from '../render/course'
import {radar} from './map'
import {audio} from '../core/audio'
import type {Orbit} from '../camera/Orbit'
import type {Dino} from '../player/Dino'
import {dt,Input} from '../core/input'
import {area} from '../content/kit'
import {liftZ,summit} from '../content/routes'
import type {Motor} from '../player/Motor'

export function colliders(world:R.World,data:District){
  let pad:R.Collider|undefined
  for(const {p,size:[w,h,d],rise} of data.solids){
    let shape:R.ColliderDesc
    if(rise){
      const vertices=[]
      for(const a of [-1,1])for(const b of [-1,1])vertices.push(w*a/2,-h/2,d*b/2,w*a/2,a*rise/2,d*b/2)
      shape=R.ColliderDesc.convexHull(new Float32Array(vertices))!
    }else shape=R.ColliderDesc.cuboid(w/2,h/2,d/2)
    const collider=world.createCollider(shape.setTranslation(...p))
    if(p[2]===liftZ&&h===.304)pad=collider
  }
  pad?.setEnabled(false);world.step();return pad!
}
export function wave(distance:number,age:number,standby:number){
  const t=age-distance
  if(t<0)return standby
  return T.MathUtils.lerp(standby,1,T.MathUtils.smoothstep(t,0,.29))+1.45*Math.max(0,1-Math.abs(t-.35)*3.1)
}
export function session(scene:T.Scene,data:District,dino:Dino,orbit:Orbit,motor:Motor,pad:R.Collider){
  const plate=data.items.find(i=>i.asset==='lift_pad')!,start=new T.Vector3()
  const {relay}=data,origin=new T.Vector3(...relay.p),pickups=targets(data),paint=course(scene)
  let arrival=0,launch=0,ride=0,up=true,time=0,age=-1,shot=false,run=new Run(),stride=0
  const shops=data.items.filter(i=>i.asset==='broth_cart'||i.asset==='vending').map(i=>({p:new T.Vector3(...i.p),used:false,label:i.asset==='vending'?'Coolant':'Noodles'}))
  const found=(id:string)=>run.collected.has(id)
  function onPad(p:T.Vector3){return Math.abs(p.x)<1.58&&Math.abs(p.z-liftZ)<1.62&&(Math.abs(p.y)<.12||Math.abs(p.y-summit)<.12)}
  const boost=new Input(),exit=new Input();exit.held.add('KeyW')
  for(const code of ['KeyW','ShiftLeft','Space'])boost.held.add(code)
  function runway(p:T.Vector3){return Math.abs(p.x)<1.69&&p.z>=-46.25&&p.z< -39.7&&Math.abs(p.y-summit)<.12}
  function move(input:Input,empty:Input){
    const p=motor.pos
    if(arrival){
      if(input.held.size||input.dx||input.dy)arrival=0
      else{
        orbit.yaw=Math.PI*T.MathUtils.smoothstep(arrival,2,74);orbit.pitch=.07
        motor.step(arrival<54?exit:empty,0)
        if(++arrival>75)arrival=0
        return
      }
    }
    if(!ride&&motor.grounded&&onPad(p)&&!motor.low&&input.edges.has('KeyE')){
      up=p.y<2;start.copy(p);pad.setEnabled(false);ride=1;input.clear();audio.play('mark')
    }
    if(!ride){
      if(p.y<5&&pad.isEnabled()){pad.setEnabled(false);plate.p[1]=-.28}
      if(!shot&&motor.grounded&&runway(p)&&!motor.low&&input.edges.has('Space')){
        launch=70;motor.velocity.set(0,0,7.3);boost.edges.add('Space');orbit.look=0
      }
      const flying=motor.glide.active
      if(launch)motor.velocity.z=11
      motor.step(launch?boost:shot?empty:input,launch?Math.PI:orbit.yaw)
      boost.endTick()
      if(launch){launch--;if(motor.glide.active||motor.grounded)launch=0}
      if(!flying&&motor.glide.active)audio.play('open')
      orbit.chase(motor.glide,input);return
    }
    const t=T.MathUtils.smoothstep(ride,20,245),a=T.MathUtils.smoothstep(ride,0,20)
    motor.prev.copy(p);motor.velocity.setScalar(0);motor.speed=0
    p.lerpVectors(start,new T.Vector3(0,0,liftZ),a);p.y=(up?t:1-t)*summit
    plate.p[1]=p.y-(p.y===0?.28:.304)
    motor.body.setNextKinematicTranslation({x:p.x,y:p.y+.77,z:p.z})
    if(++ride>245){
      if(up){arrival=1;pad.setTranslation({x:0,y:summit-.152,z:liftZ});pad.setEnabled(true)}
      ride=0;input.clear();audio.play('mark')
    }
    motor.world.step()
  }
  const ring=new T.Mesh(new T.RingGeometry(.94,1,80),new T.MeshBasicMaterial({color:data.accent,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
  ring.rotation.x=-Math.PI/2;ring.position.copy(origin);scene.add(ring)
  const sparks=Array.from({length:24},()=>{const m=new T.Mesh(new T.BoxGeometry(.07,.07,.07),new T.MeshBasicMaterial({color:new T.Color(0x20eeff).multiplyScalar(3)}));scene.add(m);m.visible=false;return m})
  let burst=-1,message='',until=0
  const centre=new T.Vector3(),hud=document.createElement('div');hud.id='hud';document.body.append(hud)
  hud.innerHTML=`<div id="place"><small></small><span></span><div id="tasks"></div></div><div id="meter"><strong></strong><i></i><b></b><em>/ ${quota}</em></div><div id="guide"></div><div id="notice"></div>`
  const map=radar(hud,pickups,origin)
  function text(selector:string,value:string){const node=hud.querySelector(selector)!;if(node.textContent!==value)node.textContent=value}
  const power=(pos:T.Vector3,standby:number)=>age<0?standby:wave(origin.distanceTo(pos)/relay.speed,age,standby)
  function reset(){
    pad.setEnabled(false);plate.p[1]=-.28;motor.reset();orbit.yaw=0;orbit.pitch=.095;orbit.boom=4.2
    dino.remaining=0;dino.rest=0;arrival=launch=ride=time=stride=until=orbit.spread=orbit.look=0;burst=age=-1;run=new Run();shot=false;dino.energy(run.hp)
    shops.forEach(s=>s.used=false);map.close();paint(run);sparks.forEach(m=>m.visible=false);ring.position.y=origin.y+.24;ring.visible=true
  }
  function tick(p:T.Vector3,input:Input){
    time+=dt
    if(age>=0)age+=dt
    const shop=!shot&&!ride&&motor.grounded&&run.hp<3&&shops.find(s=>!s.used&&s.p.distanceToSquared(p)<5.3)
    const {hp,fast,air}=run
    if(shot){
      orbit.yaw+=Math.atan2(Math.sin(relay.yaw-orbit.yaw),Math.cos(relay.yaw-orbit.yaw))*.095
      orbit.pitch+=(relay.pitch-orbit.pitch)*.1
      if(age>=relay.duration||input.edges.has('KeyE')){shot=false;age=100;input.clear()}
    }else{
      const warning=run.warning
      run.step(motor,!!ride)
      if(warning!==run.warning&&/^(Steam building|Live grid)/.test(run.warning))audio.play('alarm')
      if(!motor.grounded&&motor.airTicks===1&&motor.velocity.y>4)audio.play('jump')
      if(hp!==run.hp)dino.energy(run.hp)
      if(hp>run.hp){
        audio.play('hit');dino.react('damage');message=run.cause+'   −'+(hp-run.hp);until=time+1.4
        hud.animate([{boxShadow:'inset 0 0 120px #f03459'}, {boxShadow:'none'}],550)
      }else if(fast!==run.fast||air!==run.air){
        audio.play('mark');dino.react('collect');message=(fast!==run.fast?'Market sprint ✓':'South jump ✓')+(run.hp>hp?'   +1 energy':'');until=time+1.6;centre.copy(p);burst=time
      }else if(motor.grounded&&(stride+=motor.speed*dt)>1.55){stride=0;audio.play('step')}
      if(!run.over){
        if(shop&&run.hp<3&&input.edges.has('KeyE')){
          shop.used=true;run.hp++;dino.energy(run.hp);dino.react('interact');audio.play('mark')
          centre.copy(p);burst=time;message=shop.label+'   +1 energy';until=time+1.35
        }
        for(const c of pickups)if(!found(c.id)&&c.pos.distanceToSquared(p)<(c.id.startsWith('nc.air.')&&motor.glide.active?5.75:1.18)){
          run.collected.add(c.id);dino.react('collect');centre.copy(c.pos);burst=time;audio.play('cube')
          hud.querySelector('b')!.animate([{transform:'scale(1.38)',color:'#fff'},{transform:'scale(1)'}],350)
        }
        if(!run.online&&origin.distanceTo(p)<2.6&&motor.grounded&&input.edges.has('KeyE')){
          run.online=shot=true;age=0;input.clear();dino.react('celebrate');audio.play('power')
        }
      }
    }
    paint(run)
    const [target,hint]=run.goal(p,origin,pickups)
    map.update(run,motor,orbit,target)
    const teeth=hud.querySelector('strong')!
    if(teeth.dataset.hp!==String(run.hp)){teeth.dataset.hp=String(run.hp);teeth.innerHTML='<u></u>'.repeat(run.hp)+'<u class="off"></u>'.repeat(3-run.hp)}
    text('b',String(run.count))
    text('small',`${Math.floor(run.ticks/60)}s  ◆  ${area(p.x,p.y,p.z)}`)
    const angle=Math.atan2(target.x-p.x,p.z-target.z)+orbit.yaw
    const arrow='↑↗→↘↓↙←↖'[(Math.round(angle*4/Math.PI)%8+8)%8]
    text('span',shot?'Restoring power…':run.won?'Rooftop reached!':`${arrow}  ${hint}  ·  ${Math.round(p.distanceTo(target))} m`)
    text('#tasks',[[run.air,'Jump'],[run.fast,'Sprint'],[run.online,'Power'],[run.ready,'Lift → Roof']].map(([yes,label])=>(yes?'✓ ':'○ ')+label).join('    '))
    text('#notice',time<until?message:run.warning)
    text('#guide',shop&&!shop.used?'E   '+shop.label+'   +1 energy':ride?'Skyline express  •  '+Math.round(p.y)+' m':motor.glide.active?'A D   Bank     W   Dive     S   Flare     •     '+Math.round(p.y)+' m':launch?'Deploying wings…':runway(p)?'Space   Launch south'+(onPad(p)?'     E   Street':''):onPad(p)?'E   Sky lift • '+(p.y>2?'Street':'Skyline'):shot?'E   Skip':!run.online&&origin.distanceTo(p)<2.6?'E   Restore district power':p.y>3&&motor.airTicks>12?'Hold Space   Glide from height':time<6?'WASD   Move     Shift   Run     Space   Jump     Esc   Pause':'')
    ring.visible=age<0||age<5;ring.scale.setScalar(age<0?1+.18*Math.sin(4*time):1+age*relay.speed);ring.material.opacity=age<0?.75:Math.min(1,1-age/5)
    if(age>=0)ring.position.y=Math.max(.12,origin.y+.24-age*2)
    sparks.forEach((m,i)=>{const t=(time-burst)*1.9;m.visible=burst>=0&&t<1;if(!m.visible)return
      m.position.copy(centre).add(new T.Vector3(Math.sin(i*2.4)*t,.72+t*(i%6)*.46-t*t,Math.cos(i*2.4)*t));m.scale.setScalar(1-t);m.rotation.set(i,t*6,i)})
  }
  reset()
  return {move,tick,power,found,reset,map,hud,get run(){return run},get shot(){return shot},get time(){return time},get age(){return age}}
}
