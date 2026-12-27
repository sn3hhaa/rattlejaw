import * as T from 'three'

// Seeded lunar relief; the low octaves make basalt seas, the fine ones dust.
function lunarAtlas(random:()=>number){
  const n=512,c=document.createElement('canvas');c.width=c.height=n
  const g=c.getContext('2d')!,grain=document.createElement('canvas');grain.width=grain.height=n
  const h=grain.getContext('2d')!,dust=h.createImageData(n,n)
  for(let i=0;i<dust.data.length;i+=4){const v=random()*255;dust.data.set([v,v,v,255],i)}
  h.putImageData(dust,0,0);g.fillStyle='#000';g.fillRect(0,0,n,n);g.globalCompositeOperation='lighter'
  for(let i=0;i<7;i++){g.globalAlpha=[.31,.24,.16,.11,.08,.055,.045][i];g.drawImage(grain,0,0,8<<i,8<<i,0,0,n,n)}
  g.globalCompositeOperation='source-over';g.globalAlpha=1
  for(let i=0;i<750;i++){
    const x=random()*n,y=random()*n,r=1+random()**6*22
    const glow=g.createRadialGradient(x,y,r*.1,x,y,r)
    for(const [k,a] of [[0,0],[.6,.08],[.72,.23],[.85,.01],[1,0]])glow.addColorStop(k,`rgba(255,255,255,${a})`)
    g.fillStyle=glow;g.fillRect(x-r,y-r,2*r,2*r)
    g.fillStyle='rgba(15,15,15,.16)';g.beginPath();g.arc(x-r*.06,y+r*.056,r*.61,0,7);g.fill()
  }
  const map=new T.CanvasTexture(c);map.wrapS=map.wrapT=T.RepeatWrapping;return map
}
export function night(scene:T.Scene){
  let seed=789
  const random=()=> (seed=seed*16807%2147483647)/2147483647
  const sky=new T.Mesh(new T.SphereGeometry(1,48,24),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms:{dust:{value:lunarAtlas(random)}},
    vertexShader:`varying vec3 ray;void main(){ray=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}`,
    fragmentShader:`varying vec3 ray;uniform sampler2D dust;
    void main(){vec3 d=normalize(ray);float a=max(d.y,0.);
      vec3 haze=mix(vec3(.092,.051,.205),vec3(.003,.004,.028),smoothstep(-.1,.38,d.y));
      vec3 col=mix(vec3(.022,.016,.093),haze,smoothstep(-.46,.02,d.y));
      vec2 uv=vec2(atan(d.x,d.z),asin(d.y));vec2 id=floor(uv*78.);
      vec2 seed=fract(sin(vec2(dot(id,vec2(45.1,17.5)),dot(id,vec2(32.4,91.21))))*43758.54);
      float star=1.-smoothstep(.018,.112,length(fract(uv*78.)-.2-.6*seed));
      col+=vec3(.71,.93,1.)*star*smoothstep(.85,1.,seed.x)*smoothstep(.04,.43,a);
      vec3 moon=normalize(vec3(.212,.267,1.));float r=length(d-moon)/.148;
      col+=vec3(.145,.3,.64)*exp(-1.54*max(0.,r-1.))+vec3(.065,.022,.12)*exp(-.72*r);
      if(r<1.01){vec2 p=vec2(dot(d,normalize(cross(moon,vec3(0.,1.,0.)))),d.y-moon.y)/.148;
        float height=texture2D(dust,p*.477+.5).r;
        float seas=smoothstep(.37,.515,height);
        vec3 stone=mix(vec3(.24,.43,.83),vec3(1.1,1.18,1.27),seas)*(.29+1.38*height);
        stone*=.88+.19*p.y+.15*p.x;stone+=vec3(.37,.64,.95)*pow(r,7.);
        col=mix(col,stone,1.-smoothstep(.989,1.,r));}
      float veil=texture2D(dust,uv*vec2(.43,1.94)+.36).r;
      col=mix(col,vec3(.35,.24,.58),smoothstep(.57,.78,veil)*.46*(1.-smoothstep(.18,.55,a)));
      gl_FragColor=vec4(col,1.);}`
  }));sky.frustumCulled=false;sky.renderOrder=100;scene.add(sky)
  // Cheap continuous outer city. Random window bands on all four faces.
  const towers=new T.InstancedMesh(new T.BoxGeometry(),new T.ShaderMaterial({
    vertexShader:`varying vec3 cell;varying vec3 tint;varying float range;
    void main(){vec4 p=instanceMatrix*vec4(position,1.);cell=vec3((abs(normal.x)>.5?p.z:p.x)*.92,p.y*.47,normal.y);
      tint=instanceColor;range=length(cameraPosition-p.xyz);gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader:`varying vec3 cell;varying vec3 tint;varying float range;
    void main(){vec2 i=floor(cell.xy);float seed=fract(sin(dot(i,vec2(125.3,33.97)))*6519.83);
      float glow=step(.19,fract(cell.x))*step(.56,fract(cell.y))*step(.71,seed)*step(cell.z,.1);
      vec3 ink=vec3(.013,.013,.06)+tint*(.035+.71*glow);
      gl_FragColor=vec4(mix(ink,vec3(.069,.043,.181),smoothstep(15.,226.,range)),1.);}`
  }),966)
  const o=new T.Object3D(),colors=[0x54eaff,0xff9853,0xbd64ff,0x527fff,0xff4a94];let count=0
  for(let x=-18;x<=18;x++)for(let z=-16;z<=16;z++){
    if(Math.abs(x)<9&&Math.abs(z)<8)continue
    const h=7+random()**2*(Math.abs(x)>11||Math.abs(z)>10?68:32)
    o.position.set(x*10,h/2-4,z*10);o.scale.set(7+random()*3,h+8,7+random()*3);o.updateMatrix()
    towers.setMatrixAt(count,o.matrix);towers.setColorAt(count++,new T.Color(colors[Math.floor(random()*colors.length)]))
  }
  towers.count=count;scene.add(towers)
  const base=new T.Mesh(new T.PlaneGeometry(560,560),new T.MeshBasicMaterial({color:0x111335}));base.rotation.x=-Math.PI/2;base.position.y=-5;scene.add(base)
}
