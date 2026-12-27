import {MathUtils, Object3D, Quaternion, Vector3} from 'three'
const smooth=MathUtils.smoothstep
export const cadence=(s:number,low:boolean)=>low?1.72:1.5+.65*smooth(s,2.4,4.5)+.45*smooth(s,4.5,7.3)

// Preserve the baked knee arc, redirect the two links towards the contact
// in world space, then apply the residual to the rig's telescoping ankle.
function aim(link:Object3D,end:Vector3,goal:Vector3,weight:number){
  const start=link.getWorldPosition(new Vector3())
  const q=new Quaternion().setFromUnitVectors(end.clone().sub(start).normalize(),goal.clone().sub(start).normalize())
  q.multiply(link.getWorldQuaternion(new Quaternion())).premultiply(link.parent!.getWorldQuaternion(new Quaternion()).invert())
  link.quaternion.slerp(q,weight)
}
export class Feet {
  private legs
  constructor(private root:Object3D){
    this.legs=['l','r'].map(k=>({foot:root.getObjectByName('foot_'+k)!,anchor:new Vector3(),rotation:new Quaternion(),locked:false}))
  }
  update(phase:number,speed:number,low:boolean,active:boolean){
    const span=low?.245:.145-.041*smooth(speed,2.4,4.5)-.02*smooth(speed,4.5,7.3)
    this.legs.forEach((leg,k)=>{
      const foot=leg.foot,shin=foot.parent!,thigh=shin.parent!,q=(phase+(k?.5:0))%1-.5
      const idle=speed<.08
      if(!active){leg.locked=false;return}
      const planted=idle||Math.abs(q)<=span
      const target=foot.getWorldPosition(new Vector3()),rot=foot.getWorldQuaternion(new Quaternion())
      if(planted&&!leg.locked){
        leg.anchor.copy(target);leg.anchor.y=this.root.position.y+.107;leg.rotation.copy(rot);leg.locked=true
      }
      if(planted&&leg.anchor.distanceTo(this.root.position)>.53)leg.locked=false
      if(leg.locked){
        const f=planted?1:1-smooth(q,span,span+.14)
        if(!planted&&(q<0||f===0)){leg.locked=false;return}
        target.lerp(leg.anchor,f);rot.slerp(leg.rotation,f)
        aim(thigh,foot.getWorldPosition(new Vector3()),target,.7)
        aim(shin,foot.getWorldPosition(new Vector3()),target,1)
        foot.position.copy(shin.worldToLocal(target))
        foot.quaternion.copy(shin.getWorldQuaternion(new Quaternion()).invert().multiply(rot))
      }
    })
  }
}
