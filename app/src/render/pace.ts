// On slow graphics, draw the 3D picture a little smaller so play stays smooth. Fast graphics always keep full size.
export class Pace {
  scale=1
  private last=0
  private before=0
  private done=false
  private times:number[]=[]
  frame(now:number){
    const ms=now-this.last;this.last=now
    if(this.done||ms>250||ms<=0)return
    if(this.times.push(ms)<45)return
    // The first frames after a change include the resize itself.
    const mid=this.times.slice(10).sort((a,b)=>a-b)[17];this.times=[]
    if(this.before&&mid>this.before*.95){this.scale=1;this.done=true;return} // Smaller did not help, so something else sets the pace.
    if(mid<22)return
    if(this.scale<=.75){this.done=true;return}
    this.before=mid;this.scale=Math.max(.75,this.scale*Math.sqrt(16/mid))
  }
}
