// Volumetric-style fog: thicker near the ground, drifting, lit by the sun
Object.assign(U,{uTime:{value:0},uMist:{value:.01},uFall:{value:.22},uSunDir:{value:new T.Vector3(.5,.6,.4)},uSunCol:{value:new T.Color(1,1,1)}});
T.ShaderChunk.fog_pars_vertex='#ifdef USE_FOG\nvarying vec3 vFogW;\n#endif';
T.ShaderChunk.fog_vertex='';
T.ShaderChunk.fog_pars_fragment=`#ifdef USE_FOG
uniform vec3 fogColor;uniform float fogNear;uniform float fogFar;varying vec3 vFogW;
uniform float uTime;uniform float uMist;uniform float uFall;uniform vec3 uSunDir;uniform vec3 uSunCol;
float mHash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float mNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mHash(i),mHash(i+vec2(1,0)),f.x),mix(mHash(i+vec2(0,1)),mHash(i+vec2(1,1)),f.x),f.y);}
#endif`;
T.ShaderChunk.fog_fragment=`#ifdef USE_FOG
 {vec3 ray=vFogW-cameraPosition;float dist=length(ray);vec3 dir=ray/max(dist,.001);
  float k=uFall*dir.y; float path=abs(k)<.0005?dist:(1.-exp(-max(k*dist,-20.)))/k;
  float amount=uMist*exp(-uFall*max(cameraPosition.y,0.))*path;
  float wisp=mNoise(vFogW.xz*.055+vec2(uTime*.35,uTime*.12))*.65+mNoise(vFogW.xz*.16-vec2(uTime*.5,0.))*.35;
  amount*=.35+1.3*wisp;
  float f=max(1.-exp(-amount),smoothstep(fogNear,fogFar,dist));
  float sunlit=pow(max(dot(dir,uSunDir),0.),6.);
  vec3 air=mix(fogColor,uSunCol,sunlit*.55);
  gl_FragColor.rgb=mix(gl_FragColor.rgb,air,clamp(f,0.,1.));}
#endif`;
