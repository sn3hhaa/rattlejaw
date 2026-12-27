import {area,dims,S,W,E,lime,blue,mint,rose,amber,fire,ice,type Quarter} from './kit'
const colors=[0x306edf,0xea602a,0x853ba9,0x099e85,0xad324c,0xe8a12e,0x334090]
const words=['ラーメン','ネオン','茶屋','ホテル','カフェ','ゲーム','ソバ','スシ','電気','ウドン','ネオン街']
const widths:Record<string,number>={orbit:8,halo:8,loft:8,flute:4,gallery:6,nova:6,volt:4}
export function blocks(q:Quarter){
  const {put,solid,board,pool,prop,reserve}=q
  let seed=973
  const roll=(n:number)=>{seed=seed*16807%2147483647;return Math.floor(n*seed/2147483647)}
  const pick=<T>(a:T[])=>a[roll(a.length)]
  const fittings:(()=>void)[]=[],stacks:number[][]=[]
  function bay(x:number,z:number,r:number,w:number,d:number,roof=0,side=0){
    const zone=area(x,0,z),old=zone==='Old Town',market=zone==='Night Market',alleys=zone==='Back Alleys',mill=zone==='Industrial Zone',warm=old||market
    const lamps=warm?[amber,fire,0xffd677,rose]:alleys?[lime,mint,0x28ff68]:mill?[fire,amber,ice]:[ice,amber,rose,lime,blue,mint]
    const paint=old?[0x87353a,0xa25432,0x95502a]:alleys?[0x176758,0x384178,0x906332]:mill?[0x435372,0x665573,0x984630]:colors
    const wall=pick(paint),light=pick(lamps),neon=pick(lamps)
    const n=roof?roof/4:old?2+roll(2):market?3+roll(3):mill?2+roll(3):3+roll(5)
    const a=Math.round(-Math.sin(r)),b=Math.round(-Math.cos(r)),h=n*4
    const at=(u:number,v:number)=>[x+b*u+a*(v+d/2),z-a*u+b*(v+d/2)] as const
    const front=mill?['volt','flute','gallery']:warm?['nova','volt','orbit','loft']:alleys?['volt','nova','gallery']:['orbit','volt','nova','gallery','loft']
    const base=front[Math.abs(Math.round(x/6+z/5))%front.length]
    const upper=old?pick(['loft','gallery']):mill?pick(['flute','gallery']):pick(['halo','gallery','loft','flute'])
    // Keep full slab extents under the roof props and landing colliders.
    const variate=n>3&&roll(2),cut=0
    solid(x,0,z,b?w:d,h,b?d:w)
    for(let i=0;i<n;i++){
      const key=i===0?base:i===n-1&&!old?pick(['loft','halo','gallery']):upper,t=i>2?cut:0
      put(key,x-a*t/2,i*4,z-b*t/2,r,(w-t)/widths[key],1,(d-t)/(key==='orbit'?6.012:6.002),{wall:i>2&&variate?pick(paint):wall,light:i===n-1?pick(lamps):light,standby:roll(3)?.14:.72})
    }
    if(old&&!roof){
      put('eaves',x,h,z,r,w/8,1,d/6)
      solid(x,h,z,w,.41,d)
      for(let i=1;i<=8;i++)solid(x,h+.22+i*.19,z,w*(1-.054*i),.19,d*(1-.103*i))
      solid(x,h+1.93,z,w*.65,.25,d*.045)
    }
    if(!old&&(Math.abs(x)>76||Math.abs(z)>62)){
      const a=x+Math.sin(r)*2.85,b=z+Math.cos(r)*2.85
      put('roof_rail',a,h,b,r,w/4);solid(a,h,b,Math.abs(x)>76?.16:w,1.08,Math.abs(x)>76?w:.16)
    }
    fittings.push(()=>{
      const fit=(k:string,u:number,y:number,s=1,off=.025)=>{const [j,l]=at(u,off+dims[k][2]*s/2);return prop(k,j,y,l,r,s)}
      const plate=(text:string,u:number,y:number,ww:number,hh:number,c:number,style=0)=>{const [j,l]=at(u,.14);board(text,j,y,l,r,ww,hh,c,style)}
      if(roof){
        const [j,l]=at(.29*w,-1.25)
        prop(mill?'battery_crate':roll(2)?'planter':'heat_pump',j,h,l,r,.8)
      }
      if(!roof&&!old){
        const stack=mill&&!stacks.some(([a,b])=>Math.hypot(a-x,b-z)<20)
        const k=stack?'smelter':pick(['cistern','heat_pump','aerial','heat_pump'])
        if(prop(k,x,h,z,r,.94)&&stack)stacks.push([x,z])
        if(!roll(3)&&w>5.7){const [j,l]=at(0,-.54-cut);prop('shelter_board',j,h,l,r,.79)}
        else {const [j,l]=at(0,-.18-cut);if(reserve(j,h,l,b?w-.9:.16,1.08,b?.16:w-.9)){put('roof_rail',j,h,l,r,(w-.9)/4);q.box(j,h,l,b?w-.9:.16,1.08,b?.16:w-.9)}}
      }
      // Shop name over door, projecting blade, stacked apartments and utility racks.
      if(mill||alleys)fit('riser',w*.36,0)
      if(warm||!roll(3))fit('awning',0,2.94,Math.min(1.24,w/3.8))
      if(warm)for(let j=-2;j<=2;j++)fit('lantern',j*.68,2.31,.73,.46)
      if(!roll(4)&&!roof)fit('bowl_sign',0,3.71,1.26)
      else plate(old?pick(['茶屋','ソバ','スシ','ウドン']):pick(words),0,3.87,w*.78,.99,neon,roll(3))
      if(h>=8){
        const [j,l]=at(-w*.34,.76)
        board(pick(words),j,6.06,l,r===S?E:r+W,1.46,3.66,pick(lamps),roll(3))
        fit('ac_twin',w*.27,4.68,.93)
        if(h>11){
          if(!roll(2))plate(pick(words),0,9.5,w*.86,1.64,pick(lamps),roll(3))
          else fit('riser',w*.26,8)
        }
      }
      if(side){
        const yaw=side>0?E:W
        board(pick(words),x+side*(w/2+.14),3.1,z,yaw,d*.87,1.26,neon,roll(3))
        if(h>=8){
          prop('tea_blade',x+side*(w/2+.7),4.6,z,side>0?0:S)
          prop('ac_twin',x+side*(w/2+.4),5,z+1.12,yaw,.85)
          if(h>=12)board(pick(words),x+side*(w/2+.13),9,z,yaw,d*.91,2,light,1)
        }
        prop(pick(['vending','bin','riser','battery_crate']),x+side*(w/2+.6),0,z-1,yaw)
        pool(x+side*(w/2+1.6),2,z,neon,4)
      }
      const [j,l]=at(0,1.55);pool(j,2.28,l,mill?fire:neon,4.9,warm?.54:.29)
      fit(mill?pick(['cargo_crate','battery_crate']):pick(['vending','lamp','bin','planter']),-w*.31,0)
      if(roll(2))fit(mill?'riser':warm?'bistro':'vending',w*.22,0,.96)
    })
  }
  const rows=[[-52,-42.5],[-35.5,-25],[-17,-7.5],[7.5,17],[25,34],[44,52]]
  const lots=[[-68,-53],[-47,-32],[-24,-5.5],[5.5,24],[32,47],[53,68]]
  function parcel(a:number,b:number,c:number,d:number,roof:number){
    for(const r of [0,S]){
      const n=Math.round((b-a)/6.45),step=(b-a)/n
      let start=a
      for(let i=0;i<n;i++){
        const end=i===n-1?b:a+(i+1)*step+.46*(roll(3)-1)
        bay((start+end)/2,r?(3*d+c)/4:(3*c+d)/4,r,end-start,(d-c)/2,roof,!i?-1:i===n-1?1:0)
        start=end
      }
    }
  }
  for(const [i,[c,d]] of rows.entries())for(const [j,[a,b]] of lots.entries()){
    if(i===0){
      if(j===4)continue
      if(j===2||j===3){parcel(j===2?a:10,j===2?-10:b,c,d,0);continue}
    }
    // Split two blocks around pedestrian courts.
    if(i===4&&j===1||i===1&&j===1){
      parcel(a,a+5,c,d,0);parcel(b-5,b,c,d,0)
      for(let k=0;k<3;k++)put('sidewalk',a+5+(k+.5)*5/3,-.175,(c+d)/2,0,5/4.5,1,(d-c)/4)
      if(i===4)q.tree(-39.5,29.5,0,.66)
      continue
    }
    const roof=j===3&&i>=1&&i<=3?4:j===4&&(i===1||i===2)?8:j===0&&(i===1||i===2)||j===5&&(i===3||i===4)?4:0
    parcel(a,b,c,d,roof)
  }
  for(const s of [-1,1]){
    for(let i=0;i<20;i++)bay(-76+(i+.5)*7.6,s*65,s===1?0:S,7.6,6)
    for(let i=0;i<16;i++)bay(s*79,-62+(i+.5)*7.75,s===1?W:E,7.75,6)
    for(let i=-8;i<=8;i++){
      const t=i*12,h=1.28+roll(7)*.22
      if(i%3!==s)put('spire',t,0,(80+roll(14))*s,0,1.1+roll(3)*.32,h,1.34,{light:pick([blue,mint,rose]),standby:.75})
      if(Math.abs(i)<6&&i%4)put('spire',(92+roll(10))*s,0,t,0,1.55,h,1.57,{light:pick([ice,amber,rose])})
    }
  }
  fittings.forEach(f=>f())
}
