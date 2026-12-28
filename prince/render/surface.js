// Bounce-light occlusion and snow that settles on whatever faces the sky
U.uSnow={value:0};
T.ShaderChunk.fog_pars_fragment+=`
#ifdef USE_FOG
uniform float uX;uniform float uC;uniform float uH;uniform float uSnow;
// position on the road before the bend is applied: x = height, y = distance across
vec2 roadPos(){float d=max(vFogW.x-uX,0.);return vec2(vFogW.y-uH*d*d,vFogW.z-uC*d*d);}
#endif`;
T.ShaderChunk.emissivemap_fragment+=`
#if defined(STANDARD) && defined(USE_FOG)
 if(uSnow>0.){vec3 wn=inverseTransformDirection(normal,viewMatrix);vec2 rp=roadPos();
  float grain=mNoise(vFogW.xz*1.7)*.6+mNoise(vFogW.xz*7.)*.4;
  float road=step(abs(rp.y),7.45)*step(rp.x,.06);
  float m=step(7.45,abs(rp.y))*smoothstep(.3,.75,wn.y+(grain-.5)*.7);
  // on the road it gathers between the wheel tracks and along the edges
  float lane=abs(mod(rp.y,3.5)-1.75);float tracks=smoothstep(.12,.34,abs(lane-.7));
  m+=road*clamp(tracks*smoothstep(.42,.72,grain+mNoise(vFogW.xz*.21)*.35-.1)+smoothstep(5.8,7.2,abs(rp.y)),0.,.92);
  m=clamp(m*uSnow,0.,1.);
  vec3 snow=vec3(.78,.83,.92)*(.9+.16*grain)+step(.985,mNoise(vFogW.xz*23.))*.5;
  diffuseColor.rgb=mix(diffuseColor.rgb,snow,m);roughnessFactor=mix(roughnessFactor,.72,m);metalnessFactor*=1.-m;}
#endif`;
T.ShaderChunk.aomap_fragment+=`
#if defined(STANDARD) && defined(USE_FOG)
 {vec3 wn=inverseTransformDirection(normal,viewMatrix);float ao=mix(.55,1.,clamp(max(smoothstep(0.,2.4,roadPos().x),wn.y),0.,1.));
  reflectedLight.indirectDiffuse*=ao;reflectedLight.indirectSpecular*=mix(1.,ao,.5);}
#endif`;
// soft contact shadow under bikes and cars
let blobM=null;
function contact(parent,len,wid){
 if(!blobM)blobM=new T.MeshBasicMaterial({map:canvas(64,64,g=>{const r=g.createRadialGradient(32,32,2,32,32,32);r.addColorStop(0,'rgba(0,0,0,.75)');r.addColorStop(.6,'rgba(0,0,0,.4)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,64,64)}),transparent:true,depthWrite:false});
 const m=new T.Mesh(new T.PlaneGeometry(len,wid),blobM);m.rotation.x=-1.5708;m.position.y=.025;m.renderOrder=1;parent.add(m);return m}
