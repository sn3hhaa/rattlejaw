import {Vector3} from 'three'
import {liftZ,summit} from '../content/routes'
import type {District} from '../content/district'
import type {Motor} from '../player/Motor'

export const quota=6
export const sprint=new Vector3(-34,0,0), jump=new Vector3(0,0,30.5)
export const lift=new Vector3(0,0,liftZ),roof=new Vector3(0,summit,-48)
// Strips across the lane, with open pavement at both ends.
export const grids=[[0,7],[0,21.5],[-18,0,1],[34,0,1],[-12,39,1,-4]].map(([x,z,side,y=0])=>({p:new Vector3(x,y,z),w:side?1.6:5,d:side?5:1.6}))
export const vents=[[0,-29],[-50,-12],[50,12]].map(([x,z])=>({p:new Vector3(x,0,z),w:5,d:1.6}))
export function vent(ticks:number){return ticks%300<126?'safe':ticks%300<210?'warning':'hot'}
export const inside=(p:Vector3,g:typeof grids[number],margin=0)=>Math.abs(p.x-g.p.x)<g.w/2+margin&&Math.abs(p.z-g.p.z)<g.d/2+margin&&Math.abs(p.y-g.p.y)<.26+margin
export function targets(data:District){
  return data.cubes.map(c=>({id:c.id,pos:new Vector3(...c.p)}))
}
export class Run {
  collected=new Set<string>()
  fast=false;air=false;online=false;won=false
  ticks=0;hp=3;shield=0;peak=0;cause='';warning=''
  get count(){return this.collected.size}
  get ready(){return this.online&&this.fast&&this.air&&this.count>=quota}
  get over(){return this.won||!this.hp}
  get score(){return Math.max(1,this.ticks-120*Math.max(0,this.count-quota))}
  hurt(cause:string,amount=1){
    if(this.over||this.shield&&amount===1)return
    this.hp=Math.max(0,this.hp-amount);this.shield=105;this.cause=cause
  }
  step(m:Pick<Motor,'pos'|'grounded'|'speed'|'velocity'|'fell'>&{glide?:{active:boolean}},ride:boolean){
    if(this.over)return
    this.ticks++;if(this.shield)this.shield--
    const {pos:p,grounded}=m,drop=this.peak-p.y
    this.warning=''
    const gliding=m.glide?.active
    if(!ride){
      if(m.fell||grounded&&drop>12)this.hurt('Fatal fall',3)
      else if(grounded&&drop>6)this.hurt('Hard landing')
      if(!grounded&&drop>6)this.warning='Long drop!'
      const phase=vent(this.ticks)
      for(const v of vents)if(inside(p,v,7)){
        this.warning=phase==='safe'?'Steam vent   /   Clear to cross':phase==='warning'?'Steam building   /   Stand clear!':'Hot steam   /   Wait for green'
        if(phase==='hot'&&p.y<2.3&&p.y>-.25&&Math.abs(p.x-v.p.x)<v.w/2&&Math.abs(p.z-v.p.z)<v.d/2)this.hurt('Steam vent')
      }
      const danger=grids.find(g=>inside(p,g,4.6))
      if(danger){
        this.warning='Live grid   /   Hold Space to jump or go around'
        if(inside(p,danger))this.hurt('Live grid')
      }
    }
    this.peak=grounded||ride||gliding?p.y:Math.max(p.y,this.peak)
    if(!this.hp)return
    if(!this.fast&&grounded&&p.distanceTo(sprint)<2&&m.speed>5.6){this.fast=true;this.hp=Math.min(3,this.hp+1)}
    if(!this.air&&p.distanceTo(jump)<2&&m.velocity.y>4){this.air=true;this.hp=Math.min(3,this.hp+1)}
    // Future glide launch checkpoint.
    if(grounded&&this.ready&&p.distanceTo(roof)<1.7)this.won=true
  }
  goal(p:Vector3,relay:Vector3,cubes:ReturnType<typeof targets>){
    const options:[Vector3,string][]=[]
    if(!this.fast)options.push([sprint,'Sprint through market • Shift'])
    if(!this.air)options.push([jump,'Jump on south pad • Space'])
    if(!this.online)options.push([relay,'Power relay • east stairs → E'])
    if(!options.length&&this.count<quota)for(const c of cubes)if(!this.collected.has(c.id))options.push([c.pos,'Collect cubes'])
    if(!options.length)return p.y>40?[roof,'Finish on roof'] as const:[lift,'Ride sky lift • E'] as const
    return options.sort(([a],[b])=>p.distanceToSquared(a)-p.distanceToSquared(b))[0]
  }
}
