const tunes={open:[370,554,740,1109],jump:[242,363],alarm:[587,587],step:[97],cube:[740,1109],mark:[494,659,988],power:[110,165,220,330,440,660,880,988],hit:[144,70],lose:[330,294,220,165,82],win:[392,494,587,784,988,1175]}
let ctx:AudioContext,bus:GainNode,level=.42
export const audio={
  // Opening the sound device can take seconds, so do it while loading. It stays silent until unlock.
  prepare(){
    if(!window.AudioContext)return
    if(!ctx){
      ctx=new AudioContext();bus=ctx.createGain();bus.connect(ctx.destination);bus.gain.value=level
      // Distant transformer hum with slow beating.
      for(const hz of [55,55.23,110,164.81,220.4]){
        const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=hz;g.gain.value=.012;o.connect(g).connect(bus);o.start()
      }
    }
  },
  unlock(){
    this.prepare()
    if(ctx)void ctx.resume()
  },
  get volume(){return level},set volume(n:number){level=n;if(bus)bus.gain.setTargetAtTime(n,ctx.currentTime,.02)},
  play(id:keyof typeof tunes){
    if(!ctx)return
    const short=id==='step',rough=id==='hit',long=id==='power'||id==='lose'
    tunes[id].forEach((pitch,i)=>{
      const t=ctx.currentTime+i*(long?.24:.085),o=ctx.createOscillator(),g=ctx.createGain(),len=short?.09:long?1.2:.34
      o.type=rough?'sawtooth':short?'triangle':'sine';o.frequency.setValueAtTime(pitch,t)
      if(short||rough)o.frequency.exponentialRampToValueAtTime(41,t+len)
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(short?.065:.14,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len)
      o.connect(g).connect(bus);o.start(t);o.stop(t+len)
    })
  }
}
