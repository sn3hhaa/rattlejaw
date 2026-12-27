import {Vector3} from 'three'
import {Dino} from '../player/Dino'

// Reproducible renderer-independent world-space bone trace in Chrome. Sample
// both feet at 144Hz. q=0 is mid stance; reject incomplete contacts at ends.
export async function trace(){
  const d=await Dino.load(),out:Record<string,unknown>={}
  for(const [name,speed,span] of [['crouch',1.65,.245],['walk',2.4,.145],['run',4.5,.104],['sprint',7.3,.084],['turn',4.5,.104]] as const){
    const feet=['l','r'].map(s=>d.root.getObjectByName('foot_'+s)!)
    const steps:Vector3[][]=[[],[]],drifts:number[][]=[[],[]]
    const log:unknown[]=[]
    let yaw=0;d.phase=0;d.root.position.setScalar(0)
    for(let i=0;i<576;i++){
      const oldYaw=yaw;if(name==='turn')yaw+=.017
      const s=name==='turn'?speed+2.5*Math.sin(i/50):speed
      d.root.rotation.y=yaw;d.root.translateZ(-s/144)
      d.update({speed:s,low:name==='crouch',slide:0,grounded:true,doubled:false,airTicks:0,landTicks:0,yaw,oldYaw},1/144)
      if(i<100)continue
      feet.forEach((f,k)=>{
        const q=(d.phase+(k?0.5:0))%1-.5
        const points=steps[k]
        if(Math.abs(q)<span){const v=f.getWorldPosition(new Vector3());points.push(v);log.push([i,k,...v.toArray()])}
        else if(points.length){if(points.length>=3)drifts[k].push(Math.max(...points.map(v=>v.distanceTo(points[0])))*100);points.length=0}
      })
    }
    console.debug(name,JSON.stringify(log).length,'bytes of bone samples')
    Object.assign(window,{['log_'+name]:log})
    out[name]=drifts.map(ds=>ds.map(n=>+n.toFixed(2)))
  }
  return out
}
