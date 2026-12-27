import {Glide} from './Glide'
import R from '@dimforge/rapier3d-compat'
import {Vector3} from 'three'
import {dt,Input} from '../core/input'

const capsule=(height:number)=>new R.Capsule(height/2-.34,.34)
export class Motor {
  pos=new Vector3(); prev=new Vector3(); velocity=new Vector3()
  yaw=0; oldYaw=0; grounded=true; low=false; slide=0; doubled=false
  speed=0; buffer=0; grace=6; airTicks=0; landTicks=0
  jumpHeld=false
  glide=new Glide()
  guard?:(p:Vector3,m:{x:number,y:number,z:number},low:boolean)=>void
  body:R.RigidBody; collider:R.Collider; kcc:R.KinematicCharacterController
  constructor(public world:R.World, public spawn=new Vector3()){
    this.pos.copy(spawn);this.prev.copy(spawn)
    this.body=world.createRigidBody(R.RigidBodyDesc.kinematicPositionBased().setTranslation(spawn.x,spawn.y+.77,spawn.z))
    this.collider=world.createCollider(new R.ColliderDesc(capsule(1.5)),this.body)
    this.kcc=world.createCharacterController(.02)
    this.kcc.enableAutostep(.26,.15,false);this.kcc.setMaxSlopeClimbAngle(40*Math.PI/180)
    this.kcc.setMinSlopeSlideAngle(41*Math.PI/180)
  }
  fell=false
  reset(){
    this.world.removeCharacterController(this.kcc);this.world.removeRigidBody(this.body)
    Object.assign(this,new Motor(this.world,this.spawn),{guard:this.guard})
    this.world.step()
  }
  private stance(low:boolean){
    if(this.low===low)return
    const height=low?.78:1.5, shape=capsule(height)
    const centre=this.pos.clone();centre.y+=height/2+.02
    // Only sweep the crown; touching ground should never block standing.
    if(!low && this.world.castShape(this.collider.translation(),this.body.rotation(),{x:0,y:1,z:0},new R.Ball(.34),.01,.77,true,R.QueryFilterFlags.EXCLUDE_SENSORS,undefined,this.collider))return
    this.collider.setShape(shape);this.body.setTranslation(centre,true);this.low=low
    this.world.propagateModifiedBodyPositionsToColliders()
  }
  step(input:Input,view:number){
    const {held,edges}=input, v=this.velocity
    this.prev.copy(this.pos);this.oldYaw=this.yaw
    const crouch=['KeyC','ControlLeft','ControlRight']
    if(this.slide)this.slide--
    if(this.grounded && !this.low && this.speed>=4 && crouch.some(k=>edges.has(k)))this.slide=39
    this.stance(this.slide>0 || (this.grounded && crouch.some(k=>held.has(k))))
    if(edges.has('Space')&&!this.glide.active)this.buffer=8
    if(this.grounded)this.grace=6
    if(this.buffer && (!this.doubled || this.grace)){
      this.slide=0;this.stance(false)
      if(!this.low){
        this.doubled=!this.grace;v.y=this.doubled?8.4:9.6
        this.grace=this.buffer=this.airTicks=0;this.grounded=false
      }
    }
    if(this.jumpHeld&&!held.has('Space')&&!this.grounded&&v.y>3.6)v.y=3.6
    this.jumpHeld=held.has('Space')
    if(this.buffer)this.buffer--
    if(!this.grounded && this.grace)this.grace--
    const flying=this.glide.step(input,this.pos,v,this.yaw,this.grounded,this.low,this.world,this.collider)
    if(!flying){
    const x=input.axis('KeyD','KeyA'), f=input.axis('KeyW','KeyS')
    const mag=Math.hypot(f,x)||1, c=Math.cos(view), s=Math.sin(view)
    const target=this.low?1.65:held.has('AltLeft')||held.has('AltRight')?2.4:held.has('ShiftLeft')||held.has('ShiftRight')?7.3:4.5
    const dx=(x*c-f*s)*target/mag-v.x,dz=(-x*s-f*c)*target/mag-v.z
    const accel=!this.grounded?7:!x&&!f?22:14+12*Math.min(1,Math.hypot(v.x,v.z)/1.2)
    const gain=Math.min(1,accel*dt/(Math.hypot(dx,dz)||1))
    if(this.slide){v.x*=.994;v.z*=.994}
    else {v.x+=dx*gain;v.z+=dz*gain}
    }
    if(Math.hypot(v.x,v.z)>.15){
      const delta=Math.atan2(-v.x,-v.z)-this.yaw
      this.yaw+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-11*dt))
    }
    const dy=this.grounded?-.003:flying?v.y*dt:(v.y-12*dt)*dt
    if(!flying)v.y-=24*dt
    const k=this.kcc
    if(dy<0)k.enableSnapToGround(.16);else k.disableSnapToGround()
    k.computeColliderMovement(this.collider,{x:v.x*dt,y:dy,z:v.z*dt},R.QueryFilterFlags.EXCLUDE_SENSORS)
    const m=k.computedMovement()
    if(dy>0 && m.y<dy-.001)v.y=0
    const was=this.grounded;this.grounded=dy<0 && k.computedGrounded()
    if(this.grounded){
      if(!was && this.airTicks>4)this.landTicks=12
      if(flying){
        this.glide.touch();this.buffer=0
        const ratio=6.7/this.glide.speed;v.x*=ratio;v.z*=ratio
      }
      v.y=0;this.airTicks=0;this.doubled=false
    }else{this.airTicks++;this.landTicks=0}
    if(this.landTicks)this.landTicks--
    this.guard?.(this.pos,m,this.low)
    this.pos.add(m);this.speed=Math.hypot(m.x,m.z)/dt
    this.fell=this.pos.y<this.spawn.y-12
    this.body.setNextKinematicTranslation({x:this.pos.x,y:this.pos.y+(this.low?.41:.77),z:this.pos.z})
    this.world.step()
  }
}
