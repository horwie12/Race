// Cars, trucks and buses
// ---------- traffic
// soft light: a flare around a lamp, or its smear on the road
const flare=canvas(64,64,g=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.25,'rgba(255,255,255,.45)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64)});
const lightM={};const lightMat=(c,opacity)=>lightM[c+opacity]||(lightM[c+opacity]=new T.MeshBasicMaterial({map:flare,color:col(c),transparent:true,opacity,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));
const paintM={};const carPaint=c=>paintM[c]||(paintM[c]=new T.MeshPhysicalMaterial({color:col(c),metalness:.55,roughness:.36,clearcoat:1,clearcoatRoughness:.07,envMap,envMapIntensity:1.25}));
function makeCar(type,color){const g=new T.Group(),paint=carPaint(color),
  glass=mat('#1b2c40',{metalness:.85,roughness:.05,transparent:true,opacity:.72,depthWrite:false}),
  tyre=mat('#0d0d0f',{roughness:.9}),rim=metal('#c4c9d1'),dark=mat('#17191e',{roughness:.75}),trim=rim,seat=dark;
 const L={sedan:4.2,suv:4.3,truck:7,bus:8.5}[type],W=type=='truck'||type=='bus'?2.3:1.95,h=L/2,big=type=='truck'||type=='bus';
 const axles=big?[-h+1.1,-h+2.3,h-1.2]:[-h+.8,h-.8],R=.42;
 // a side outline pushed across the car with chamfered edges; "arches" cuts the wheel wells out of its lower edge
 const toward=(a,b,d)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,k=Math.min(d,l*.45)/l;return[a[0]+dx*k,a[1]+dy*k]};
 const side=(pts,w,m,bev,arches)=>{const s=new T.Shape(),round=bev>.08?.26:.16;s.moveTo(...toward(pts[0],pts[1],round));
   if(arches){const y=pts[0][1],spots=arches.filter(x=>x>pts[0][0]&&x<pts[1][0]);for(const x of spots){s.lineTo(x-.52,y);s.absarc(x,y,.52,Math.PI,0,true)}}
   // every corner of the outline is rounded off
   for(let i=1;i<=pts.length;i++){const p=pts[i%pts.length];s.lineTo(...toward(p,pts[i-1],round));s.quadraticCurveTo(...p,...toward(p,pts[(i+1)%pts.length],round))}
   const geo=new T.ExtrudeGeometry(s,{depth:w-bev*2,bevelEnabled:true,bevelSize:bev,bevelThickness:bev,bevelSegments:4,curveSegments:5});geo.translate(0,0,-(w-bev*2)/2);return add(g,geo,m)};
 const both=f=>{for(const s of[-1,1])f(s)};
 const person=(x,y,z)=>{box(g,V(x-.06,y,z),.14,.42,.4,seat);ball(g,V(x,y+.34,z),.13,seat)};
 if(type=='sedan'){side([[-h,.4],[h,.4],[h,.72],[h-.25,.84],[h-1.15,.98],[-h+.55,1.02],[-h,.92]],W,paint,.1,axles);
  person(.15,1.16,.4);person(-.55,1.14,-.4);box(g,V(.62,1.08,0),.3,.12,1.4,dark);
  side([[-1.25,1.02],[.98,1.02],[.34,1.53],[-.72,1.57]],W-.24,glass,.05);side([[-.8,1.54],[.36,1.5],[.22,1.62],[-.7,1.65]],W-.2,paint,.04);
  both(s=>{for(const[a,b]of[[[-1.2,1.02],[-.74,1.56]],[[-.2,1.02],[-.22,1.56]],[[.94,1.02],[.33,1.52]]])rod(g,V(a[0],a[1],s*(W/2-.12)),V(b[0],b[1],s*(W/2-.12)),.035,paint)})}
 if(type=='suv'){side([[-h,.45],[h,.45],[h,.88],[h-.2,.98],[h-1.05,1.13],[-h,1.16]],W,paint,.12,axles);
  person(.2,1.32,.4);person(.2,1.32,-.4);person(-.8,1.32,0);
  side([[-h+.15,1.16],[.98,1.16],[.42,1.86],[-h+.3,1.86]],W-.2,glass,.06);side([[-h+.2,1.84],[.47,1.84],[.3,1.98],[-h+.35,1.98]],W-.14,paint,.05);
  both(s=>{for(const x of[-h+.24,-.45,.35])rod(g,V(x,1.16,s*(W/2-.1)),V(x>0?.42:x,1.86,s*(W/2-.1)),.04,paint);
   rod(g,V(-h+.5,2.1,s*.7),V(.15,2.1,s*.7),.03,trim);for(const x of[-h+.55,.1])rod(g,V(x,1.96,s*.7),V(x,2.1,s*.7),.025,trim)});
  for(const x of[-1.3,-.7,-.1])box(g,V(x,2.1,0),.06,.04,1.4,trim)}
 if(type=='truck'){side([[1.3,.55],[h,.55],[h,1.9],[h-.5,2.62],[1.3,2.62]],W,paint,.12,axles);
  person(h-.75,1.95,.5);side([[h-.86,1.74],[h-.02,1.76],[h-.48,2.44],[h-.86,2.44]],W+.04,glass,.03);
  box(g,V(-1.15,2.05),4.6,2.4,W+.1,mat('#e8eaee',{roughness:.45,metalness:.2}));
  for(let x=-3.4;x<1.1;x+=.5)both(s=>box(g,V(x,.9,s*(W/2+.06)),.04,.12,.03,trim));
  both(s=>add(g,new T.PlaneGeometry(4.2,1.6),ad('board',2.6),V(-1.15,2.05,s*(W/2+.065)),[0,s>0?0:3.1416,0]));
  box(g,V(0,.72),L-.6,.22,1.2,dark);box(g,V(h-1.9,.72,0),1,.5,W-.3,trim);
  rod(g,V(1.18,.8,W/2-.25),V(1.18,3.45,W/2-.25),.09,trim);
  for(let z=-.8;z<=.8;z+=.4)ball(g,V(h-.6,2.66,z),.05,glowM('#ffb020'))}
 if(type=='bus'){side([[-h,.55],[h,.55],[h,2.2],[h-.35,2.96],[-h,2.96]],W,paint,.16,axles);
  box(g,V(-.2,2.12),L-1,.8,W+.05,dark);
  for(let x=-h+1.3;x<h-1.4;x+=1.1)person(x,2.0,x%2>0?.6:-.6);
  box(g,V(-.2,2.14),L-1.1,.72,W+.09,glass);box(g,V(h+.02,2.02,0),.06,1.1,W-.34,glass);
  for(let x=-h+1;x<h-.6;x+=1.1)box(g,V(x,2.12),.09,.82,W+.12,paint);
  box(g,V(-h-.02,2.2,0),.05,.8,W-.4,glass);box(g,V(-h-.015,1.3,0),.04,.5,W-.9,dark);
  both(s=>{add(g,new T.PlaneGeometry(5,.95),ad('banner',5.3),V(-.3,1.18,s*(W/2+.012)),[0,s>0?0:3.1416,0]);box(g,V(-.1,.76,s*(W/2+.005)),L-.8,.07,.02,trim)});
  for(const x of[-2.2,.4,2.4]){box(g,V(x,3.06,0),1.1,.16,1.2,trim);box(g,V(x,3.16,0),.7,.06,.8,dark)}
  box(g,V(h+.04,2.72,0),.05,.24,1.3,glowM('#ffb020'))}
 // dark liners in the wheel wells, then tyres that stay and rims that turn
 for(const x of axles){box(g,V(x,.66,0),1.02,.4,W-.66,dark);
  const axle=new T.Group();axle.position.set(x,R,0);axle.userData.axle=1;axle.userData.keep=1;g.add(axle);
  both(s=>{const z=s*(W/2-.14);
   add(g,new T.CylinderGeometry(R,R,.28,16,1,true),tyre,V(x,R,z),[1.5708,0,0]);
   add(g,new T.TorusGeometry(R-.07,.07,5,16),tyre,V(x,R,z+s*.11));add(g,new T.CylinderGeometry(R-.12,R-.12,.2,12),dark,V(x,R,z),[1.5708,0,0]);
   add(axle,new T.TorusGeometry(.27,.03,4,16),rim,V(0,0,z+s*.15));add(axle,new T.CylinderGeometry(.08,.08,.08,8),rim,V(0,0,z+s*.14),[1.5708,0,0]);
   for(let i=0;i<5;i++){const a=i*1.2566;box(axle,V(-Math.sin(a)*.15,Math.cos(a)*.15,z+s*.13),.065,.24,.035,rim,[0,0,a])}});
  merge(axle);for(const c of axle.children)c.castShadow=false}
 // lamps in dark housings, with a flare and a smear of light on the wet road
 both(s=>{const z=s*(W/2-.38);
  box(g,V(h+.07,.78,z),.06,.24,.5,dark);box(g,V(h+.11,.79,z),.04,.15,.38,glowM('#fff4cc'));
  box(g,V(-h-.07,.86,z),.06,.22,.46,dark);box(g,V(-h-.11,.87,z),.04,.13,.34,glowM('#ff1f2e'));
  add(g,new T.PlaneGeometry(.9,.6),lightMat('#ffe6b0',.3),V(h+.17,.79,z),[0,1.5708,0]);
  add(g,new T.PlaneGeometry(.8,.5),lightMat('#ff2030',.3),V(-h-.17,.87,z),[0,1.5708,0]);
  // wing mirrors on stalks
  const mx=type=='bus'?h-.25:type=='truck'?h-.8:.95,my=big?2.0:1.14,mz=s*(W/2+.2);
  rod(g,V(mx,my-.06,s*(W/2-.05)),V(mx,my,mz),.025,dark);box(g,V(mx,my+.03,mz),.12,big?.3:.14,.22,paint);box(g,V(mx-.065,my+.03,mz),.02,big?.24:.1,.18,rim)});
 add(g,new T.PlaneGeometry(5.5,1.7),lightMat('#ffe6b0',.3),V(h+2.6,.035,0),[-1.5708,0,0]);
 add(g,new T.PlaneGeometry(3.6,1.8),lightMat('#ff2030',.3),V(-h-1.7,.04,0),[-1.5708,0,0]);
 for(let i=0;i<5;i++)box(g,V(h+.1,.5+i*.05,0),.04,.025,W*.42,rim);
 box(g,V(-h-.11,.66,0),.03,.14,.52,rim);box(g,V(h-.02,.42,0),.22,.18,W+.04,dark);box(g,V(-h+.02,.42,0),.22,.18,W+.04,dark);
 rod(g,V(-h+.5,.34,W*.28),V(-h-.16,.34,W*.28),.07,trim);
 merge(g);
 // only the bodywork needs to throw a shadow
 for(const c of g.children)if(c.material){c.castShadow=c.material===paint;if(c.material.blending===T.AdditiveBlending)c.receiveShadow=false}
 contact(g,L+1,W+.7);g.userData={L,W};return g}
// ---------- shared materials
const carProtos=[['sedan','#c22a2a'],['sedan','#e8e8ec'],['sedan','#1d4fa0'],['suv','#22262c'],['suv','#d9962a'],['suv','#3f8f6a'],['truck','#1f5fb0'],['truck','#b33a22'],['bus','#ffc21a'],['bus','#1c8c7a']].map(a=>makeCar(...a));
// far cars are not drawn, and only close ones need turning wheels
function spinCars(dt){for(const c of cars){const far=c.g.position.x-me.x;c.g.visible=far>-16&&far<(GFX.tier==2?170:130);
 // distant cars drop their turning rims, and only near ones throw shadows
 const near=far<60,shade=far<32;if(c.near!==near||c.shade!==shade){c.near=near;c.shade=shade;for(const o of c.g.children){if(o.userData.axle)o.visible=near;else if(o.isMesh&&o.material.isMeshPhysicalMaterial)o.castShadow=shade}}
 if(far<70&&count<=0&&freeze<=0)for(const o of c.g.children)if(o.userData.axle)o.rotation.z-=Math.abs(c.v||(c.dir>0?17:14))*dt/.42}}
