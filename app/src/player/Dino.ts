import * as T from 'three'
import {Feet,cadence} from './Feet'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {clone} from 'three/addons/utils/SkeletonUtils.js'

export interface Pose {
  speed:number; low:boolean; slide:number; grounded:boolean; doubled:boolean
  airTicks:number; landTicks:number; yaw:number; oldYaw:number; glide?:import('./Glide').Glide
}
const names='idle walk run sprint turn jump double_jump fall land slide crouch look_around collect damage celebrate interact tail deploy soar roll_left roll_right touchdown'.split(' ')
export class Dino {
  mixer:T.AnimationMixer
  feet:Feet;lastSpeed=0;spring=0;momentum=0;turnVelocity=0
  actions=new Map<string,T.AnimationAction>()
  keyed=new Map<T.Object3D,T.Quaternion>()
  phase=0; rest=0; bend=0; reaction=''; remaining=0
  static async load(){
    const loader=new GLTFLoader()
    const [gltf,flight]=await Promise.all(['dino','glide'].map(n=>loader.loadAsync('/assets/hero/'+n+'.glb')))
    const root=clone(gltf.scene),pelvis=root.getObjectByName('pelvis')!
    for(const name of ['foil1','foil3'])pelvis.add(flight.scene.getObjectByName(name)!)
    // Share the approved skeleton. The add-on supplies four extra hinges only.
    const sails=flight.scene.getObjectByName('prism_sails')!
    sails.traverse(m=>{if(m instanceof T.SkinnedMesh){
      m.skeleton.bones=m.skeleton.bones.map((b:T.Bone)=>root.getObjectByName(b.name) as T.Bone)
      if(m.material.name.startsWith('Pulse')){
        m.material=new T.MeshBasicMaterial({vertexColors:true,color:new T.Color(2,2,2)})
      }
    }})
    root.add(sails);sails.visible=false
    return new Dino(root,[...gltf.animations,...flight.animations])
  }
  constructor(public root:T.Object3D,clips:T.AnimationClip[]){
    for(const n of ['pelvis','chest','jaw','skull','tail_1','tail_2','tail_3','tail_4','tail_5']){const b=root.getObjectByName(n);if(b)this.keyed.set(b,b.quaternion.clone())}
    this.mixer=new T.AnimationMixer(root);this.feet=new Feet(root)
    root.traverse(m=>{if(m instanceof T.SkinnedMesh){m.castShadow=true;m.frustumCulled=false}})
    for(const n of names){
      // GLTF accessors can alias time arrays across bones AND clips. Never
      // shift them in place: each alias used to subtract another frame.
      const clip=clips.find(c=>c.name===n)?.clone()
      if(!clip)throw new Error(`Missing dinosaur clip: ${n}`)
      // Blender keys begin at frame one. Remove the held sample at each loop seam.
      const offset=Math.min(...clip.tracks.map(t=>t.times[0]))
      for(const track of clip.tracks)track.shift(-offset)
      clip.resetDuration()
      const a=this.mixer.clipAction(clip);a.play();a.paused=true;a.weight=+(n==='idle');this.actions.set(n,a)
    }
  }
  energy(hp:number){
    this.root.traverse(m=>{
      if(m instanceof T.SkinnedMesh&&m.material.name==='mat_led'){
        const led=m.material
        led.userData.full??=led.emissiveIntensity
        led.emissiveIntensity=led.userData.full*hp/3
        led.emissive.setHex(hp===3?0xffdc06:hp===2?0xff9812:0xff3628)
      }
    })
  }
  react(name:'damage'|'celebrate'|'collect'|'interact'){
    if(this.remaining>0 && this.reaction==='damage')return
    this.reaction=name;this.remaining=this.actions.get(name)!.getClip().duration
  }
  update(p:Pose,seconds:number){
    const s=p.speed, w:Record<string,number>={},time:Record<string,number>={}
    this.rest=s<.1 && p.grounded && !p.low?this.rest+seconds:0
    const g=p.glide,sails=this.root.getObjectByName('prism_sails')!
    sails.visible=!!g?.active&&!g.packed
    if(g?.active){
      const opening=1-T.MathUtils.smoothstep(g.age,.34,.5),bank=Math.abs(g.bank)
      w.deploy=opening;time.deploy=g.age
      w.soar=(1-opening)*(1-bank)
      w[g.bank<0?'roll_left':'roll_right']=(1-opening)*bank
      if(g.packed&&g.age>.48){
        for(const k in w)w[k]*=.32
        w.touchdown=.68;time.touchdown=.16
      }
    }else if(!p.grounded){
      const up=p.doubled?'double_jump':'jump'
      const f=T.MathUtils.clamp((p.airTicks-17)/6,0,1)
      w[up]=1-f;w.fall=f;time[up]=p.airTicks/60
    }else if(p.low){
      w[p.slide?'slide':'crouch']=1
      if(!p.slide){this.phase=(this.phase+seconds*cadence(s,true)*Math.min(1,s/1.65))%1;time.crouch=this.phase*this.actions.get('crouch')!.getClip().duration}
    }
    else if(this.rest%10>7.2){w.look_around=1;time.look_around=this.rest%10-7.2}
    else {
      const run=T.MathUtils.smoothstep(s,2.8,4.4), sprint=T.MathUtils.smoothstep(s,5.4,7)
      this.phase=(this.phase+seconds*cadence(s,false)*Math.min(1,s/2.4))%1
      w.idle=Math.max(0,1-s/1.6);w.walk=1-run-w.idle;w.run=run-sprint;w.sprint=sprint
      if(p.landTicks){
        const weight=Math.min(1,p.landTicks/4)*(s>2?.41:1)
        for(const k in w)w[k]*=1-weight
        w.land=weight;time.land=(12-p.landTicks)/60
      }
    }
    if(g?.landed&&p.grounded&&!p.low){
      const weight=.72*g.landed/21
      for(const k in w)w[k]*=1-weight
      w.touchdown=weight;time.touchdown=.19+(21-g.landed)/85
    }
    if(g?.active)this.remaining=0
    if(this.remaining>0){
      const n=this.reaction,a=this.actions.get(n)!, weight=p.low?0:n==='collect'&&s>0?.25:1
      for(const k in w)w[k]*=1-weight
      w[n]=weight;time[n]=a.getClip().duration-this.remaining;this.remaining-=seconds
    }
    const fade=1-Math.exp(-seconds*(p.low?35:21))
    for(const [n,a] of this.actions){
      const duration=a.getClip().duration
      a.weight+=((w[n]||0)-a.weight)*fade
      a.enabled=a.weight>.0001
      a.time=['walk','run','sprint'].includes(n)?duration*this.phase:time[n]!==undefined?Math.min(duration,time[n]):(a.time+seconds)%duration
    }
    // The mixer skips bones whose keyed pose did not change, so undo last frame's extra turns first.
    for(const [bone,q] of this.keyed)bone.quaternion.copy(q)
    this.mixer.update(0)
    for(const [bone,q] of this.keyed)q.copy(bone.quaternion)
    if(g?.active)this.root.getObjectByName('pelvis')!.rotateX(-.2*g.pitch)
    this.feet.update(this.phase,s,p.low,p.grounded&&!p.slide)
    const turn=T.MathUtils.clamp(p.yaw-p.oldYaw,-.16,.16)
    this.turnVelocity+=(turn-this.bend)*180*seconds;this.turnVelocity*=Math.exp(-15*seconds);this.bend+=this.turnVelocity*seconds
    this.momentum+=(s-this.lastSpeed)*.19-this.spring*135*seconds;this.lastSpeed=s
    this.momentum*=Math.exp(-12*seconds);this.spring+=this.momentum*seconds
    this.root.getObjectByName('chest')?.rotateY(this.bend)
    this.root.getObjectByName('jaw')?.rotateX(-Math.abs(this.spring)*.6)
    this.root.getObjectByName('tail_1')?.rotateX(this.spring*1.7)
    this.root.getObjectByName('skull')?.rotateX(-this.spring)
    // Mixer restores each keyed rotation before applying the turn lag.
    for(let i=1;i<=5;i++)this.root.getObjectByName('tail_'+i)?.rotateZ(-this.bend*.68)
    this.root.getObjectByName('skull')?.rotateZ(this.bend*.88)
  }
}
