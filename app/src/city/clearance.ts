import type {District,XYZ} from '../content/district'
import type {Vector3} from 'three'

// Reserve volumes in construction order. Fittings yield to circulation space,
// architecture and the larger props. Bottom centre coordinates, world axes.
export function reservations(){
  const cells=new Map<number,XYZPair[]>()
  type XYZPair=[XYZ,XYZ]
  return (x:number,y:number,z:number,w:number,h:number,d:number,force=false)=>{
    const lo:XYZ=[x-w/2,y,z-d/2],hi:XYZ=[x+w/2,y+h,z+d/2],keys:number[]=[]
    for(let i=Math.floor(lo[0]/8);i<=Math.floor(hi[0]/8);i++)for(let j=Math.floor(lo[2]/8);j<=Math.floor(hi[2]/8);j++){
      const key=i*1000+j;keys.push(key)
      if(!force)for(const [a,b] of cells.get(key)??[])if(lo[0]<b[0]-.002&&hi[0]>a[0]+.002&&lo[1]<b[1]-.002&&hi[1]>a[1]+.002&&lo[2]<b[2]-.002&&hi[2]>a[2]+.002)return false
    }
    for(const key of keys){if(!cells.has(key))cells.set(key,[]);cells.get(key)!.push([lo,hi])}
    return true
  }
}

// Rapier handles support and the camera. Expand nearby walls around the
// turning envelope too, except where a ramp meets its upper landing.
export function clearance(data:District){
  const ramps=data.solids.filter(b=>b.rise),cells=new Map<number,ReturnType<typeof wall>[]>()
  function wall({p:[x,y,z],size:[w,h,d]}:District['solids'][number]){
    const top=y+h/2
    return {x,z,y:y-h/2,top,w:w/2,d:d/2,joins:ramps.filter(r=>Math.abs(r.p[1]+r.size[1]/2-top)<.01&&Math.abs(r.p[0]+Math.sign(r.rise!)*(r.size[0]+w)/2-x)<.02&&Math.abs(r.p[2]-z)<(d+r.size[2])/2)}
  }
  for(const s of data.solids)if(!s.rise){
    const b=wall(s)
    for(let i=Math.floor((b.x-b.w-1.4)/6);i<=Math.floor((b.x+b.w+1.4)/6);i++)for(let j=Math.floor((b.z-b.d-1.4)/6);j<=Math.floor((b.z+b.d+1.4)/6);j++){
      const k=i*1000+j;if(!cells.has(k))cells.set(k,[]);cells.get(k)!.push(b)
    }
  }
  return (p:Vector3,m:{x:number,y:number,z:number},low:boolean)=>{
    // Outer parapets stop jumps too. Slide along the boundary instead of
    // teleporting or trapping the capsule behind the last row of shops.
    m.x=Math.min(80.84-p.x,Math.max(-80.84-p.x,m.x))
    m.z=Math.min(66.84-p.z,Math.max(-66.84-p.z,m.z))
    if(Math.abs(p.x+m.x)>75.4&&Math.abs(p.z+m.z)>61.4){
      if(Math.abs(p.x)>75.4)m.z=Math.sign(p.z)*61.4-p.z
      else m.x=Math.sign(p.x)*75.4-p.x
    }
    const r=low?.96:.86,y=p.y+m.y
    for(const b of cells.get(Math.floor(p.x/6)*1000+Math.floor(p.z/6))??[]){
      if(y+.22>=b.top||y+(low?.78:1.5)<=b.y)continue
      if(b.top-y<.83&&b.joins.some(s=>Math.abs(p.z-s.p[2])<s.size[2]/2+.15))continue
      const x=p.x+m.x-b.x,z=p.z+m.z-b.z
      if(Math.abs(x)>b.w+r||Math.abs(z)>b.d+r)continue
      const dx=x-Math.min(b.w,Math.max(-b.w,x)),dz=z-Math.min(b.d,Math.max(-b.d,z)),len=Math.hypot(dx,dz)
      if(len<r&&len>0){const push=Math.min(r-len,.16)/len;m.x+=dx*push;m.z+=dz*push}
    }
  }
}
