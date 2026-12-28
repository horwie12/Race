// Glow (bloom), colour grading, rain on the lens
const GFX={on:typeof T.REVISION==='string'&&!!ren.capabilities.isWebGL2,tier:2,rain:{value:0},boost:0};
// per track: shadow tint, highlight tint, saturation, contrast, exposure, mist
const LOOK={
 mountain:{lo:[.95,1.0,1.08],hi:[1.04,1.01,.96],sat:1.08,con:1.07,exp:1.0, mist:.008},
 snow:    {lo:[.93,1.0,1.1], hi:[1.0,1.01,1.03],sat:.94, con:1.05,exp:.8,  mist:.012},
 highway: {lo:[.94,.96,1.12],hi:[1.1,1.0,.9],   sat:1.12,con:1.1, exp:1.22,mist:.007},
 city:    {lo:[.92,.94,1.18],hi:[1.1,.97,.98],  sat:1.18,con:1.12,exp:1.3, mist:.01},
 woods:   {lo:[.93,1.05,1.0],hi:[1.04,1.03,.92],sat:1.06,con:1.08,exp:1.0, mist:.016},
 desert:  {lo:[1.04,.96,.96],hi:[1.08,1.01,.88],sat:1.1, con:1.08,exp:.95, mist:.005}};
const quadCam=new T.OrthographicCamera(-1,1,1,-1,0,1),quadScene=new T.Scene();
const quad=new T.Mesh(new T.PlaneGeometry(2,2),null);quad.frustumCulled=false;quadScene.add(quad);
const VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const pass=(fs,uniforms)=>new T.ShaderMaterial({vertexShader:VS,fragmentShader:fs,uniforms,depthTest:false,depthWrite:false,toneMapped:false});
const brightM=pass(`varying vec2 vUv;uniform sampler2D tex;
 void main(){vec3 c=min(texture2D(tex,vUv).rgb,vec3(12.));float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.35,2.4,l),1.);}`,{tex:{value:null}});
const blurM=pass(`varying vec2 vUv;uniform sampler2D tex;uniform vec2 dir;
 void main(){vec3 c=texture2D(tex,vUv).rgb*.227;
  c+=(texture2D(tex,vUv+dir*1.385).rgb+texture2D(tex,vUv-dir*1.385).rgb)*.316;
  c+=(texture2D(tex,vUv+dir*3.23).rgb+texture2D(tex,vUv-dir*3.23).rgb)*.07;gl_FragColor=vec4(c,1.);}`,{tex:{value:null},dir:{value:new T.Vector2()}});
const finalM=pass(`varying vec2 vUv;uniform sampler2D tex,b1,b2,b3;uniform vec3 lo,hi;uniform float sat,con,expo,time,rain,aspect,speed;
 float h21(vec2 p){return fract(sin(dot(p,vec2(27.6,57.1)))*43758.5);}
 // drops running on the camera lens
 vec2 drops(vec2 uv,out float shine){vec2 g=uv*vec2(aspect,1.)*7.;g.y+=time*.35;vec2 c=floor(g),f=fract(g)-.5;float h=h21(c);shine=0.;
  if(h<.86){
   // thin trails left by drops that already ran past
   float col=floor(g.x*1.6),k=h21(vec2(col,3.));if(k<.8)return vec2(0.);
   float x=fract(g.x*1.6)-.5+sin(uv.y*23.+k*40.)*.06,run=fract(uv.y*.7+time*(.12+k*.1)+k*9.);
   float m=smoothstep(.07,0.,abs(x))*smoothstep(.55,0.,run);shine=m*.22;return vec2(-x*m*.02,0.);}f-=(vec2(h21(c+1.7),h21(c+9.2))-.5)*.5;f.y*=.8;float d=length(f),r=.08+.1*h21(c+4.4),m=smoothstep(r,r*.55,d);
  shine=m*smoothstep(r*.55,0.,length(f-vec2(-r*.3,r*.3)));return -f*m*.09;}
 vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
 void main(){float shine=0.;vec2 uv=vUv;if(rain>0.)uv+=drops(vUv,shine);
  vec2 off=(uv-.5)*(speed*.0032);
  vec3 c=vec3(texture2D(tex,uv-off).r,texture2D(tex,uv).g,texture2D(tex,uv+off).b);
  // motion blur toward the edges of the screen, only while rushing
  if(speed>.05){vec2 ray=(uv-vec2(.5,.56))*speed*.008;float edge=smoothstep(.24,.62,length(uv-vec2(.5,.45)));
   vec3 s=(texture2D(tex,uv-ray).rgb+texture2D(tex,uv-ray*2.).rgb+texture2D(tex,uv-ray*3.).rgb)/3.;c=mix(c,s,edge*.6);}
  c+=(texture2D(b1,uv).rgb*.5+texture2D(b2,uv).rgb*.55+texture2D(b3,uv).rgb*.65)*.62;
  c=aces(c*expo*.72);
  float l=dot(c,vec3(.299,.587,.114));c*=mix(lo,hi,smoothstep(.12,.75,l));
  c=mix(vec3(dot(c,vec3(.299,.587,.114))),c,sat);c=(c-.5)*con+.5;
  c=pow(max(c,0.),vec3(1./2.2));
  c*=1.-.34*smoothstep(.45,1.05,length((vUv-.5)*vec2(1.25,1.)));
  c+=shine*.35+(h21(vUv*913.+fract(time))-.5)*.022;
  gl_FragColor=vec4(c,1.);}`,{tex:{value:null},b1:{value:null},b2:{value:null},b3:{value:null},lo:{value:new T.Vector3(1,1,1)},hi:{value:new T.Vector3(1,1,1)},sat:{value:1},con:{value:1},expo:{value:1},time:U.uTime,rain:GFX.rain,aspect:{value:1},speed:{value:0}});
