import {crossroads} from '../content/crossroads'
import {loadKit} from '../render/relay'
import {Box3, Object3D, Vector3} from 'three'
export async function audit(){
  const data=crossroads(),kit=await loadKit(),dummy=new Object3D(),rows:string[]=[]
  const boxes=[...data.items,...data.signs.map(s=>({asset:s.text,size:[s.w,s.h,.2] as [number,number,number],yaw:s.yaw,p:s.p}))].map((i,k)=>{
    dummy.position.set(...i.p);dummy.rotation.y=i.yaw;dummy.scale.set(...i.size);dummy.updateMatrix()
    const g=kit.get(i.asset)?.geometry;g?.computeBoundingBox()
    const b=(g?.boundingBox?.clone()??new Box3().setFromCenterAndSize(new Vector3(),new Vector3(1,1,1))).applyMatrix4(dummy.matrix)
    return {b,k,name:`${i.asset}(${i.p.map(n=>+n.toFixed(1))})`}
  })
  boxes.sort((a,b)=>a.b.min.x-b.b.min.x)
  for(const [i,a] of boxes.entries())for(let j=i+1;j<boxes.length;j++){
    const b=boxes[j];if(b.b.min.x>a.b.max.x)break
    if(!b.b.intersectsBox(a.b))continue
    const dim=b.b.clone().intersect(a.b).getSize(new Vector3())
    if(dim.x>.01&&dim.y>.01&&dim.z>.01)rows.push(b.name+' '+a.name+' '+dim.toArray().map(v=>v.toFixed(2)))
  }
  Object.assign(window,{overlaps:rows});return rows.length
}
