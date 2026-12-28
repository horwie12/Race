// Particles animated on the graphics chip: smoke, spray, flames, sparks, snow and dust
const FX={pools:{},ambient:null};
const bendGLSL='float d=max(p.x-uX,0.);p.z+=uC*d*d;p.y+=uH*d*d;';
function makePool(n,additive){
 const g=new T.BufferGeometry(),a=(name,size)=>{const b=new T.BufferAttribute(new Float32Array(n*size),size);g.setAttribute(name,b);return b};
 const at={position:a('position',3),vel:a('vel',3),info:a('info',4),tint:a('tint',3)};
 for(let i=0;i<n;i++)at.info.array[i*4]=-100;
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:additive?T.AdditiveBlending:T.NormalBlending,
  uniforms:{uTime:U.uTime,uX:U.uX,uC:U.uC,uH:U.uH,grow:{value:additive?-.4:2.6},opacity:{value:additive?1:.34},px:{value:400}},
  vertexShader:`attribute vec3 vel,tint;attribute vec4 info;uniform float uTime,uX,uC,uH,grow,px;varying vec3 vT;varying float vA;
  void main(){float age=uTime-info.x;if(age<0.||age>info.y){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=0.;return;}
   float k=age/info.y;vec3 p=position+vel*age;p.y=max(.04,p.y-info.w*.5*age*age);${bendGLSL}
   vec4 mv=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=min(180.,info.z*max(.1,1.+grow*k)*px/-mv.z);vT=tint;vA=1.-k;}`,
  fragmentShader:'uniform float opacity;varying vec3 vT;varying float vA;void main(){float r=length(gl_PointCoord-.5)*2.;float a=(1.-smoothstep(.2,1.,r))*vA*opacity;if(a<.01)discard;gl_FragColor=vec4(vT,a);}'});
 const pts=new T.Points(g,m);pts.frustumCulled=false;return{n,at,pts,i:0,dirty:false}}
function emit(pool,x,y,z,vx,vy,vz,life,size,grav,c){
 const p=FX.pools[pool];if(!p)return;const i=p.i=(p.i+1)%p.n;
 p.at.position.array.set([x,y,z],i*3);p.at.vel.array.set([vx,vy,vz],i*3);p.at.info.array.set([U.uTime.value,life,size,grav],i*4);p.at.tint.array.set(c,i*3);p.dirty=true}
// weather that floats around the camera
function makeAmbient(kind){
 const n={snow:2600,desert:900,woods:350}[kind],p=new Float32Array(n*3),seed=new Float32Array(n);
 for(let i=0;i<n;i++){p.set([rnd(0,60),rnd(0,14),rnd(0,40)],i*3);seed[i]=Math.random()}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('seed',new T.BufferAttribute(seed,1));
 const look={snow:{c:[.95,.97,1],s:.09,fall:1.8,drift:1.2,a:.9},desert:{c:[.8,.55,.3],s:.06,fall:.15,drift:7,a:.6},woods:{c:[.8,1,.35],s:.09,fall:-.05,drift:.3,a:.95}}[kind];
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:kind==='woods'?T.AdditiveBlending:T.NormalBlending,
  uniforms:{uTime:U.uTime,at:{value:new T.Vector3()},tint:{value:new T.Vector3(...look.c)},size:{value:look.s},fall:{value:look.fall},drift:{value:look.drift},opacity:{value:look.a},px:{value:400}},
  vertexShader:`attribute float seed;uniform float uTime,size,fall,drift,px;uniform vec3 at;varying float vA;
  void main(){vec3 p;p.x=at.x-12.+mod(position.x-at.x-uTime*drift*(.6+seed),60.);p.y=mod(position.y-uTime*fall*(.6+seed),14.)+sin(uTime*(.5+seed)+seed*40.)*.3;p.z=at.z-20.+mod(position.z-at.z+sin(uTime*.7+seed*25.)*1.2,40.);
   vec4 mv=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=min(24.,size*(.5+seed)*px/-mv.z);vA=smoothstep(2.,5.,-mv.z);}`,
  fragmentShader:'uniform vec3 tint;uniform float opacity;varying float vA;void main(){float r=length(gl_PointCoord-.5)*2.;float a=(1.-smoothstep(.3,1.,r))*opacity*vA;if(a<.01)discard;gl_FragColor=vec4(tint,a);}'});
 const pts=new T.Points(g,m);pts.frustumCulled=false;return pts}