let main=null,chain=[],gfxSize='';
function buildTargets(){
 const v=ren.getDrawingBufferSize(new T.Vector2()),key=v.x+'x'+v.y+':'+GFX.tier;if(key===gfxSize)return;gfxSize=key;
 main&&main.dispose();chain.forEach(l=>{l.a.dispose();l.b.dispose()});
 const o={type:T.HalfFloatType};
 main=new T.WebGLMultisampleRenderTarget(v.x,v.y,o);main.samples=GFX.tier==2?4:2;
 chain=[2,4,8].map(n=>{const w=Math.max(2,v.x/n|0),h=Math.max(2,v.y/n|0);return{w,h,a:new T.WebGLRenderTarget(w,h,o),b:new T.WebGLRenderTarget(w,h,o)}})}
function full(m,target){quad.material=m;ren.setRenderTarget(target);ren.render(quadScene,quadCam)}
function setTier(t){GFX.tier=t;gfxSize='';
 ren.setPixelRatio(Math.min(devicePixelRatio,[1.15,1.3,1.6][t]));
 const post=GFX.on&&t>0;ren.toneMapping=post?T.NoToneMapping:T.ACESFilmicToneMapping;ren.outputEncoding=post?T.LinearEncoding:T.sRGBEncoding;
 REF.on.value=0;
 if(scene&&GFX.on)scene.traverse(o=>{if(o.material)o.material.needsUpdate=true});
 size()}
// draws one frame with everything switched on
function render(){
 if(!GFX.on){ren.render(scene,cam);return}
 ren.info.autoReset=false;ren.info.reset();
 if(GFX.tier==0){ren.render(scene,cam);return}
 buildTargets();
 if(REF.wet.value>0)drawReflection(GFX.tier==2?.5:.33);else REF.on.value=0;
 ren.setRenderTarget(main);ren.render(scene,cam);
 brightM.uniforms.tex.value=main.texture;full(brightM,chain[0].a);
 let from=chain[0].a;
 chain.forEach((l,i)=>{blurM.uniforms.tex.value=from.texture;blurM.uniforms.dir.value.set((i?2:1)/l.w,0);full(blurM,l.b);
  blurM.uniforms.tex.value=l.b.texture;blurM.uniforms.dir.value.set(0,1/l.h);full(blurM,l.a);from=l.a});
 const u=finalM.uniforms,k=LOOK[TRACKS[trk].id];
 u.tex.value=main.texture;u.b1.value=chain[0].a.texture;u.b2.value=chain[1].a.texture;u.b3.value=chain[2].a.texture;
 u.lo.value.set(...k.lo);u.hi.value.set(...k.hi);u.sat.value=k.sat;u.con.value=k.con;u.expo.value=k.exp;u.aspect.value=cam.aspect;u.speed.value=GFX.boost;
 full(finalM,null)}
