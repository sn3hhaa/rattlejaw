import {MathUtils, Vector3} from 'three'
import R from '@dimforge/rapier3d-compat'
import {dt,type Input} from '../core/input'

const angle=(d:number)=>Math.atan2(Math.sin(d),Math.cos(d))
const orientation={x:0,y:0,z:0,w:1}
// Covers both articulated fans (4.44 m tip to tip) even when banked.
const wing=new R.Cuboid(2.28,.84,.91)
const volume=new Vector3(),center=new Vector3(),path=new Vector3()
export class Glide {
  active=false; packed=false; covered=false; catchTicks=0; landed=0; bank=0; pitch=0; age=0
  heading=0; speed=0; ventral=0; apex=0
  step(input:Input,p:Vector3,v:Vector3,yaw:number,grounded:boolean,low:boolean,world:R.World,hero:R.Collider){
    if(this.landed>0)this.landed--
    if(grounded)this.apex=p.y
    else this.apex=Math.max(this.apex,p.y)
    const ready=v.y<-.7&&this.apex-p.y>=.24
    if(!this.active&&!grounded&&!low&&ready&&input.held.has('Space')){
      const support=world.castShape(hero.translation(),orientation,{x:0,y:-1,z:0},hero.shape,0,1.95,true,R.QueryFilterFlags.EXCLUDE_SENSORS,undefined,hero)
      if(!support){
        this.active=true;this.age=0;this.packed=true;this.catchTicks=0
        this.heading=Math.hypot(v.x,v.z)>1.4?Math.atan2(-v.x,-v.z):yaw
        this.speed=Math.max(7,Math.hypot(v.x,v.z));this.ventral=Math.max(-10,v.y)
      }
    }
    if(!this.active)return false
    this.age+=dt
    const turn=input.axis('KeyD','KeyA'), dive=input.axis('KeyW','KeyS')
    // A soft, early turn towards the city at the outer blocks, before the wall.
    volume.set(-Math.sign(p.x)*MathUtils.smoothstep(Math.abs(p.x),61,73),0,-Math.sign(p.z)*MathUtils.smoothstep(Math.abs(p.z),47,59))
    const edge=Math.min(1,volume.length()),inward=Math.atan2(-volume.x,-volume.z)
    const correction=edge*MathUtils.clamp(angle(inward-this.heading)*2.2,-2.9,2.9)
    this.heading+=(-turn*1.48*(1-edge*.92)+correction)*dt
    this.bank=MathUtils.damp(this.bank,MathUtils.clamp(turn-correction*.34,-1,1),7,dt)
    this.pitch=MathUtils.damp(this.pitch,dive,4,dt)
    this.speed=MathUtils.damp(this.speed,(dive>0?18:dive<0?7.3:12.6)*(this.packed?.68:1),2.3,dt)
    this.ventral=MathUtils.damp(this.ventral,dive>0?-8.8:dive<0?-2.55:-5.35,4.8,dt)
    v.set(-Math.sin(this.heading)*this.speed,this.ventral,-Math.cos(this.heading)*this.speed)
    // Fold ahead of walls, narrow gaps and landing surfaces. The body always
    // uses the standing KCC; the wider envelope must be clear before it opens.
    const s=Math.sin(this.heading/2),c=Math.cos(this.heading/2)
    center.copy(p);center.y+=.85
    path.copy(v).multiplyScalar(.18)
    const close=world.castShape(center,{x:0,y:s,z:0,w:c},path,wing,.05,1,true,R.QueryFilterFlags.EXCLUDE_SENSORS,undefined,hero)
    if(close)this.catchTicks=14
    else if(this.catchTicks)this.catchTicks--
    this.packed=this.catchTicks>0
    return true
  }
  touch(){this.active=false;this.landed=21;this.apex=0}
}
