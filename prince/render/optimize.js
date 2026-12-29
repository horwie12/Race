// Draws the same picture with far fewer calls
// ---------- plain materials share one shader: colour, shine and glow travel with each vertex
const bakedM=new Map();
let heroBake=false; // set while a rider and motorcycle are being joined
U.uFill={value:0};
function bakeable(m){return m.isMeshStandardMaterial&&!m.isMeshPhysicalMaterial&&!m.map&&!m.normalMap&&!m.emissiveMap&&!m.alphaMap&&!m.aoMap&&!m.transparent&&!m.alphaTest&&!m.vertexColors&&m.depthWrite&&!Object.prototype.hasOwnProperty.call(m,'onBeforeCompile')}
function bakedFor(m){
 // only things a vertex cannot carry keep materials apart
 // out on the road a racer is too small to show weave or brushing, so those shapes join too
 const far=heroBake=='race',bump=far?null:m.bumpMap,brush=far?null:m.roughnessMap,shine=far?1:m.envMapIntensity;
 const id=t=>t?t.uuid:'-',key=[id(bump),bump?m.bumpScale:0,id(brush),id(m.envMap),shine,m.side,m.flatShading,heroBake].join('|');
 let b=bakedM.get(key);if(b)return b;
 b=new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:1,envMap:m.envMap,envMapIntensity:shine,bumpMap:bump,bumpScale:m.bumpScale,roughnessMap:brush,side:m.side,flatShading:m.flatShading});
 b.onBeforeCompile=function(s){T.Material.prototype.onBeforeCompile.call(this,s);
  s.vertexShader='attribute vec2 bakeMR;attribute vec3 bakeGlow;varying vec2 vMR;varying vec3 vGlow;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvMR=bakeMR;vGlow=bakeGlow*4.;');
  s.fragmentShader='varying vec2 vMR;varying vec3 vGlow;\n'+s.fragmentShader.replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor*=vMR.x;roughnessFactor*=vMR.y;').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vGlow;\n#include <emissivemap_fragment>')};
 if(heroBake){const plain=b.onBeforeCompile,hero=function(s){plain.call(this,s);s.uniforms.uFill=U.uFill;
   s.fragmentShader='uniform float uFill;\n'+s.fragmentShader.replace('#include <lights_fragment_begin>','totalEmissiveRadiance+=diffuseColor.rgb*uFill+vec3(.55,.66,.85)*uFill*1.1*pow(1.-abs(dot(normal,normalize(vViewPosition))),2.2)+vec3(.012,.015,.022)*step(.001,uFill);\n#include <lights_fragment_begin>')};
  b.onBeforeCompile=hero;b.customProgramCacheKey=()=>'hero'}
 bakedM.set(key,b);return b}
// writes each part's own colour and shine into the joined shape
function bakeInto(out,parts){
 let n=0;for(const[g]of parts)n+=g.attributes.position.count;
 const color=new Uint16Array(n*3),mr=new Uint8Array(n*2),glow=new Uint8Array(n*3);let at=0;
 for(const[g,m]of parts){const c=m.color,e=m.emissive,k=m.emissiveIntensity/4;
  const C=[c.r*65535,c.g*65535,c.b*65535],M=[m.metalness*255,Math.min(1,m.roughness*(heroBake=='race'&&m.roughnessMap?.76:1))*255],G=[e.r*k*255,e.g*k*255,e.b*k*255].map(v=>Math.round(Math.min(255,v)));
  for(let i=g.attributes.position.count;i--;at++){color[at*3]=C[0];color[at*3+1]=C[1];color[at*3+2]=C[2];mr[at*2]=M[0];mr[at*2+1]=M[1];glow[at*3]=G[0];glow[at*3+1]=G[1];glow[at*3+2]=G[2]}}
 out.setAttribute('color',new T.BufferAttribute(color,3,true));out.setAttribute('bakeMR',new T.BufferAttribute(mr,2,true));out.setAttribute('bakeGlow',new T.BufferAttribute(glow,3,true))}
// ---------- the distant mountains and skyline become a single shape
function mergeFar(group){
 group.updateMatrixWorld(true);const parts=[];
 group.traverse(o=>{if(!o.isMesh)return;const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrixWorld);parts.push([g,o.material]);o.geometry.dispose()});
 let n=0;for(const[g]of parts)n+=g.attributes.position.count;
 const pos=new Float32Array(n*3),color=new Float32Array(n*3);let at=0;
 for(const[g,m]of parts){const p=g.attributes.position,own=m.vertexColors&&g.attributes.color,c=m.color||{};pos.set(p.array.subarray(0,p.count*3),at*3);
  if(own)color.set(g.attributes.color.array.subarray(0,p.count*3),at*3);else for(let i=0;i<p.count;i++){color[(at+i)*3]=c.r||0;color[(at+i)*3+1]=c.g||0;color[(at+i)*3+2]=c.b||0}
  at+=p.count;g.dispose()}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('color',new T.BufferAttribute(color,3));
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,fog:false}));mesh.frustumCulled=false;return mesh}
// ---------- ground and road: one instanced draw each, however many stretches there are
let strips=[];
function makeStrips(){
 const ground=new T.PlaneGeometry(90,SEG,30,12);ground.rotateZ(1.5708);ground.rotateX(-1.5708);ground.translate(SEG/2,-.06,0);
 const road=new T.PlaneGeometry(SEG,15,24,1);road.rotateX(-1.5708);road.translate(SEG/2,0,0);
 strips=[[ground,groundMat],[road,roadMat]].map(([g,m])=>{const s=new T.InstancedMesh(g,m,NSEG);s.receiveShadow=true;s.frustumCulled=false;scene.add(s);return s});
 moveStrips()}
function moveStrips(){const m=new T.Matrix4();for(const s of strips){segs.forEach((g,i)=>s.setMatrixAt(i,m.makeTranslation(g.position.x,0,0)));s.instanceMatrix.needsUpdate=true}}
