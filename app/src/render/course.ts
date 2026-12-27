import * as T from 'three'
import {grids,jump,roof,sprint,vent,vents,type Run} from '../city/run'

export function course(scene:T.Scene){
  const plane=new T.PlaneGeometry(1,1)
  function ink(label:string,color:string,strip=false){
    const c=document.createElement('canvas');c.width=512;c.height=strip?164:512
    const g=c.getContext('2d')!
    g.fillStyle='#0a0926dd';g.strokeStyle=color;g.lineWidth=10
    if(strip){
      g.fillRect(0,0,512,164);g.strokeRect(5,5,502,154)
      for(let x=25;x<490;x+=40){g.beginPath();g.moveTo(x,24);g.lineTo(x+18,51);g.moveTo(x,113);g.lineTo(x+18,140);g.stroke()}
    }else{g.beginPath();g.arc(256,256,246,0,Math.PI*2);g.fill();g.stroke();g.beginPath();g.arc(256,256,222,0,Math.PI*2);g.stroke()}
    g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.font='900 62px system-ui';g.fillText(label,256,c.height/2)
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
    return new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,color:new T.Color(1.9,1.9,1.9)})
  }
  const live=new T.InstancedMesh(plane,ink('⚡ LIVE ⚡','#ff3653',true),grids.length),dummy=new T.Object3D()
  grids.forEach(({p,w,d},i)=>{
    dummy.position.copy(p);dummy.position.y+=.047;dummy.rotation.set(-Math.PI/2,0,w<d?Math.PI/2:0);dummy.scale.set(5,1.6,1);dummy.updateMatrix();live.setMatrixAt(i,dummy.matrix)
  });scene.add(live)
  function disc(pos:T.Vector3,label:string){
    const mesh=new T.Mesh(plane,ink(label,'#ffcb44'));mesh.rotation.x=-Math.PI/2;mesh.position.copy(pos);mesh.position.y+=.055;mesh.scale.setScalar(3.8);scene.add(mesh);return mesh
  }
  const west=disc(sprint,'SHIFT'),south=disc(jump,'SPACE'),finish=disc(roof,'FINISH')
  const signals={safe:ink('CLEAR','#42ff99',true),warning:ink('!! VENT !!','#ffac33',true),hot:ink('HOT','#ff384f',true)}
  const drains=new T.InstancedMesh(plane,signals.safe,vents.length)
  const mist=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({color:0xffae84,transparent:true,opacity:.29,depthWrite:false}),vents.length*42)
  vents.forEach(({p},i)=>{dummy.position.copy(p);dummy.position.y=.05;dummy.rotation.z=0;drains.setMatrixAt(i,dummy.matrix)})
  mist.frustumCulled=false;scene.add(drains,mist)
  return (run:Run)=>{
    west.visible=!run.fast;south.visible=!run.air;finish.visible=run.ready;live.material.opacity=.88+.12*Math.sin(run.ticks*.14)
    const phase=vent(run.ticks);drains.material=signals[phase];mist.visible=phase!=='safe'
    if(!mist.visible)return
    const h=phase==='hot'?2.35:.42
    vents.forEach(({p},i)=>{
      for(let j=0;j<42;j++){
        const t=(run.ticks/42+j*.618)%1,s=Math.sin(t*Math.PI)
        dummy.position.set(p.x+(j%7-3)*.68+.12*Math.sin(t*11+j),.06+t*h,p.z+.36*Math.cos(j*3))
        dummy.scale.set(.44*s,.2*h*s,.38*s);dummy.updateMatrix();mist.setMatrixAt(i*42+j,dummy.matrix)
      }
    });mist.instanceMatrix.needsUpdate=true
  }
}
