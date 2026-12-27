import type {Vector3} from 'three'
import type {Motor} from '../player/Motor'
import type {Orbit} from '../camera/Orbit'
import {grids,jump,lift,sprint,targets,vent,vents,type Run} from './run'

export function radar(hud:HTMLElement,cubes:ReturnType<typeof targets>,relay:Vector3){
  const panel=document.createElement('div');panel.id='map';hud.append(panel)
  panel.innerHTML='<canvas width="880" height="704"></canvas><div>M · Map</div><section>▲ You　 <b>◎ Goal</b>　 <strong>! Danger</strong>　 M Close</section>'
  const c=panel.querySelector('canvas')!.getContext('2d')!
  const gold='#ffda5c',red='#ff4866'
  function update(run:Run,m:Motor,orbit:Orbit,target:Vector3){
    if(run.ticks%4&&!run.over&&run.ticks>1)return
    c.setTransform(5,0,0,5,440,352);c.clearRect(-88,-71,176,142)
    function rect(x:number,z:number,w:number,h:number,color:string){c.fillStyle=color;c.fillRect(x-w/2,z-h/2,w,h)}
    for(const x of [-72,-50,-28,0,28,50,72])rect(x,0,4,116,'#3d517b')
    for(const z of [-57,-39,-21,0,21,39,57])rect(0,z,148,4,'#3d517b')
    rect(0,39,90,5,'#187680');for(const x of [-28,0,28])rect(x,39,4,10,'#6478ac')
    for(const [x,z,w,h] of [[17,-10,5,52],[39,-21,5,28],[13,-37,14,3],[13,-5,14,3],[13,5,14,3],[29,-12,24,3],[29,-30,24,3],[-60,-21,12,3],[59,21,12,3]])rect(x,z,w,h,'#945bce')
    rect(19,-48,54,3,'#cf66bd');for(const x of [0,39])rect(x,-48,16,7,'#cf66bd')
    if(run.air&&run.fast&&run.online&&!run.ready)for(const {pos:p,id} of cubes)if(!run.collected.has(id)&&Math.abs(p.y-m.pos.y)<5)rect(p.x,p.z,2,2,'#5effff')
    function badge(p:Vector3,s:string,color:string,r=5){
      c.fillStyle=color;c.beginPath();c.arc(p.x,p.z,r,0,7);c.fill();c.fillStyle='#0e0c26';c.font=`900 ${1.7*r}px system-ui`;c.textAlign='center';c.textBaseline='middle';c.fillText(s,p.x,p.z)
    }
    for(const g of grids)badge(g.p,'!',red,3.2)
    for(const v of vents)badge(v.p,'!',vent(run.ticks)==='hot'?red:'#ff8651',3.2)
    badge(target,'',gold,3.6)
    c.beginPath();c.arc(target.x,target.z,6.1,0,7);c.strokeStyle=gold;c.lineWidth=1.1;c.stroke()
    c.save();c.translate(m.pos.x,m.pos.z);c.rotate(-orbit.yaw);c.fillStyle='#ffffff4a';c.beginPath();c.moveTo(0,0);c.lineTo(-7,-13);c.lineTo(7,-13);c.fill()
    c.rotate(orbit.yaw-m.yaw);c.beginPath();c.moveTo(0,-6);c.lineTo(4,4);c.lineTo(0,2.5);c.lineTo(-4,4);c.closePath();c.strokeStyle='#080725';c.stroke();c.fillStyle='white';c.fill();c.restore()
  }
  return {update,toggle:()=>panel.classList.toggle('big'),close:()=>panel.classList.remove('big')}
}
