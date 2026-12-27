export const dt = 1/60
export class Clock {
  debt=0
  advance(seconds:number,tick:()=>void){
    this.debt+=Math.max(0,seconds)
    let count=0
    while(this.debt+1e-9>=dt && count<5){this.debt-=dt; tick(); count++}
    if(this.debt>=dt)this.debt%=dt
    return Math.max(0,this.debt/dt)
  }
}
export class Input {
  held=new Set<string>()
  edges=new Set<string>()
  dx=0; dy=0
  axis(positive:string,negative:string){return +this.held.has(positive)- +this.held.has(negative)}
  endTick(){this.edges.clear();this.dx=this.dy=0}
  clear(){this.held.clear();this.endTick()}
  bind(canvas:HTMLCanvasElement,pause:()=>void,signal:AbortSignal){
    window.addEventListener('keydown',e=>{
      if(/^(Space|Arrow|Alt|Control)/.test(e.code)) e.preventDefault()
      if(e.repeat)return
      if(e.code==='Escape')return pause()
      this.held.add(e.code);this.edges.add(e.code)
    },{signal})
    window.addEventListener('keyup',e=>this.held.delete(e.code),{signal})
    canvas.addEventListener('pointerdown',e=>canvas.setPointerCapture(e.pointerId),{signal})
    canvas.addEventListener('pointermove',e=>{if(e.buttons&1){this.dx+=e.movementX;this.dy+=e.movementY}},{signal})
  }
}
