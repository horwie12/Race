// Shared shapes and materials
const V=(x,y,z=0)=>new T.Vector3(x,y,z),col=h=>new T.Color(h).convertSRGBToLinear();
const rnd=(a,b)=>a+Math.random()*(b-a);
// studio reflections
const es=new T.Scene();es.background=new T.Color(.25,.28,.36);
for(const[p,c,s]of[[[0,6,0],3,6],[[6,2,3],1.6,3],[[-6,3,-2],1,4],[[0,1,7],.8,3]]){const m=new T.Mesh(new T.SphereGeometry(s/2,16,12),new T.MeshBasicMaterial({color:new T.Color(c,c,c)}));m.position.set(...p);es.add(m)}
const envMap=new T.PMREMGenerator(ren).fromScene(es,.04).texture;
function noise(base,n,spread,size=256){const c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d');g.fillStyle=base;g.fillRect(0,0,size,size);
 for(let i=0;i<n;i++){const v=Math.random()<.5?0:255;g.fillStyle=`rgba(${v},${v},${v},${Math.random()*spread})`;g.fillRect(rnd(0,size),rnd(0,size),rnd(1,3),rnd(1,3))}
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.encoding=T.sRGBEncoding;return t}
const weave=noise('#808080',9000,.6);weave.repeat.set(3,3);
const matCache=new Map();const mat=(c,o={})=>{const k=c+JSON.stringify(Object.entries(o).map(([n,v])=>[n,v&&v.isTexture?v.uuid:v&&v.isColor?v.getHexString():v]));let m=matCache.get(k);if(!m){m=new T.MeshStandardMaterial({color:col(c),roughness:.6,metalness:0,envMap,...o});matCache.set(k,m)}return m};
const metal=(c,r=.28)=>mat(c,{metalness:.95,roughness:Math.min(1,r*1.35),roughnessMap:brushed});
const cloth=c=>mat(c,{roughness:.85,bumpMap:weave,bumpScale:.012,envMapIntensity:.5});
const glowM=c=>mat(c,{emissive:col(c),emissiveIntensity:2.6});
// fewer faces for models seen from the race camera (1 in the showroom)
let detail=1;
const few=(n,min)=>Math.max(min,Math.round(n*detail));
const sphereG=(r,w=8,h=6,...a)=>new T.SphereGeometry(r,few(w,7),few(h,5),...a);
const torusG=(r,t,a=8,b=6,...c)=>new T.TorusGeometry(r,t,few(a,4),few(b,10),...c);
const cylG=(a,b,h,n=8,...c)=>new T.CylinderGeometry(a,b,h,few(n,6),...c);
function add(g,geo,m,p,r,s){const o=new T.Mesh(geo,m);if(p)o.position.copy(p);if(r)o.rotation.set(...r);if(s)o.scale.set(...s);o.castShadow=o.receiveShadow=true;g.add(o);return o}
const ball=(g,p,r,m,s)=>add(g,sphereG(r,20,14),m,p,null,s);
const box=(g,p,w,h,d,m,r)=>add(g,new T.BoxGeometry(w,h,d),m,p,r);
const UP=V(0,1,0);
function place(o,a,b){const d=b.clone().sub(a),l=d.length();o.position.copy(a).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(UP,d.normalize());o.scale.y=l;return o}
const rod=(g,a,b,r1,m,r2=r1)=>place(add(g,cylG(r2,r1,1,18),m),a,b);
const tube=(g,pts,r,m)=>add(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts),few(36,12),r,few(10,5)),m);
