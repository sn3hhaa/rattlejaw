// Original synth score, made from maths. node music.mjs <out.wav> <seconds> <sections json: [[startSec,energy 0-3],...]>
import fs from 'fs'
const [out,secs,sec]=process.argv.slice(2),SR=44100,D=+secs,N=Math.ceil(D*SR),S=JSON.parse(sec),BPM=104,B=60/BPM,L=new Float32Array(N),R=new Float32Array(N),SL=new Float32Array(N),SR_=new Float32Array(N)
const en=t=>{let e=S[0][1];for(const [a,b] of S)if(t>=a-.01)e=b;return e},hz=m=>440*2**((m-69)/12)
function add(t,len,f,g=1,pan=0,send=0){const a=Math.floor(t*SR),n=Math.floor(len*SR),gl=g*Math.cos((pan+1)*Math.PI/4),gr=g*Math.sin((pan+1)*Math.PI/4);for(let i=0;i<n;i++){const k=a+i;if(k<0)continue;if(k>=N)break;const v=f(i/SR,i);L[k]+=v*gl;R[k]+=v*gr;SL[k]+=v*gl*send;SR_[k]+=v*gr*send}}
const saw=(p,h)=>{let v=0;for(let k=1;k<=h;k++)v+=Math.sin(2*Math.PI*k*p)/k;return v*.55}
const chords=[[45,57,60,64,71],[41,53,57,60,64],[48,55,60,64,67],[43,55,59,62,69]],mel=[[76,0,1.5],[79,1.5,.5],[81,2,2],[79,4,1.5],[76,5.5,.5],[72,6,2],[74,8,1.5],[76,9.5,.5],[79,10,2],[78,12,1],[74,13,1],[71,14,2]]
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/1073741823.5-1}
for(let bar=0;bar*4*B<D;bar++){const t0=bar*4*B,c=chords[bar%4],e=en(t0)
 for(const [i,m] of c.slice(1).entries())for(const d of [-.06,.07])add(t0,4*B+.5,(t)=>saw(hz(m+d)*t+i*.3,6)*Math.min(1,t/.5)*Math.min(1,Math.max(0,(4*B+.5-t)/.5)),.030+.006*e,d*9,.5)
 for(let s=0;s<16;s++){const t=t0+s*B/4,q=en(t)
  if(q>=1){const m=c[1+[0,2,1,3,2,3,1,2][s%8]]+12*(1+(s%16>=8&&q>1?1:0));add(t,.26,x=>(Math.sin(2*Math.PI*hz(m)*x)+.35*Math.sin(4*Math.PI*hz(m)*x))*Math.exp(-x*13)*Math.min(1,x/.003),.05+.012*q,s%2?.45:-.45,.55)}
  if(q>=2&&s%2===0){const m=c[0]-12+(s%8===6?12:0);add(t,.24,x=>saw(hz(m+12)*x,Math.max(1,Math.round(9*Math.exp(-x*9))))*Math.exp(-x*5)*Math.min(1,x/.004),.17,0,.03)}
  if(q>=2&&s%4===0)add(t,.32,x=>Math.sin(2*Math.PI*(46*x+38*(1-Math.exp(-x*32))/32*3))*Math.exp(-x*11),.42,0,.02)
  if(q>=2&&s%8===4)add(t,.28,x=>(rnd()*.7+Math.sin(2*Math.PI*190*x)*.5)*Math.exp(-x*17),.16,0,.4)
  if(q>=2&&(s%2===1||q>2))add(t,.05,()=>rnd(),.022,.3,.05)}
}
for(let p=0;p*16*B<D;p++)for(const [m,b,l] of mel){const t=(p*16+b)*B;if(en(t)>=3)for(const d of [-.05,.05])add(t,l*B+.25,x=>saw(hz(m+d+.12*Math.sin(x*32)*Math.min(1,x))*x,5)*Math.min(1,x/.03)*Math.min(1,Math.max(0,(l*B+.25-x)/.25)),.042,d*6,.7)}
// Stereo echo and a small room.
const comb=(src,dst,ds,g)=>{for(const [d,k] of ds){const n=Math.floor(d*SR),b=new Float32Array(N);for(let i=0;i<N;i++){b[i]=src[i]+(i>=n?b[i-n]*g:0);if(i>=n)dst[i]+=b[i-n]*k}}}
comb(SL,R,[[B*.75,.32]],.42);comb(SR_,L,[[B*.75,.32]],.42);comb(SL,L,[[.0297,.09],[.0371,.09],[.0411,.09]],.8);comb(SR_,R,[[.0313,.09],[.0353,.09],[.0437,.09]],.8)
let pk=0;for(let i=0;i<N;i++){const f=Math.min(1,i/SR/.4,(N-i)/SR/2.2);L[i]=Math.tanh(L[i]*1.15*f);R[i]=Math.tanh(R[i]*1.15*f);pk=Math.max(pk,Math.abs(L[i]),Math.abs(R[i]))}
const b=Buffer.alloc(44+N*4);b.write('RIFF',0);b.writeUInt32LE(36+N*4,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(2,22);b.writeUInt32LE(SR,24);b.writeUInt32LE(SR*4,28);b.writeUInt16LE(4,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(N*4,40)
for(let i=0;i<N;i++){b.writeInt16LE(Math.round(L[i]/pk*.8*32767),44+i*4);b.writeInt16LE(Math.round(R[i]/pk*.8*32767),46+i*4)}
fs.writeFileSync(out,b);console.log('music',D+'s','peak',pk.toFixed(2))
