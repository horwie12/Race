// Planar reflections: the scene drawn once more from under the road
const REF={tex:{value:null},matrix:{value:new T.Matrix4()},wet:{value:0},on:{value:0},target:null,cam:null,hide:[]};
function reflective(m,strength){
 m.onBeforeCompile=function(s){T.Material.prototype.onBeforeCompile.call(this,s);
  Object.assign(s.uniforms,{uRef:REF.tex,uRefM:REF.matrix,uWet:{value:strength},uRefOn:REF.on,uTime:U.uTime});
  s.vertexShader='varying vec3 vRW;varying vec2 vRP;\n'+s.vertexShader.replace('gl_Position=projectionMatrix*mvPosition;','gl_Position=projectionMatrix*mvPosition;vRW=wp.xyz;\n#ifdef USE_INSTANCING\nvRP=(modelMatrix*instanceMatrix*vec4(transformed,1.0)).xz;\n#else\nvRP=(modelMatrix*vec4(transformed,1.0)).xz;\n#endif\n');
  s.fragmentShader=`varying vec3 vRW;varying vec2 vRP;float puddle=0.;uniform sampler2D uRef;uniform mat4 uRefM;uniform float uWet;uniform float uRefOn;
  float rHash(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.55);}
  float rNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(rHash(i),rHash(i+vec2(1,0)),f.x),mix(rHash(i+vec2(0,1)),rHash(i+vec2(1,1)),f.x),f.y);}
  // rings where raindrops land
  vec2 ripple(vec2 p,float t){vec2 o=vec2(0.);for(int k=0;k<2;k++){vec2 q=p*(1.4+float(k)*.7)+float(k)*7.3,c=floor(q),f=fract(q)-.5;float h=rHash(c),age=fract(t*(.9+h*.5)+h);
    f-=(vec2(rHash(c+3.1),rHash(c+5.7))-.5)*.45;float d=length(f),w=sin((d-age*.55)*38.)*smoothstep(.09,0.,abs(d-age*.55))*(1.-age);o+=f/max(d,.01)*w;}return o;}
  `+s.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
   if(uWet>.9){
    // three octaves decide what is dry stone, what is damp and what holds water
    vec2 q=vRP*vec2(.13,.27);float n=rNoise(q)*.55+rNoise(q*2.7)*.3+rNoise(q*7.1)*.15;
    float damp=smoothstep(.36,.52,n);puddle=smoothstep(.57,.64,n);
    roughnessFactor=mix(mix(.68,.3,damp),.035,puddle);diffuseColor.rgb*=1.-.3*damp-.3*puddle;
   }`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   normal=normalize(mix(normal,normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz),puddle*.95));`).replace('#include <tonemapping_fragment>',`
   if(uRefOn>.5){
    float smoothness=1.-smoothstep(.08,.55,roughnessFactor);
    vec4 rc=uRefM*vec4(vRW.x,0.,vRW.z,1.);
    float away=length(vRW-cameraPosition);
    vec2 bend=normal.xz*.012+(uWet>.9?ripple(vRP,uTime)*.014*smoothstep(34.,6.,away)*(.25+.75*puddle):vec2(0.));
    vec2 uv=rc.xy/rc.w+bend;
    vec3 refl=texture2D(uRef,uv).rgb*.4;
    float spread=(.002+roughnessFactor*.012);
    refl+=(texture2D(uRef,uv+vec2(spread,spread*2.5)).rgb+texture2D(uRef,uv+vec2(-spread,spread*2.5)).rgb+texture2D(uRef,uv+vec2(0.,-spread*3.)).rgb)*.2;
    float fres=.3+.7*pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.);
    gl_FragColor.rgb+=refl*fres*min(uWet,1.)*(.22+smoothness*.95+puddle*.45)*smoothstep(90.,35.,away);
   }
   #include <tonemapping_fragment>`)};
 return m}
function drawReflection(scale){
 if(!REF.cam){REF.cam=new T.PerspectiveCamera()}
 const v=ren.getDrawingBufferSize(new T.Vector2()),w=Math.max(2,v.x*scale|0),h=Math.max(2,v.y*scale|0);
 if(!REF.target||REF.target.width!==w||REF.target.height!==h){REF.target&&REF.target.dispose();REF.target=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType});REF.tex.value=REF.target.texture}
 cam.updateMatrixWorld();
 const c=REF.cam,pos=new T.Vector3().setFromMatrixPosition(cam.matrixWorld),dir=cam.getWorldDirection(new T.Vector3()),up=new T.Vector3(0,1,0).applyQuaternion(cam.quaternion);
 c.position.set(pos.x,-pos.y,pos.z);c.up.set(up.x,-up.y,up.z);c.lookAt(pos.x+dir.x,-pos.y-dir.y,pos.z+dir.z);c.updateMatrixWorld();
 c.projectionMatrix.copy(cam.projectionMatrix);c.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
 REF.matrix.value.set(.5,0,0,.5, 0,.5,0,.5, 0,0,.5,.5, 0,0,0,1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
 const skip=REF.hide.slice();
 // the mirror only needs what is close
 if(mode!=='menu'){for(const s of segs)if(s.position.x-me.x>(GFX.tier==2?140:90))skip.push(s);for(const r of racers)if(r!==me&&(GFX.tier<2||Math.abs(r.x-me.x)>12))skip.push(r.m.root);
  // a car this far off would mirror beyond where reflections fade out
  for(const c of cars)if(c.g.position.x-me.x>(GFX.tier==2?110:75))skip.push(c.g)}
 REF.on.value=0;const shown=skip.map(o=>o.visible);for(const o of skip)o.visible=false;
 ren.shadowMap.autoUpdate=false;ren.setRenderTarget(REF.target);ren.clear();ren.render(scene,c);ren.setRenderTarget(null);ren.shadowMap.autoUpdate=true;
 skip.forEach((o,i)=>o.visible=shown[i]);REF.on.value=1}
