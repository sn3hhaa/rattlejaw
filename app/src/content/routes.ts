import {E,S,W,ice,lime,mint,fire,rose,amber,type Quarter} from './kit'
export const liftZ=-41.94, summit=44
export function routes(q:Quarter){
  const {put,box,solid,pool,board,prop,reserve}=q
  // Four contiguous ground slabs leave a service cut in the south.
  function slab(x:number,z:number,w:number,d:number,y=0){box(x,y-4.5,z,w,4.5,d)}
  slab(0,-14,152,96);slab(0,53,152,18);slab(0,39,90,10,-4)
  for(const s of [-1,1])slab(s*60.5,39,31,10)
  function pave(a:number,b:number,c:number,d:number,mode=0,y=0){
    const side=mode===1,m=Math.ceil((b-a)/(side?7:mode?5:2.5)),n=Math.ceil((d-c)/(side?5:mode?7:5))
    const w=(b-a)/m,h=(d-c)/n
    for(let i=0;i<m;i++)for(let j=0;j<n;j++)put(mode?'lane_road':'sidewalk',a+(i+.5)*w,y-(mode?.16:.175),c+(j+.5)*h,side?W:0,(side?h:w)/(mode?5:1.5),1,(side?w:h)/(mode?6:4))
  }
  const xs=[-72,-50,-28,0,28,50,72],zs=[-57,-39,-21,0,21,39,57]
  for(const z of zs){
    if(z===39){pave(-76,-45,34,44,1);pave(45,76,34,44,1);pave(-45,45,34,44,1,-4);continue}
    pave(-76,76,z-2.6,z+2.6,1)
    for(const x of xs){
      const stripe=x+(x>0?-3.8:3.8)
      put('crossing',stripe,.002,z,W);reserve(stripe,0,z,1.8,.009,4.68,true)
      if(z!==0||x!==-28&&x!==-50)put('drain',x,0,z+1.87,0,1,.09,1)
    }
  }
  for(const [i,[a,b]] of [[-52,-42.5],[-35.5,-25],[-17,-7.5],[7.5,17],[25,34],[44,52]].entries()){
    const c=i===5?44:zs[i]+2.6,d=i===4?34:zs[i+1]-2.6
    if(a>c)pave(-76,76,c,a)
    if(b<d)pave(-76,76,b,d)
    for(const x of xs){if(!i&&x===0)continue
      const w=x===0?5.5:Math.abs(x)===50?3:4
      pave(x-w,x-2.25,a,b);pave(x-2.25,x+2.25,a,b,2);pave(x+2.25,x+w,a,b)
    }
  }
  pave(-76,76,-62,-59.6);pave(-76,76,59.6,62)
  pave(-10,10,-44,-42.5)
  pave(32,47,-44,-42.5)
  // Through decks have a separate rail pair, not a single invisible wall.
  function bridge(x:number,y:number,z:number,length:number,width=4,alongZ=true){
    const n=Math.ceil(length/7)
    for(let i=0;i<n;i++){
      const t=length*((i+.5)/n-.5)
      put('walkway',x+(alongZ?0:t),y-.279,z+(alongZ?t:0),alongZ?W:0,length/n/6,1,width/2.76)
    }
    solid(x,y-.28,z,alongZ?width:length,.28,alongZ?length:width)
    for(const s of [-1,1]){const t=s*width*.472;solid(x+(alongZ?t:0),y,z+(alongZ?0:t),alongZ?.18:length,.95,alongZ?length:.18)}
    reserve(x,y,z,alongZ?width:length,2.7,alongZ?length:width,true)
  }
  function deck(x:number,y:number,z:number,w:number,d:number){
    put('tram_deck',x,y-.68,z,0,w/8,1,d/3.4);solid(x,y-.68,z,w,.68,d)
  }
  // Continuous virtual incline over the two ten-tread flights.
  function stair(x:number,y:number,z:number,length=8,dir=1,width=3.7){
    for(let j=0;j<2;j++)put('stair',x+dir*length*(j-.5)/2,y+2*j,z,dir>0?W:E,width/2.4,1,length/6.406)
    solid(x,y,z,length,4,width,dir*4);reserve(x,y,z,length+.3,6.4,width,true)
    put('arrows',x-dir*(length/2+.8),y+.023,z,dir>0?W:E)
    pool(x,y+3,z,lime,3.5)
  }
  for(const s of [-1,1]){
    stair(41*s,-4,39,8,s,4)
    for(let i=0;i<15;i++){
      const x=i*6-42,z=39+s*5
      // Retaining wall is a strip of service shops facing the lower route.
      put(i%4?'volt':'gallery',x,-4,z+s*.58,s>0?0:S,i%4?1.5:1,1,.19,{wall:0x214469,light:s>0?ice:mint})
      if(i%3===1)prop('riser',x,-4,z-s*.38,s>0?0:S)
      if(i%2)pool(x,-2,z-s*1.4,mint,5,.54)
    }
    for(const z of [35.5,42.5])put('volt',s*45.56,-4,z,s>0?W:E,.75,1,.18)
  }
  for(const x of [-28,0,28])bridge(x,0,39,10,5)
  for(const s of [-1,1]){
    const z=s*5.4
    stair(10,0,z);deck(17,4,z,6,4.2)
    put('tram_pier',17,0,z,0,1,3.32/9.935,1);solid(17,0,z,2.8,3.32,2.9)
    pool(17,2,z,lime,5,.65)
  }
  bridge(17,4,0,6.6)
  for(const z of [-12,-30])stair(28,4,z)
  bridge(39.5,8,-21,8)
  stair(10,0,-37.5,8,1,3.5);deck(17,4,-37.5,6,4)
  bridge(17,4,-21,8)
  // A shortcut in the alley and an industrial loading gantry.
  for(const [x,z] of [[-62,-21],[57,21]]){
    stair(x,0,z,8,1,3);deck(x+6,4,z,4,3)
    bridge(x+6,4,z+2.75,2.5,3);bridge(x+6,4,z-2.75,2.5,3)
    prop('lamp',x+8.9,0,z,W)
  }
  // Skyline express: clear vertical shaft, upper ledge and two linked towers.
  for(const x of [0,39.5]){
    const w=x?15:20
    for(let i=0;i<11;i++)put('crown',x,i*4,-48,0,w/20,1,.992,{standby:i%3?.39:.84})
    solid(x,0,-48,w,44,8)
    for(const s of [-1,1]){
      prop('aerial',x+s*(w/2-1.65),44,-50.7,0,.94)
      prop('heat_pump',x+s*(w/2-1.65),44,-45.6)
      prop('sky_lift',x+s*4.35,0,-42.92,S)
    }
    // Guard all edges except the bridge mouths and the marked launch lane.
    function rail(a:number,b:number,length:number,r=0){
      if(!r)length-=.12
      put('roof_rail',a,summit,b,r,length/4)
      box(a,summit,b,r?.16:length,1.08,r?length:.16)
      reserve(a,summit,b,r?.16:length,1.08,r?length:.16,true)
    }
    rail(x,-51.86,w-.32)
    if(x)rail(x,-44.14,w-.32)
    else for(const s of [-1,1])rail(s*6,-44.14,7.6)
    const outer=x?1:-1
    rail(x+outer*(w/2-.12),-48,7.6,W)
    for(const s of [-1,1])rail(x-outer*(w/2-.12),-48+s*2.96,1.8,W)
    board(x?'電気街':'ネオン街',x,33,-43.81,S,w*.95,4.1,x?ice:rose,0)
  }
  bridge(21,44,-48,22,4,false)
  // A second tier of hazard lights and roof gardens frames the playable terraces.
  for(const [x,z,y] of [[8,-15,4],[21,14,4],[21,-27,4],[34,-33,8],[44,-15,8],[-65,-15,4],[55,28,4],[6,-50,44],[35,-50,44]]){
    prop('planter',x,y,z);prop('lamp',x+1.6,y,z);pool(x,y+1.3,z,lime,4,.55)
  }
  for(const [x,z,y] of [[12,-16.85,4],[12,-25.15,4],[12,16.85,4],[21,16.85,4],[34.4,-16.85,8],[44.5,-25.15,8],[35,-35.35,8],[44,-35.35,8]]){
    if(reserve(x,y,z,4,1.08,.16)){put('roof_rail',x,y,z);box(x,y,z,4,1.08,.16)}
  }
  put('lift_pad',0,-.28,liftZ);solid(0,-.304,liftZ,4,.304,4)
  pool(0,2,liftZ,lime,6,.88)
  reserve(0,0,liftZ,4,44,4,true)
  for(const s of [-1,1])board('ホテル',s*2.55,15,-43.8,S,.94,8,amber,1)
  // Beacon gate; arch legs and lintel get separate collision volumes.
  for(const [x,z,r] of [[-28,0,W],[-28,39,0],[-50,0,W]]){
    if(z)continue
    put('torii',x,0,z,r);for(const s of [-1,1])solid(x,0,z+s*4.3,.76,4.38,.76)
    solid(x,4.38,z,.92,2.22,11);board('ラーメン',x+.51,5.2,z,E,5,1.24,fire,0)
  }
}
