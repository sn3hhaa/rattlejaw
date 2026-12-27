// Plays the real game with real inputs, one 1/60 s step at a time, and films it. node shot.mjs <shot> <out> <every>
import {createRequire} from 'module';import {mkdtempSync,writeFileSync} from 'fs';import {tmpdir} from 'os';import path from 'path';import {spawn} from 'child_process'
import {SHOTS} from './shots.mjs'
const {chromium}=createRequire(process.env.RJ_ROOT+'/package.json')('playwright')
const [name,out,ev='1']=process.argv.slice(2),every=+ev,shot=SHOTS[name]
const b=await chromium.launchPersistentContext(mkdtempSync(path.join(tmpdir(),'rj-film-')),{channel:'chrome',headless:true,viewport:{width:1920,height:1080},args:['--force_high_performance_gpu','--autoplay-policy=no-user-gesture-required','--disable-renderer-backgrounding']})
const p=b.pages()[0];p.on('pageerror',e=>console.log(name,'ERR',e.message))
await p.addInitScript(()=>{let now=1000,q=[],id=0;const real=window.requestAnimationFrame.bind(window);window.realFrame=()=>new Promise(r=>real(r))
 performance.now=()=>now;window.requestAnimationFrame=f=>{q.push([++id,f]);return id};window.cancelAnimationFrame=i=>{q=q.filter(x=>x[0]!==i)}
 window.stepFrame=()=>{now+=1000/60;const a=q;q=[];for(const [,f] of a)f(now)}})
await p.goto('http://127.0.0.1:5273',{waitUntil:'load'})
for(let i=0;i<400;i++){if(await p.evaluate(()=>{window.stepFrame();return !!(window.city&&document.querySelector('#status main'))}))break;await p.waitForTimeout(50)}
await p.evaluate(`(async()=>{window.R=await import('/src/city/run.ts');const {audio}=await import('/src/core/audio.ts');window.LOG=[];window.FR=0;const o=audio.play;audio.play=id=>{LOG.push([FR,id])};
window.K=(c,d)=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c}));window.tap=function*(c,n=3){K(c,true);for(let i=0;i<n;i++)yield;K(c,false)};window.hold=function*(n){for(let i=0;i<n;i++)yield};
window.aim=(x,z)=>{orbit.yaw=Math.atan2(motor.pos.x-x,motor.pos.z-z)};
window.go=function*(x,z,o={}){K('KeyW',true);if(o.run!==false)K('ShiftLeft',true);let hop=0;for(let n=0;n<(o.max||900);n++){const P=motor.pos,dx=x-P.x,dz=z-P.z,l=Math.hypot(dx,dz);if(l<(o.near||.5)||city.run.over)break;const want=Math.atan2(-dx,-dz),d=want-orbit.yaw;orbit.yaw+=Math.atan2(Math.sin(d),Math.cos(d))*(o.turn||.25);
 const ax=P.x+dx/l*2.1,az=P.z+dz/l*2.1;if(hop&&--hop===0)K('Space',false);if(!hop&&!o.nojump&&motor.grounded&&[...R.grids,...R.vents].some(g=>Math.abs(P.y-g.p.y)<.4&&Math.abs(ax-g.p.x)<g.w/2+.1&&Math.abs(az-g.p.z)<g.d/2+.1)){K('Space',true);hop=28}yield}
 if(!o.keep){K('KeyW',false);K('ShiftLeft',false)}K('Space',false)};
window.put=(x,y,z)=>{motor.pos.set(x,y,z);motor.prev.copy(motor.pos);motor.body.setTranslation({x,y:y+.77,z},true);motor.velocity.setScalar(0)};
window.play=function*(){K('Enter',true);K('Enter',false);yield* hold(75)};
window.powered=()=>{city.run.online=true};
const follow=orbit.follow.bind(orbit);window.CAM=null;let C=new (orbit.camera.position.constructor)();
orbit.follow=(...a)=>{follow(...a);if(CAM){const [e,t,fov]=CAM(motor.pos,FR);orbit.camera.position.set(...e);orbit.camera.up.set(0,1,0);orbit.camera.lookAt(...t);orbit.camera.fov=fov||50;orbit.camera.updateProjectionMatrix()}};
window.ease=(t)=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};window.mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
${shot.setup?`const setup=${shot.setup};const s=setup();for(let r=s.next();!r.done;r=s.next())stepFrame();`:''}
window.LOG.length=0;window.FR=0;window.CAM=${shot.cam||'null'};window.G=(${shot.act||'function*(){}'})();
window.canvas=renderer.domElement;})()`)
if(!shot.hud)await p.addStyleTag({content:'#hud{display:none!important}'})
const ff=every===1?spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate','60','-i','-','-c:v','libx264','-threads','2','-preset','fast','-crf','12','-pix_fmt','yuv420p',`${out}/${name}.mp4`],{stdio:['pipe','inherit','inherit']}):null
for(let f=0;f<shot.n;){
 const got=await p.evaluate(async([every,dom])=>{const o=[];for(let i=0;i<(dom?1:12);i++){G.next();stepFrame();const cap=FR%every===0;FR++;if(cap&&!dom){const bl=await new Promise(r=>canvas.toBlob(r,'image/jpeg',.95));const u=new Uint8Array(await bl.arrayBuffer());let s='';for(let k=0;k<u.length;k+=32768)s+=String.fromCharCode.apply(null,u.subarray(k,k+32768));o.push(btoa(s))}else if(cap)o.push('dom')}return o},[every,!!shot.hud])
 for(const g of got){const buf=g==='dom'?await p.screenshot({type:'jpeg',quality:95,animations:'allow'}):Buffer.from(g,'base64');if(ff){if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r))}else writeFileSync(`${out}/${name}_${String(f).padStart(5,'0')}.jpg`,buf)}
 f+=shot.hud?1:12;await new Promise(r=>setTimeout(r,shot.hud?60:450))/*REST*/}
writeFileSync(`${out}/${name}.json`,JSON.stringify({n:shot.n,log:await p.evaluate('LOG'),end:await p.evaluate('({p:motor.pos.toArray(),n:city.run.count,hp:city.run.hp,won:city.run.won,on:city.run.online})')}))
console.log(name,JSON.stringify(await p.evaluate('({p:motor.pos.toArray().map(v=>+v.toFixed(1)),n:city.run.count,hp:city.run.hp,won:city.run.won,on:city.run.online,log:LOG.length})')))
if(ff){ff.stdin.end();await new Promise(r=>ff.on('close',r))}await b.close()
