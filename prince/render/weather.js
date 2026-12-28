// Rain: falling streaks, wet roads and the sound of it
let weather=0,rain=null,rainGain=null; // 0 auto, 1 rain, 2 clear
try{weather=+localStorage.getItem('weather')||0}catch(e){}
const isWet=tr=>!tr.snow&&tr.id!=='desert'&&(weather===1||(weather===0&&(tr.id==='city'||tr.id==='highway')));
const mixHex=(a,b,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.substr(i,2),16)*(1-k)+parseInt(b.substr(i,2),16)*k).toString(16).padStart(2,'0')).join('');
function setRain(on){
 GFX.rain.value=on?1:0;rain=null;if(!on||!GFX.on)return;
 const n=1600,p=new Float32Array(n*6),tip=new Float32Array(n*2);
 for(let i=0;i<n;i++){const x=rnd(-12,42),y=rnd(0,14),z=rnd(-15,15);p.set([x,y,z,x,y,z],i*6);tip.set([0,1],i*2)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('tip',new T.BufferAttribute(tip,1));
 rain=new T.LineSegments(g,new T.ShaderMaterial({uniforms:{uTime:U.uTime,at:{value:new T.Vector3()}},transparent:true,depthWrite:false,
  vertexShader:'attribute float tip;uniform float uTime;uniform vec3 at;varying float a;void main(){vec3 q=position;q.y=mod(q.y-uTime*21.,14.)+tip*.7;q.x-=tip*.16;q+=at;a=.5*(1.-tip*.8);gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}',
  fragmentShader:'varying float a;void main(){gl_FragColor=vec4(.62,.72,.9,a);}'}));
 rain.frustumCulled=false;scene.add(rain);REF.hide.push(rain)}
function rainSound(){
 if(!ac)return;
 if(!rainGain){const b=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const s=ac.createBufferSource();s.buffer=b;s.loop=true;const f=ac.createBiquadFilter();f.type='highpass';f.frequency.value=1400;rainGain=ac.createGain();rainGain.gain.value=0;s.connect(f);f.connect(rainGain);rainGain.connect(ac.destination);s.start()}
 rainGain.gain.value=mode==='race'&&GFX.rain.value?.028:0}
function weatherStep(t){U.uTime.value=(t/1000)%3600;if(rain)rain.material.uniforms.at.value.set(mode==='menu'?-10:cam.position.x,0,mode==='menu'?0:cam.position.z);rainSound()}
function makeGround(tr,wet){
 for(const m of[groundMat,roadMat])if(m)for(const t of[m.map,m.normalMap,m.roughnessMap])t&&t.dispose&&t.dispose();
 const g=groundMaps(tr,wet),r=roadMaps(tr,wet);
 groundMat=new T.MeshStandardMaterial({map:g.map,normalMap:g.normal,roughness:wet?.7:1});
 roadMat=new T.MeshStandardMaterial({map:r.map,normalMap:r.normal,roughnessMap:r.roughness,roughness:1,metalness:wet?.15:0,envMap,envMapIntensity:wet?.55:.3});
 reflective(roadMat,wet?1:.001);REF.wet.value=wet?1:0;REF.hide.push(roadMat)}
