import * as T from 'three'
import type {District} from '../content/district'
import type {Circuit} from './relay'

// Project a broken specular lobe towards the viewer from each light's foot.
// Sample the kit's wet aggregate instead of using a second scene render.
export function pools(scene:T.Scene,data:District,mat:T.MeshStandardMaterial){
  const list=data.pools.map((s,i)=>({s,i,p:new T.Vector3(...s.p),c:new T.Color(s.color),weight:0,power:0}))
  const lights=Array.from({length:4},()=>new T.PointLight(0xffffff,1,7,1.7));scene.add(...lights)
  const floor=new T.InstancedMesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,uniforms:{wet:{value:mat.roughnessMap}},
    vertexShader:`varying vec3 tint;varying vec2 off;varying vec2 pos;varying vec2 dir;
    void main(){tint=instanceColor;off=position.xy;vec4 p=instanceMatrix*vec4(position,1.);pos=p.xz;
      dir=normalize(cameraPosition.xz-instanceMatrix[3].xz);gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader:`varying vec3 tint;varying vec2 off;varying vec2 pos;varying vec2 dir;uniform sampler2D wet;
    void main(){float r=dot(off,off);if(r>1.)discard;
      float f=texture2D(wet,vec2(.53,.015)+fract(pos*.18)*vec2(.44,.219)).g;
      float u=dot(off,dir),v=dot(off,vec2(-dir.y,dir.x))+(f-.3)*.23;
      float spark=exp(-160.*v*v-5.*(u-.29)*(u-.29))*pow(max(0.,1.-f*1.65),3.);
      gl_FragColor=vec4(tint*(.126*exp(-5.*r)+spark*.85)*(1.-r),1.);}`
  }),list.length)
  const tmp=new T.Object3D(),tint=new T.Color();tmp.rotation.x=-Math.PI/2
  for(const {s,p,i} of list){tmp.position.set(p.x,p.y<0?-3.962:p.y>40?44.038:p.y>8?8.038:p.y>5?4.038:.038,p.z);tmp.scale.setScalar(s.radius*1.42);tmp.updateMatrix();floor.setMatrixAt(i,tmp.matrix)}
  scene.add(floor)
  return (pos:T.Vector3,power:Circuit)=>{
    for(const v of list){
      v.power=power(v.p,v.s.standby);v.weight=v.power*v.s.radius/(5+pos.distanceToSquared(v.p))
      floor.setColorAt(v.i,tint.copy(v.c).multiplyScalar(v.power))
    }
    floor.instanceColor!.needsUpdate=true;list.sort((a,b)=>b.weight-a.weight)
    lights.forEach((l,i)=>{const v=list[i];l.position.copy(v.p);l.color.copy(v.c);l.intensity=36*v.power*(1-list[4].weight/v.weight)})
  }
}
