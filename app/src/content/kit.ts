import {layout,type XYZ} from './district'
import {reservations} from '../city/clearance'
export const S=Math.PI,W=S/2,E=-W,ice=0x20deff,lime=0x97ff29,amber=0xffac43,rose=0xff268c,fire=0xff451d,mint=0x14ffa4,blue=0x3282ff
export const dims:Record<string,XYZ>={
  vending:[1.05,2.08,.75],bin:[.75,1.12,.71],battery_crate:[1,.95,.92],cargo_crate:[.94,.71,.92],lamp:[.7,3.85,1.62],planter:[2.1,1,2.1],
  awning:[3.6,.54,1.62],lantern:[.63,.8,.63],bistro:[2.68,1.1,1.22],broth_cart:[2.94,2.92,1.42],parasol:[3.75,3.82,3.75],
  smelter:[2.9,11.01,2.9],ac_twin:[1.3,1.23,.79],riser:[.91,3.49,.74],cistern:[3.06,4.22,3.09],heat_pump:[2.54,.87,1.43],aerial:[2.33,6.38,1.47],
  shelter_board:[6,3.78,.72],bowl_sign:[1.78,1.78,.26],tea_blade:[1.38,2.62,.42],sky_lift:[2.82,3.11,2.02],jump_barrier:[1.89,.83,.62]
}
export function quarter(){
  const l=layout(),{put,box,sign,pool}=l,reserve=reservations()
  function solid(x:number,y:number,z:number,w:number,h:number,d:number,rise?:number){reserve(x,y,z,w,h,d,true);box(x,y,z,w,h,d,rise)}
  function prop(key:string,x:number,y:number,z:number,r=0,s=1){
    const [w,h,d]=dims[key].map(v=>v*s),side=Math.abs(r)===W,a=side?d:w,b=side?w:d
    if(!reserve(x,y,z,a,h,b))return false
    put(key,x,y,z,r,s,s,s)
    if(key==='lamp'){
      box(x+.53*Math.sin(r)*s,y,z+.53*Math.cos(r)*s,.48*s,3.48*s,.48*s);box(x,y+3.48*s,z,a,.37*s,b);pool(x,3+y,z,ice,3.8,.68)
    }else if(key==='parasol'){
      box(x,y,z,.56,2.9,.56);box(x,y+2.9,z,a,.92,b)
    }else box(x,y,z,a,h,b)
    return true
  }
  function board(text:string,x:number,y:number,z:number,r:number,w:number,h:number,color:number,style=0){
    const side=Math.abs(r)===W,a=side?.21:w,b=side?w:.21
    if(!reserve(x,y-h/2,z,a,h,b))return
    box(x,y-h/2,z,a,h,b);sign(text,x,y,z,r,w,h,color,style)
  }
  function tree(x:number,z:number,y=0,s=1){
    reserve(x,y,z,4.85*s,6.3*s,4.85*s,true);put('relay_tree',x,y,z,0,s,s,s);box(x,y,z,3.23*s,1*s,3.23*s);box(x,y+1*s,z,.75*s,1.45*s,.75*s);box(x,y+2.45*s,z,4.75*s,3.84*s,4.68*s);pool(x,y+2,z,lime,6,.78)
  }
  return {...l,solid,reserve,prop,board,tree}
}
export type Quarter=ReturnType<typeof quarter>
export function area(x:number,y:number,z:number){
  if(y>36)return 'Skyline'
  if(z>22)return x<0?'Old Town':'Industrial Zone'
  if(z< -36||x>29||x>8&&z< -18||y>3&&x>5)return 'Vertical City'
  if(x< -25&&z< -8)return 'Back Alleys'
  return x< -17?'Night Market':'Neon Crossroads'
}