function setParticles(tr){
 FX.pools={};FX.ambient=null;if(!GFX.on)return;
 FX.pools={soft:makePool(1400,false),glow:makePool(700,true)};
 for(const k in FX.pools){scene.add(FX.pools[k].pts);REF.hide.push(FX.pools[k].pts)}
 const kind=tr.snow?'snow':tr.id;if(['snow','desert','woods'].includes(kind)){FX.ambient=makeAmbient(kind);scene.add(FX.ambient);REF.hide.push(FX.ambient)}}
// what each motorcycle throws off this frame
function fxStep(dt){
 if(!FX.pools.soft)return;const tr=TRACKS[trk],wet=GFX.rain.value>0;
 const px=ren.getDrawingBufferSize(FX.size||(FX.size=new T.Vector2())).y*.9;
 if(FX.ambient){FX.ambient.material.uniforms.at.value.copy(cam.position);FX.ambient.material.uniforms.px.value=px}
 for(const k in FX.pools)FX.pools[k].pts.material.uniforms.px.value=px;
 for(const r of racers){
  const fell=r.fall>0,started=fell&&!r.wasDown;r.wasDown=fell;
  if(Math.abs(r.x-me.x)>45||r.x-me.x<-7)continue;
  if(started)for(let i=0;i<46;i++)emit('glow',r.x,.5,r.z,r.v*.5+rnd(-5,5),rnd(1,7),rnd(-5,5),rnd(.3,.9),rnd(.06,.14),14,[1,rnd(.5,.85),.2]);
  if(r.swing>.3&&!r.hitFx){r.hitFx=1;const s=Math.sign(r.side2||1);for(let i=0;i<10;i++)emit('glow',r.x+.2,1.1,r.z+s*.9,r.v+rnd(-2,2),rnd(-1,3),s*rnd(1,4),.25,rnd(.08,.18),6,[1,.9,.6])}
  if(r.swing<=0)r.hitFx=0;
  r.puff=(r.puff||0)+dt*(GFX.tier>0?1:.4);if(r.puff<.035)continue;r.puff=0;
  const back=r.x-.95,fast=Math.min(1,r.v/35);
  if(fell)continue;
  if(Math.random()<.5)emit('soft',back,.42,r.z+.2,r.v*.55,rnd(.2,.6),rnd(-.2,.4),rnd(.4,.8),.16,-.5,[.34,.34,.36]);
  if(r.turbo||r.boosting||r.kind){for(let i=0;i<3;i++)emit('glow',back+rnd(-.1,.1),.45,r.z+rnd(-.12,.22),r.v-rnd(5,12),rnd(-.3,.3),rnd(-.4,.4),rnd(.08,.2),rnd(.16,.3),0,i?[1,.45,.08]:[.25,.6,1])}
  if(count>0||r.v<8)continue;
  if(tr.snow)for(let i=0;i<3;i++)emit('soft',back+.2,.1,r.z+rnd(-.2,.2),r.v*.5,rnd(.6,2.2)*fast,rnd(-1.4,1.4),rnd(.3,.7),.22,6,[.92,.95,1]);
  else if(wet)for(let i=0;i<3;i++)emit('soft',back+.25,.15,r.z+rnd(-.1,.1),r.v*.6,rnd(.8,2.4)*fast,rnd(-.7,.7),rnd(.25,.55),.2,7,[.55,.62,.74]);
  else if(tr.id==='desert')emit('soft',back+.2,.15,r.z+rnd(-.3,.3),r.v*.4,rnd(.3,1),rnd(-.8,.8),rnd(.6,1.1),.4,.5,[.78,.56,.34]);
  if(Math.abs(r.lean||0)>.5&&Math.random()<.35)emit('glow',r.x,.08,r.z+Math.sign(r.lean)*.45,r.v*.7,rnd(.3,1.5),rnd(-1,1),.25,.07,9,[1,.7,.25])}
 for(const k in FX.pools){const p=FX.pools[k];if(p.dirty){for(const n in p.at)p.at[n].needsUpdate=true;p.dirty=false}}}
