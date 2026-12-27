import * as T from 'three'
import type {Sign} from '../content/district'
// Hand-lettered 10x10 neon tubing; no dependence on OS CJK fonts.
const strokes:Record<string,string>={
 'ラ':'2171 1383756638','ー':'1484','メ':'71832618 23546687','ン':'1133 17567683','ネ':'4142 13834506 4549 557688','オ':'1383 616958 63452617',
 '茶':'0181 2022 6062 054285 1585 4449 2618 6688','屋':'0901812303 0585 352767 6776 4749 1787 0989',
 'ホ':'1383 414938 2517 6587','テ':'2171 1484 444628','ル':'222517 51588684','カ':'1383766757 413528','フ':'1181756638','ェ':'2363 4447 1787',
 'ゲ':'211304 1373 535527 6172 8192','ム':'41172887 6588','ソ':'1134 71754628','バ':'232617 5387 6172 8192','ス':'11715527 5588','シ':'1132 0324 178583',
 '電':'1171 4145 04038384 1424 6474 1585881815 1686 45498988','気':'2103 2181 2373 15858999 2769 5629','街':'2103 2406 1519 3242 4145 2555 2757 4649 6171 6383 737969',
 'ウ':'4142 141282756728','ド':'1118 1365 5162 7182','ネオン':''}
function board(s:Sign){
  const c=document.createElement('canvas'),vertical=s.h>s.w
  c.width=vertical?192:768;c.height=vertical?768:192
  const g=c.getContext('2d')!,w=c.width,h=c.height
  const hot='#'+s.color.toString(16).padStart(6,'0'),dark='#100d26'
  g.fillStyle=dark;g.fillRect(0,0,w,h);g.lineJoin=g.lineCap='round'
  g.fillStyle=s.style===1?hot:dark;g.strokeStyle=hot;g.lineWidth=5
  g.beginPath();g.roundRect(13,13,w-26,h-26,s.style===2?58:14);g.fill();g.stroke()
  if(!s.style){g.lineWidth=2;g.strokeRect(23,23,w-46,h-46)}
  g.strokeStyle=s.style===1?dark:hot;g.fillStyle=hot
  const n=s.text.length,advance=Math.min(203,672/n),side=Math.min(117,advance*.8)
  Array.from(s.text).forEach((letter,i)=>{
    const u=(i-(n-1)/2)*advance
    g.save();g.translate(w/2+(vertical?0:u)-side/2,h/2+(vertical?u:0)-side/2);g.scale(side/9,side/9)
    g.lineWidth=s.style===1?.91:.73
    for(const path of strokes[letter].split(' ')){
      g.beginPath();for(let j=0;j<path.length;j+=2)g.lineTo(+path[j],+path[j+1]);g.stroke()
    }
    g.restore()
  })
  return c
}
export function signage(scene:T.Scene,signs:Sign[]){
  const c=document.createElement('canvas');c.width=c.height=2048
  const ctx=c.getContext('2d')!,slots=new Map<string,number>()
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  const geo=new T.BoxGeometry(),mat=new T.MeshBasicMaterial({map:tex})
  const index=new T.InstancedBufferAttribute(new Float32Array(signs.length),1);geo.setAttribute('slot',index)
  mat.onBeforeCompile=s=>{s.vertexShader='attribute float slot;\n'+s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
    vMapUv=(vec2(mod(slot,8.),7.-floor(slot/8.))+(abs(normal.z)<.5?vec2(.01):uv*.99+.005))/8.;`)}
  const mesh=new T.InstancedMesh(geo,mat,signs.length);mesh.frustumCulled=false;scene.add(mesh)
  const tmp=new T.Object3D(),color=new T.Color()
  const list=signs.map(s=>{
    const key=s.text+Number(s.h>s.w)+s.style
    if(!slots.has(key)){
      const n=slots.size;slots.set(key,n);ctx.drawImage(board({...s,color:0xffffff}),n%8*256,Math.floor(n/8)*256,256,256)
    }
    tmp.position.set(...s.p);tmp.rotation.y=s.yaw+Math.PI;tmp.scale.set(s.w,s.h,.2);tmp.updateMatrix()
    return {p:tmp.position.clone(),m:tmp.matrix.clone(),color:new T.Color(s.color),slot:slots.get(key)!}
  })
  return (camera:T.Camera,power:(p:T.Vector3,v:number)=>number,frustum:T.Frustum)=>{
    mesh.count=0
    for(const v of list){if(v.p.distanceToSquared(camera.position)>6400||!frustum.containsPoint(v.p)&&v.p.distanceToSquared(camera.position)>324)continue
      const k=mesh.count++;mesh.setMatrixAt(k,v.m);mesh.setColorAt(k,color.copy(v.color).multiplyScalar(power(v.p,.42)*2.4));index.setX(k,v.slot)}
    mesh.instanceMatrix.needsUpdate=index.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
  }
}
