import * as T from 'three'
import type {District} from '../content/district'
import {summit} from '../content/routes'

// A scored metal flight deck caps the two drums. Keep the landing pattern
// on the deck rather than projecting it through bodies or lift passengers.
export function flightDeck(scene:T.Scene,data:District){
  for(const x of [0,39.5]){
    const w=x?15:20,c=document.createElement('canvas');c.width=w*64;c.height=512
    const g=c.getContext('2d')!
    for(let i=0;i<w;i++)for(let j=0;j<8;j++){
      g.fillStyle=['#414761','#40455a','#444963'][(i*13+j*j)%3];g.fillRect(i*64,j*64,64,64)
    }
    g.strokeStyle='#50faff';g.lineWidth=4;g.strokeRect(21,21,c.width-42,470)
    if(!x){
      g.translate(640,512);g.fillStyle='#111933';g.fillRect(-132,-212,264,212)
      for(const s of [-1,1]){
        g.fillStyle='#42fffc';g.fillRect(s*125-3,-212,6,210)
        for(let i=0;i<8;i++){g.fillStyle='#ffd45a';g.fillRect(143*s-6,-208+i*27,12,12)}
      }
      g.lineWidth=13;g.strokeStyle='#acff35';for(const y of [-170,-104]){
        g.beginPath();g.moveTo(-72,y+36);g.lineTo(0,y);g.lineTo(72,y+36);g.stroke()
      }
    }
    const map=new T.CanvasTexture(c);map.anisotropy=4;map.colorSpace=T.SRGBColorSpace
    const deck=new T.Mesh(new T.PlaneGeometry(w-.16,7.86),new T.MeshStandardMaterial({map,roughness:.54,metalness:.24,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.41}))
    deck.material.polygonOffset=true;deck.material.polygonOffsetFactor=-1;deck.material.polygonOffsetUnits=-2
    deck.rotation.x=-Math.PI/2;deck.position.set(x,summit+.003,-48);deck.receiveShadow=true;scene.add(deck)
  }
  const air=data.cubes.filter(c=>c.id.startsWith('nc.air.'))
  const gates=new T.InstancedMesh(new T.TorusGeometry(2.3,.048,6,64),new T.MeshBasicMaterial({color:new T.Color(.12,2.1,1.8)}),air.length)
  const ring=new T.Object3D();gates.frustumCulled=false;scene.add(gates)
  return (found:(id:string)=>boolean)=>{
    gates.count=0
    for(const {p,id} of air)if(!found(id)){
      ring.position.set(...p);ring.position.y+=.63;ring.rotation.y=Math.sign(p[0])*.92
      ring.rotation.x=.4;ring.updateMatrix();gates.setMatrixAt(gates.count++,ring.matrix)
    }
    gates.instanceMatrix.needsUpdate=true
  }
}
