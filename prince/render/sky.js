// HDR sky painted by a shader (sun, clouds, stars), also used to light the scene
const SKY={mesh:null,env:null};
function skyMaterial(tr,wet,top,low){
 const night=tr.id==='city';
 return new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,
  uniforms:{top:{value:col(top)},low:{value:col(low)},sunDir:U.uSunDir,sunCol:{value:col(wet?'#8d98ad':tr.sun)},cover:{value:wet?.95:{snow:.75,woods:.6,desert:.12,mountain:.4}[tr.id]||.45},sunPower:{value:wet?.6:night?4:14},stars:{value:night?1:0},puffy:{value:tr.lush&&!wet?1:0},uTime:U.uTime},
  vertexShader:'varying vec3 vDir;void main(){vDir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 vDir;uniform vec3 top,low,sunDir,sunCol;uniform float cover,sunPower,stars,uTime,puffy;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.03+17.;a*=.5;}return v;}
  void main(){vec3 d=normalize(vDir);float up=max(d.y,0.);
   vec3 c=mix(low,top,pow(up,.55));
   float s=max(dot(d,sunDir),0.);
   c+=sunCol*(pow(s,900.)*sunPower+pow(s,24.)*.35+pow(s,4.)*.1);
   vec2 p=d.xz/(up+.12)*1.3+vec2(uTime*.006,0.);
   float cl=smoothstep(1.-cover*.85,1.25-cover*.6,fbm(p))*smoothstep(.0,.12,d.y);
   float lit=fbm(p+sunDir.xz*.18);
   vec3 cc=mix(low*1.25+sunCol*.35,top*.55+vec3(.08),smoothstep(.35,.75,lit))+sunCol*pow(s,8.)*.6;
   if(puffy>.5){
    // heaped white clouds with blue-grey bellies
    vec2 q=d.xz/(up+.16)*1.7+vec2(uTime*.004,3.);float body=fbm(q)+fbm(q*3.1)*.22;
    cl=smoothstep(.67,.8,body)*smoothstep(.02,.14,d.y);
    cc=mix(vec3(1.05,1.01,.95),vec3(.42,.52,.72),smoothstep(.68,.92,fbm(q+sunDir.xz*-.12)+fbm(q*3.1)*.22));}
   c=mix(c,cc,cl);
   if(stars>.5){vec2 q=d.xz/(up+.3)*190.;float st=step(.996,h(floor(q)))*smoothstep(.5,.1,length(fract(q)-.5));c+=vec3(st*1.6)*(1.-cl)*smoothstep(.12,.4,d.y);}
   if(d.y<0.)c=mix(low,low*.45,smoothstep(0.,-.3,d.y));
   gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <encodings_fragment>
  }`})}
function addSky(tr,wet,top,low){
 SKY.mesh=null;if(!GFX.on)return;
 const m=skyMaterial(tr,wet,top,low),dome=new T.Mesh(new T.SphereGeometry(440,48,24),m);
 dome.frustumCulled=false;dome.renderOrder=-1;scene.add(dome);SKY.mesh=dome}
// image based lighting: the sky above and the ground's bounce colour below
function skyLight(tr,wet,top,low){
 if(!GFX.on)return null;
 const s=new T.Scene(),m=skyMaterial(tr,wet,top,low);m.uniforms.sunPower.value=Math.min(m.uniforms.sunPower.value,5);
 s.add(new T.Mesh(new T.SphereGeometry(100,32,16),m));
 const floor=new T.Mesh(new T.CircleGeometry(98,32),new T.MeshBasicMaterial({color:col(tr.ground).multiplyScalar(wet?.35:.6),fog:false}));floor.rotation.x=-1.5708;floor.position.y=-3;s.add(floor);
 const c=U.uC.value,h=U.uH.value;U.uC.value=U.uH.value=0;
 const gen=new T.PMREMGenerator(ren),out=gen.fromScene(s,.02,.1,200);gen.dispose();U.uC.value=c;U.uH.value=h;
 SKY.env&&SKY.env.dispose();SKY.env=out;return out.texture}
function useEnv(tex){
 if(!tex)return;const set=o=>{const m=o.material;if(m&&m.isMeshStandardMaterial&&m.envMap!==tex){if(!m.envMap)m.needsUpdate=true;m.envMap=tex}};
 scene.traverse(set);carProtos.forEach(c=>c.traverse(set))}
