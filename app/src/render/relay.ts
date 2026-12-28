import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import type {District,Item} from '../content/district'
import {signage} from './signs'
import {flightDeck} from './flight'
import {pools} from './pools'

// Atlas indices from relay r1, prior to the glTF V flip. Recolour paint and
// windows independently while keeping baked grain, blind patterns and normals.
function paint(material:T.MeshStandardMaterial){
  material.onBeforeCompile=shader=>{
    const vary='varying vec4 wall;varying vec3 lamp;flat varying float tile;varying float level;\n'
    shader.vertexShader=vary+'attribute vec4 finish;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      wall=finish;lamp=instanceColor;tile=floor(uv.x*8.)+8.*floor((1.-uv.y)*8.);level=position.y;`)
    shader.vertexShader=shader.vertexShader.replace('#include <color_vertex>','vColor=vec4(1.);')
    shader.fragmentShader=vary+shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      vec3 albedo=diffuseColor.rgb;float lum=max(max(albedo.r,albedo.g),albedo.b);
      if(wall.r>=0. && (tile==9.||tile==10.||tile==12.||tile==17.)){
        diffuseColor.rgb=wall.rgb*(.18+lum*2.25);totalEmissiveRadiance+=wall.rgb*(.06+lum*.17);
      }
      if(lamp.r>=0. && (tile==58.||tile==59.||tile==49.||tile==50.||tile==7.)){
        float f=tile==7.?lum*1.85:pow(max(.0,lum),.68)*4.6;
        totalEmissiveRadiance=lamp*f;diffuseColor.rgb*=.23;
      }
      if(tile==56.)totalEmissiveRadiance*=2.4;
      totalEmissiveRadiance*=wall.a;`)
  }
}
export async function loadKit(){
  const gltf=await new GLTFLoader().loadAsync('/assets/city/relay.glb')
  const kit=new Map<string,T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>>()
  gltf.scene.traverse(m=>{if(m instanceof T.Mesh)kit.set(m.name.replace(/_lod[01]$/,''),m)})
  return kit
}
const proxy:Record<string,string>={halo:'halo_far',loft:'loft_far',gallery:'gallery_far',flute:'flute_far',orbit:'orbit_far',nova:'gallery_far',volt:'flute_far'}
export type Circuit=(p:T.Vector3,standby:number)=>number
export function districtView(scene:T.Scene,data:District,kit:Awaited<ReturnType<typeof loadKit>>){
  const material=kit.get('halo')!.material.clone();paint(material)
  const gates=flightDeck(scene,data)
  const signs=signage(scene,data.signs),lighting=pools(scene,data,material)
  const root=new T.Group();scene.add(root)
  const extras:Item[]=data.cubes.map(c=>({asset:'energy_cube',p:c.p,size:[1,1,1],yaw:0,standby:1}))
  extras.push({asset:'relay_core',p:data.relay.p,size:[1.25,1.25,1.25],yaw:0,standby:1})
  const all=[...data.items,...extras],names=new Map<string,number>()
  for(const i of all)for(const key of [i.asset,proxy[i.asset]])if(key)names.set(key,(names.get(key)||0)+1)
  // Lay down depth first, a hair further back, so walls hidden behind other walls are never shaded.
  const depth=new T.MeshBasicMaterial({colorWrite:false,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1})
  const batches=new Map<string,{mesh:T.InstancedMesh,ahead:T.InstancedMesh,finish:T.InstancedBufferAttribute,casts:boolean}>()
  for(const [key,n] of names){
    const base=kit.get(key);if(!base)throw Error('Missing kit piece: '+key)
    const finish=new T.InstancedBufferAttribute(new Float32Array(4*n),4)
    const geo=base.geometry.clone();geo.setAttribute('finish',finish)
    const mesh=new T.InstancedMesh(geo,material,n);mesh.setColorAt(0,new T.Color());mesh.frustumCulled=false
    mesh.receiveShadow=true;mesh.castShadow=['broth_cart','battery_crate','relay_tree','sky_lift','parasol','vending','planter','bin','cargo_crate'].includes(key)
    mesh.name=key;root.add(mesh)

    const ahead=new T.InstancedMesh(geo,depth,0);ahead.instanceMatrix=mesh.instanceMatrix;ahead.frustumCulled=false;ahead.renderOrder=-1;root.add(ahead)
    batches.set(key,{mesh,ahead,finish,casts:mesh.castShadow})
  }
  const dummy=new T.Object3D(),empty=new T.Color(-1,-1,-1)
  const entries=all.map((i,index)=>{
    dummy.position.set(...i.p);dummy.rotation.y=i.yaw;dummy.scale.set(...i.size);dummy.updateMatrix()
    const asset=kit.get(i.asset)!;if(!asset.geometry.boundingSphere)asset.geometry.computeBoundingSphere()
    const sphere=asset.geometry.boundingSphere!.clone().applyMatrix4(dummy.matrix)
    const extra=index-data.items.length
    if(extra>=0||i.shutter)sphere.radius+=3
    const lod=proxy[i.asset]
    return {i,extra,matrix:dummy.matrix.clone(),origin:dummy.position.clone(),sphere,batch:batches.get(i.asset)!,far:batches.get(lod),
      light:i.light?new T.Color(i.light):empty,wall:i.wall?new T.Color(i.wall):empty}
  })
  const frustum=new T.Frustum(),pv=new T.Matrix4()
  return (camera:T.Camera,p:T.Vector3,time:number,power:Circuit,found:(id:string)=>boolean)=>{
    camera.updateMatrixWorld();frustum.setFromProjectionMatrix(pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    lighting(p,power);gates(found)
    signs(camera,power,frustum)
    for(const {mesh} of batches.values()){mesh.count=0;mesh.castShadow=false}
    for(const e of entries){
      const {i,extra,sphere,origin,wall,light}=e
      if(i.asset==='lift_pad'){origin.y=i.p[1];sphere.center.y=i.p[1]+.15}
      if(!frustum.intersectsSphere(sphere))continue
      const distance=camera.position.distanceTo(sphere.center)
      const high=camera.position.y>12
      if(high&&distance>42&&['ac_twin','riser','lantern','tea_blade','bowl_sign','lamp','heat_pump','pennants','planter','roof_rail'].includes(i.asset))continue
      if(e.far){if(distance>(high?169:90))continue}
      else if(extra<0&&i.asset!=='spire'&&distance>(high?155:65))continue
      if(!e.far&&sphere.radius<2.1&&distance>(high?89:35)&&extra<0&&i.asset!=='sidewalk')continue
      if(high&&distance>48&&origin.y<3&&sphere.radius<3&&extra<0&&!['lane_road','sidewalk','crossing'].includes(i.asset))continue
      const useProxy=e.far&&distance>26
      const {mesh,finish,casts}=useProxy?e.far!:e.batch
      // The shadow map only covers the few metres around the dinosaur.
      if(casts&&!mesh.castShadow&&p.distanceTo(sphere.center)<20+sphere.radius)mesh.castShadow=true
      const core=extra===data.cubes.length
      if(core?p.distanceToSquared(origin)<2.1:extra>=0&&found(data.cubes[extra].id))continue
      const k=mesh.count++,v=power(origin,i.standby??.43)
      if(extra>=0){
        dummy.position.copy(origin);dummy.position.y+=(core?.62:.52)+.12*Math.sin(time*3+extra)
        dummy.rotation.y=time*(core?1.6:2.2);dummy.scale.set(...i.size);dummy.updateMatrix();mesh.setMatrixAt(k,dummy.matrix)
      }else{
        e.matrix.elements[13]=origin.y+(i.shutter||0)*Math.max(0,Math.min(1,(v-.43)*1.76))
        mesh.setMatrixAt(k,e.matrix)
      }
      finish.setXYZW(k,wall.r,wall.g,wall.b,v);mesh.setColorAt(k,light)
    }
    for(const {mesh,ahead,finish} of batches.values()){
      ahead.count=mesh.count;mesh.visible=mesh.count>0;ahead.visible=mesh.visible
      if(mesh.visible){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor!.needsUpdate=true;finish.needsUpdate=true}
    }
  }
}
