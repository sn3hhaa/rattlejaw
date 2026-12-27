export type XYZ=[number,number,number]
export type Item={asset:string,p:XYZ,yaw:number,size:XYZ,wall?:number,light?:number,standby?:number,shutter?:number}
export type Sign={text:string,p:XYZ,yaw:number,w:number,h:number,color:number,style:number}
export type Solid={p:XYZ,size:XYZ,rise?:number}
export type Pool={p:XYZ,color:number,radius:number,standby:number}
export type Pickup={id:string,p:XYZ}
export type Relay={id:string,p:XYZ,yaw:number,pitch:number,speed:number,duration:number}
export type District={id:string,name:string,spawn:XYZ,items:Item[],solids:Solid[],pools:Pool[],signs:Sign[],cubes:Pickup[],relay:Relay,sky:number,fog:number,accent:number,hint:string}

// Builders use floor positions. Only the solid list contains centre positions.
export function layout(){
  const items:Item[]=[], solids:Solid[]=[], pools:Pool[]=[], signs:Sign[]=[]
  function put(asset:string,x:number,y:number,z:number,yaw=0,sx=1,sy=1,sz=1,variant:Partial<Pick<Item,'wall'|'light'|'standby'|'shutter'>>={}){
    items.push({asset,p:[x,y,z],yaw,size:[sx,sy,sz],...variant})
  }
  function box(x:number,y:number,z:number,w:number,h:number,d:number,rise?:number){solids.push({p:[x,y+h/2,z],size:[w,h,d],rise})}
  function pool(x:number,y:number,z:number,color:number,radius=4,standby=.32){pools.push({p:[x,y,z],color,radius,standby})}
  function sign(text:string,x:number,y:number,z:number,yaw:number,w:number,h:number,color:number,style=0){signs.push({text,p:[x,y,z],yaw,w,h,color,style})}
  return {items,solids,pools,signs,put,box,pool,sign}
}
