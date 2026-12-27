import type {District,XYZ} from './district'
import {quarter,S,W,E,ice,lime,fire,mint,amber,rose} from './kit'
import {routes} from './routes'
import {blocks} from './blocks'
export function crossroads():District{
  const q=quarter(),{put,box,pool,board,reserve,prop,tree}=q
  routes(q)
  const points:XYZ[]=[[0,0,10],[0,0,1],[7,0,-5.4],[17,4,-5.4],[17,4,2],[19,4,13],[17,4,-21],[25,4.5,-30],[39.5,8,-21],[45,8,-10],
    [0,0,-21],[0,0,-36],[0,44,-45.3],[20,44,-48],[38,44,-48],[-28,0,0],[-44,0,0],[-62,0,0],[-72,0,-21],[-56,4,-21],[-39.5,0,-30],[-50,0,-51],[-28,0,-57],
    [72,0,-39],[50,0,-21],[61,0,0],[63,4,21],[72,0,39],[50,0,57],[22,0,57],[26,-4,39],[0,-4,39],[-24,-4,39],[-50,0,39],[-72,0,57],[-28,0,21],[-28,0,39],[-3,0,57]]
  for(const [x,y,z] of points)reserve(x,y,z,2,2,2,true)
  for(const [x,y,z,w,d] of [[17,4,-12,12,4],[17,4,-30,12,4],[17,4,-12,4,10],[17,4,-30,4,11],[39.5,8,-12,4,10],[39.5,8,-30,4,11],[17,4,12,4,10],[0,44,-47,5,6]])reserve(x,y,z,w,2.6,d,true)
  tree(-5,-4,0,1.24);tree(22,-33,4,.66);tree(35,-9.5,8,.72)
  for(const x of [-65,-59,-43,-37,-21,-15,-9])for(const s of [-1,1]){
    const r=s===1?0:S,z=s*4.75
    prop((x+s)%4?'broth_cart':'bistro',x,0,z,r);pool(x,2,z-s,fire,4.8,.79)
    if((x+s)%4===0)prop('parasol',x+2.6,0,z,r)
    else prop('lamp',x+2.1,0,z,r)
  }
  for(const x of [-69,-54,-47,-32,-24,-12,2,23,31,54,65]){
    const market=x<0,h=market?4.6:7
    // Individual paper lights follow the lower of the two catenaries.
    put('cable_span',x,h,0,W,15/8)
    reserve(x,h,0,.36,1.67,15,true);box(x,h,0,.3,1.5,15)
    put('pennants',x+.26,h+.41,0,W,15/8)
    for(let i=-7;i<=7;i++){
      const y=h-.625+1.07*(i/7.5)**2
      if(reserve(x,y,i,.5,.625,.5)){put('lantern',x,y,i,0,.78,.78,.78,{standby:i%3?.21:.84});box(x,y,i,.5,.625,.5)}
    }
    pool(x,3,0,market?amber:ice,5)
  }
  // Raised green line across the central intersection, with hanging marquee.
  for(let j=0;j<3;j++)put('tram_deck',-3.66+j*3.66,8.52,9,0,3.66/8,1,.84)
  q.solid(0,8.52,9,11,.8,2.86);board('ネオン街',0,7.48,9.7,S,8.4,2.08,lime)
  for(const [z,h] of [[13,4.2],[6,4.2],[-13,6],[-26,5],[29,4.4]]){
    put('cable_span',0,h,z,0,11/8);q.solid(0,h,z,11,1.67,.36)
    for(let j=-6;j<=6;j++){
      const y=h-.67+1.07*(j/6.4)**2
      put('lantern',j*.85,y,z,0,.85,.85,.85);box(j*.85,y,z,.54,.67,.54)
    }
    pool(0,3,z,fire,5,.63)
  }
  for(const x of [-50,-28,50,72])for(const z of [-48,-30,-12,12,29,48]){
    if(z===-48&&x===50)continue
    const w=(Math.abs(x)===50?6:8)-.06
    put('cable_span',x,6,z,0,w/8);q.solid(x,6,z,w,1.67,.36)
    if(z<0&&x<0)board('電気街',x,5.1,z,S,w*.75,1.8,lime,0)
    else {put('pennants',x,4.55,z,0,w/8);q.solid(x,4.55,z,w,1.44,.05)}
  }
  for(const x of [37,41,45])prop('jump_barrier',x,-4,39,W)
  for(const x of [13,22,33,45,56,65]){
    prop('cargo_crate',x,0,55);prop('battery_crate',x+1,0,55);prop('cargo_crate',x,.71,55)
    prop('lamp',x+2,0,55,S)
  }
  // Old Town night stalls; the east freight road has a loading line instead.
  for(const x of [-64,-57,-44,-37,-21,-14]){
    prop('broth_cart',x,0,53.3,S);prop('bistro',x+2.7,0,60.4)
    pool(x,2,54,amber,5,.84)
    for(let j=-2;j<=2;j++)prop('lantern',x+j*.64,2.1,54.35,S,.76)
  }
  for(const x of [12,21,34,43,57,64]){
    prop('riser',x,0,52.6,S);prop('heat_pump',x+2,0,53,S)
    board('電気',x+2,2,53,S,2.6,.94,fire);pool(x,2,54,fire,4,.69)
  }
  // Reserve walking lanes before adding the last layer of street furniture.
  for(const z of [-57,-39,-21,0,21,57])reserve(0,0,z,152,2,3.4,true)
  for(const x of [-72,-50,-28,0,28,50,72])reserve(x,0,0,3.2,2,124,true)
  blocks(q)
  // Mesh bounds include lane paint and curb lips above the slab datum.
  for(const i of q.items){
    if(i.p[1]===-4&&(i.asset==='volt'||i.asset==='gallery'))i.size[1]=.951
    if(i.asset==='sidewalk')i.p[1]=-.192
    if(i.asset==='lane_road')i.p[1]-=.013
    if(i.asset==='cable_span'||i.asset==='pennants')i.size[0]*=.994
  }
  return {...q,id:'nc',name:'Neon Crossroads',spawn:[0,0,16],sky:0x090923,fog:0x272254,accent:mint,
    cubes:[...points.map((p,i)=>({id:`nc.quarter.${i}`,p})),
      ...([[0,39,-24],[0,33,-10],[0,26,6],[0,19,23],[0,12.3,39],[14,30,-6],[-14,30,-6],[32,22,3],[-32,22,3]] as XYZ[]).map((p,i)=>({id:`nc.air.${i}`,p}))],relay:{id:'nc.core',p:[17,4,-11],yaw:W,pitch:.14,speed:12,duration:10.6},hint:'East stairs • avenue'}

}
