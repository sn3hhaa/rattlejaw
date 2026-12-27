import * as T from 'three'
import R from '@dimforge/rapier3d-compat'
import {Input,dt} from '../core/input'
export class Orbit {
  camera=new T.PerspectiveCamera(66,1,.045,190)
  yaw=0; pitch=.095; boom=4.2; sensitivity=.005; invert=false
  height=1.12; spread=0; look=0
  chase(glide:import('../player/Glide').Glide,input:Input){
    const manual=input.dx||input.dy||[...input.held].some(k=>k.startsWith('Arrow'))
    this.look=manual?85:Math.max(0,this.look-1)
    if(!glide.active||this.look)return
    const delta=glide.heading-this.yaw
    this.yaw+=Math.atan2(Math.sin(delta),Math.cos(delta))*.124
    this.pitch=Math.max(-.16,T.MathUtils.damp(this.pitch,.36+.18*glide.pitch,4,dt))
  }
  probe=new R.Ball(.24)
  private lift=0
  tick(input:Input){
    this.yaw+=input.axis('ArrowLeft','ArrowRight')*dt*2.5-input.dx*this.sensitivity
    this.pitch=T.MathUtils.clamp(this.pitch+input.axis('ArrowDown','ArrowUp')*dt*1.65+input.dy*this.sensitivity*(this.invert?-1:1),-.16,1.12)
  }
  follow(root:T.Object3D,world:R.World,hero:R.Collider,seconds:number,low:boolean,flight=0){
    this.spread=T.MathUtils.damp(this.spread,flight,5,seconds)
    const reach=4.2+1.64*this.spread
    this.camera.fov=66+9*this.spread;this.camera.updateProjectionMatrix()
    this.height=T.MathUtils.damp(this.height,low?.61:1.12,10,seconds)
    const focus=root.position.clone();focus.y+=this.height
    const pitch=this.pitch*(.14+.86*(this.height-.61)/.51)
    const d=new T.Vector3()
    const cast=(a:number)=>{
      d.set(Math.sin(this.yaw)*Math.cos(a),Math.sin(a),Math.cos(this.yaw)*Math.cos(a))
      const hit=world.castShape(focus,{x:0,y:0,z:0,w:1},d,this.probe,.015,reach,true,R.QueryFilterFlags.EXCLUDE_SENSORS,undefined,hero)
      return hit?Math.max(0,hit.time_of_impact-.04):reach
    }
    // Pivot up around the player in tight streets, never change steering yaw.
    let limit=cast(pitch)
    const raise=(1.35-pitch)*(1-T.MathUtils.smoothstep(limit,.77,2.5))
    this.lift=Math.max(raise,T.MathUtils.damp(this.lift,raise,8,seconds))
    if(this.lift>.003){
      const alt=cast(Math.min(1.35,pitch+this.lift))
      if(alt>=limit||alt>2.6)limit=alt
      else cast(pitch)
    }
    this.boom=Math.min(limit,T.MathUtils.damp(this.boom,limit,6,seconds))
    this.camera.position.copy(focus).addScaledVector(d,this.boom);this.camera.lookAt(focus)
    root.visible=this.boom>.68
  }
}
