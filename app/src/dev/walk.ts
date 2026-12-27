// Browser route probe: actual keyboard handlers and game ticks, without rendering the intermediate frames.
export function walk(...legs:string[]){
  const {city,motor,input,empty,orbit}=window as any
  const key=(code:string,down:boolean)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code}))
  const out=[];let ticks=0
  for(const leg of legs){
    const [k,...args]=leg,code='Key'+k,goal=Number(args.join('')),axis=k==='A'||k==='D'?'x':'z',sense=k==='A'||k==='W'?-1:1
    const tick=()=>{orbit.tick(input);city.move(input,empty);city.tick(motor.pos,input);input.endTick();ticks++}
    key(code,true);let count=0
    while((k==='E'?count<1:sense*(goal-motor.pos[axis])>.39)&&count++<2180)tick()
    key(code,false);for(let j=0;j<(k==='E'?255:18);j++)tick()
    out.push([leg,...motor.pos.toArray().map((x:number)=>+x.toFixed(2))]);if(count>=2180)break
  }
  return [ticks/60,...out]
}
