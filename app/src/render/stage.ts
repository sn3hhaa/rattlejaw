import {night} from './night'
import {Pace} from './pace'
import * as T from 'three'
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js'
import type {District} from '../content/district'

// Linear HDR pyramid. Extract before filtering so even narrow strokes light the wall.
function post(renderer:T.WebGLRenderer){
  const targets=Array.from({length:5},(_,i)=>new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:i===0}))
  const u={source:{value:targets[0].texture},stepUV:{value:new T.Vector2()},first:{value:false},
    a:{value:targets[1].texture},b:{value:targets[2].texture},c:{value:targets[3].texture},d:{value:targets[4].texture},gain:{value:1}}
  function mat(code:string){return new T.ShaderMaterial({uniforms:u,depthWrite:false,depthTest:false,
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:'varying vec2 v;uniform sampler2D source,a,b,c,d;uniform vec2 stepUV;uniform bool first;uniform float gain;\n'+code})}
  const blur=mat(`vec3 tap(vec2 p){vec3 x=texture2D(source,v+p*stepUV).rgb;float m=max(max(x.r,x.g),x.b);
    return first?x*smoothstep(.38,1.45,m):x;}
    void main(){gl_FragColor=vec4((tap(vec2(1,1))+tap(vec2(-1,1))+tap(vec2(1,-1))+tap(vec2(-1,-1))+tap(vec2(0))*4.)*.125,1.);}`)
  const output=mat(`void main(){vec3 x=texture2D(source,v).rgb;
    x+=gain*(.09*texture2D(a,v).rgb+.14*texture2D(b,v).rgb+.19*texture2D(c,v).rgb+.21*texture2D(d,v).rgb);
    float m=max(max(x.r,x.g),x.b);x*= (1.-exp(-1.32*m))/max(.0001,m);
    gl_FragColor=vec4(x,1.);
    #include <colorspace_fragment>
  }`)
  const quad=new FullScreenQuad(blur)
  return {u,async compile(scene:T.Scene,camera:T.Camera){
    renderer.setRenderTarget(targets[0]);const ready=renderer.compileAsync(scene,camera);renderer.setRenderTarget(null);await ready
  },draw(scene:T.Scene,camera:T.Camera,w:number,h:number){
    targets.forEach((t,i)=>t.setSize(Math.max(1,w>>i),Math.max(1,h>>i)))
    renderer.info.reset();renderer.setRenderTarget(targets[0]);renderer.render(scene,camera)
    quad.material=blur
    for(let i=1;i<targets.length;i++){
      const t=targets[i-1];u.source.value=t.texture;u.first.value=i===1;u.stepUV.value.set(.93/t.width,.93/t.height)
      renderer.setRenderTarget(targets[i]);quad.render(renderer)
    }
    u.source.value=targets[0].texture;quad.material=output;renderer.setRenderTarget(null);quad.render(renderer)
  }}
}
function environment(){
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=256
  const g=canvas.getContext('2d')!;g.fillStyle='#252453';g.fillRect(0,0,512,256)
  for(let i=0;i<43;i++){
    g.fillStyle=['#47c9ff','#ff7661','#975eff','#55ff95'][i%4];g.fillRect(i*12,78+(i*37)%40,2+i%6,10+i%13)
  }
  const t=new T.CanvasTexture(canvas);t.mapping=T.EquirectangularReflectionMapping;t.colorSpace=T.SRGBColorSpace;return t
}
export function stage(data:District){
  const renderer=new T.WebGLRenderer({powerPreference:'high-performance'})
  renderer.info.autoReset=false
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
  const scene=new T.Scene(),fx=post(renderer)
  scene.environment=environment();scene.environmentIntensity=.5
  scene.background=new T.Color(data.sky);scene.fog=new T.FogExp2(data.fog,.019)
  night(scene)
  const light=new T.DirectionalLight(0xa198ff,1.22)
  light.castShadow=true;light.shadow.mapSize.set(1024,1024);light.shadow.normalBias=.026;light.shadow.bias=-.00028;fx.u.gain.value=1.17
  Object.assign(light.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.2,far:28});light.shadow.camera.updateProjectionMatrix()
  const rim=new T.DirectionalLight(0x66baff,1.14);rim.position.set(-3,2,-4)
  scene.add(light,light.target,rim,new T.HemisphereLight(0x9999ff,0xa04bb8,1.04))
  const pace=new Pace()
  function render(camera:T.PerspectiveCamera,pos:T.Vector3){
    const ratio=Math.min(1,1920/innerWidth,1080/innerHeight)*pace.scale,w=Math.floor(innerWidth*ratio),h=Math.floor(innerHeight*ratio)
    if(renderer.domElement.width!==w || renderer.domElement.height!==h){
      renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()
    }
    ;(scene.fog as T.FogExp2).density=T.MathUtils.lerp(.016,.008,T.MathUtils.smoothstep(camera.position.y,6,40))
    const high=T.MathUtils.smoothstep(pos.y,16,43)
    light.color.setHex(0xa198ff).lerp(new T.Color(0xa5e9ff),high);light.intensity=1.22+high*1.32
    light.position.set(4,8-high*3,3+high*6).add(pos);light.target.position.copy(pos)
    fx.draw(scene,camera,w,h);pace.frame(performance.now())
  }
  // Draw every piece once before the menu, so its shaders, textures and buffers are ready before play.
  async function warm(camera:T.PerspectiveCamera,pos:T.Vector3){
    await fx.compile(scene,camera)
    const undo:(()=>void)[]=[]
    scene.traverse(o=>{
      const {visible,frustumCulled}=o;undo.push(()=>{o.visible=visible;o.frustumCulled=frustumCulled})
      o.visible=true;o.frustumCulled=false
      if(o instanceof T.InstancedMesh&&!o.count){o.count=1;undo.push(()=>o.count=0)}
    })
    render(camera,pos);for(const f of undo)f()
    // Reading one pixel waits for the graphics card to finish.
    const gl=renderer.getContext();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
  }
  return {renderer,scene,render,warm,fx}
}
