// Faces and hair: sculpted head, painted skin, eyes, lips, ears, strands of hair and beard
// one entry for each rider, in the order of the rider list
const FACES=[
 {eye:'#6a4cd0',jaw:.86,nose:.85,lip:'#a84a6e',lashes:1,liner:'#3a1850',ears:'hoops',tattoo:1,freckles:40,brow:.7},
 {eye:'#3a2413',jaw:1.14,nose:1.15,lip:'#6e3a30',beard:'full',beardC:'#241a14',age:1,brow:1.3,ears:'ring',tattoo:1,hairy:1},
 {eye:'#2c1a0c',jaw:.9,nose:.95,lip:'#7a2f3c',lashes:1,liner:'#c8952f',ears:'hoops',brow:.85},
 {eye:'#21140c',jaw:1.04,nose:.95,lip:'#a5685a',beard:'goatee',scar:1,brow:1.15,ears:'none',tattoo:1,hairy:1},
 {eye:'#2f7d5a',jaw:.86,nose:.82,lip:'#c4202c',lashes:1,liner:'#22130f',ears:'studs',freckles:160,brow:.75},
 {eye:'#3f86c9',jaw:1.14,nose:1.2,lip:'#9a5a50',beard:'full',beardC:'#dfe8ee',age:1,brow:1.35,browC:'#c8d2da',ears:'none',hairy:1},
 {eye:'#4a2c14',jaw:.95,nose:.92,lip:'#8d4a40',freckles:110,brow:1,ears:'studs',hairy:1},
 {eye:'#5c7a66',jaw:.9,nose:.92,lip:'#9b3348',lashes:1,liner:'#3a2218',age:.5,ears:'drops',freckles:50,brow:.8},
 {eye:'#3b220f',jaw:.86,nose:.88,lip:'#c23a72',lashes:1,liner:'#ff2f92',ears:'hoops',tattoo:1,brow:.8},
 {eye:'#8a1010',jaw:1.1,nose:1.1,lip:'#5a5a62',beard:'stubble',brow:1.2,ears:'none',hairy:1},
 {eye:'#7a5a2a',jaw:.9,nose:.9,lip:'#a2584e',lashes:1,ears:'studs',brow:.85,freckles:30},
 {eye:'#4a2a10',jaw:.88,nose:.92,lip:'#a64a46',lashes:1,liner:'#2a150e',ears:'studs',freckles:90,brow:.9},
 {eye:'#9bd66b',jaw:1,nose:1,lip:'#55534c',brow:1,ears:'none'},
 {eye:'#1e120a',jaw:.83,nose:.8,lip:'#c05a62',lashes:1,liner:'#141018',ears:'studs',brow:.7},
 {eye:'#24140a',jaw:1.08,nose:1.2,lip:'#4d2a24',beard:'full',beardC:'#c9ccd0',age:1,brow:1.2,browC:'#b9bcc2',ears:'none',hairy:1}];
const seedR=s=>()=>{s=(s*16807+11)%2147483647;return s/2147483647};
const mixC=(a,b,k)=>'#'+new T.Color(a).lerp(new T.Color(b),k).getHexString();

// the shape of one head: a direction from its middle gives the point on the skin
function headShape(F){const g=(a,b,w)=>Math.exp(-((a-b)*(a-b))/(w*w));
 return d=>{const n=d.clone().normalize(),low=Math.max(0,-n.y),front=Math.max(0,n.x),az=Math.abs(n.z);
  let x=n.x*.117,y=n.y*.136,z=n.z*.11;
  // the jaw narrows towards a chin, wide or fine by rider
  z*=(1-low*low*(.22-(F.jaw-.8)*.6))*(1+.1*g(n.y,-.55,.28));x*=1-low*low*(n.x<0?.3:0);y*=1-.1*low*low;
  if(n.x>0)x*=1-.07*front*front;
  x+=front*(.014*g(n.y,-.82,.2)*g(n.z,0,.34)          // chin
           +.006*g(n.y,.27,.13)*g(az,.3,.3)            // brow ridge
           -.011*g(n.y,.08,.14)*g(az,.34,.17)          // eye sockets
           +.004*g(n.y,-.52,.1)*g(n.z,0,.25));         // mouth
  z+=Math.sign(n.z)*.005*g(n.y,-.12,.2)*front;          // cheekbones
  return V(x,y,z)}}
// the direction that lands at a height and offset on the face
function faceDir(shape,y,z){const d=V(.1,y,z);for(let i=0;i<8;i++){const p=shape(d),n=d.length();d.y+=(y-p.y)*n/.13;d.z+=(z-p.z)*n/.11;d.x=Math.max(.02,d.x)}return d.normalize()}
const facePoint=(shape,y,z,out=0)=>{const p=shape(faceDir(shape,y,z));p.x+=out;return p};

// ---------- painted skin
const skinCache=new Map();
function skinMaterial(d,F,shape,shade){
 const key=d.name+shade;let m=skinCache.get(key);if(m)return m;
 const W=1024,H=512,r=seedR(D.indexOf(d)*97+13);
 const map=canvas(W,H,g=>{
  const at=(y,z)=>{const n=faceDir(shape,y,z);return[((Math.atan2(n.z,-n.x)+6.283185)%6.283185)/6.283185*W,Math.acos(n.y)/3.14159*H]};
  const soft=(p,rx,ry,c,a)=>{g.save();g.translate(p[0],p[1]);g.scale(rx,ry);const gr=g.createRadialGradient(0,0,0,0,0,1),k=new T.Color(c),rgb=[k.r,k.g,k.b].map(v=>v*255|0);gr.addColorStop(0,`rgba(${rgb},${a})`);gr.addColorStop(1,`rgba(${rgb},0)`);g.fillStyle=gr;g.beginPath();g.arc(0,0,1,0,6.284);g.fill();g.restore()};
  const line=(pts,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();pts.forEach(([y,z],i)=>{const p=at(y,z);i?g.lineTo(...p):g.moveTo(...p)});g.stroke()};
  g.fillStyle=d.skin;g.fillRect(0,0,W,H);
  // pores and uneven colour
  for(let i=0;i<9000;i++){g.fillStyle=`rgba(${r()<.5?'90,30,20':'255,225,200'},${r()*.11})`;g.fillRect(r()*W,r()*H,1+r()*2,1+r()*2)}
  for(const s of[-1,1]){soft(at(-.022,s*.06),48,34,'#c8403a',.15);soft(at(.02,s*.04),34,22,mixC(d.skin,'#3a1420',.6),.4);soft(at(.046,s*.04),36,12,mixC(d.skin,'#2a1008',.6),.3);
   if(F.liner)soft(at(.038,s*.042),30,10,F.liner,.6)}
  soft(at(-.026,0),22,20,'#c8403a',.16);
  // lips
  soft(at(-.066,0),40,14,F.lip,.85);
  for(let i=0;i<(F.freckles||0);i++){const p=at(-.02+(r()-.5)*.05,(r()-.5)*.13);g.fillStyle=`rgba(120,62,35,${.25+r()*.4})`;g.beginPath();g.arc(p[0],p[1],.7+r()*1.5,0,6.284);g.fill()}
  if(F.age){const c=`rgba(70,30,20,${.3*F.age})`;for(const y of[.074,.088])line([[y,-.045],[y+.004,-.015],[y,.015],[y+.003,.045]],1.6,c);
   for(const s of[-1,1]){line([[-.03,s*.024],[-.05,s*.034],[-.07,s*.04]],2.2,c);for(let i=0;i<3;i++)line([[.022-i*.008,s*.07],[.027-i*.013,s*.084]],1.3,c);line([[.004,s*.028],[-.002,s*.046],[.006,s*.062]],1.5,c)}}
  if(F.scar){line([[.08,.028],[.052,.036]],4,mixC(d.skin,'#ffd9d0',.55));line([[.0,.047],[-.035,.058]],4,mixC(d.skin,'#ffd9d0',.55))}
  // shadow of the beard and of cropped hair
  if(F.beard)for(let i=0;i<4200;i++){const y=-.045-r()*.075,z=(r()-.5)*.17;if(y>-.08&&Math.abs(z)<.028)continue;const p=at(y,z);g.fillStyle='rgba(35,22,16,.42)';g.fillRect(p[0],p[1],1.6,1.6)}
  if(shade)for(let i=0;i<14000;i++){const x=r()*W,y=r()*H*.62,phi=x/W*6.283185,th=y/H*3.14159,nx=-Math.cos(phi)*Math.sin(th),ny=Math.cos(th);if(ny<(nx>.2?.66:nx>-.3?.18:-.4))continue;g.fillStyle=shade;g.globalAlpha=.5;g.fillRect(x,y,2,2.5);g.globalAlpha=1}});
 m=new T.MeshStandardMaterial({map,roughness:.56,envMap,envMapIntensity:.4});
 // the same soft rim light as the rest of the rider
 m.onBeforeCompile=function(s){T.Material.prototype.onBeforeCompile.call(this,s);s.uniforms.uFill=U.uFill;
  s.fragmentShader='uniform float uFill;\n'+s.fragmentShader.replace('#include <lights_fragment_begin>','totalEmissiveRadiance+=diffuseColor.rgb*uFill+vec3(.55,.66,.85)*uFill*1.1*pow(1.-abs(dot(normal,normalize(vViewPosition))),2.2);\n#include <lights_fragment_begin>')};
 m.customProgramCacheKey=()=>'skin';skinCache.set(key,m);return m}

// ---------- shapes swept along a line
// a tube whose thickness follows rad(t), t from 0 to 1
function sweep(g,pts,rad,m,seg=12,sides=8){
 const c=new T.CatmullRomCurve3(pts),n=few(seg*(detail<1?.7:1),4),s=few(sides*(detail<1?.7:1),3),fr=c.computeFrenetFrames(n,false),pos=[],nor=[],uv=[],idx=[];
 for(let i=0;i<=n;i++){const t=i/n,p=c.getPointAt(t),w=rad(t);for(let k=0;k<=s;k++){const a=k/s*6.283185,d=fr.normals[i].clone().multiplyScalar(Math.cos(a)).addScaledVector(fr.binormals[i],Math.sin(a));
   pos.push(p.x+d.x*w,p.y+d.y*w,p.z+d.z*w);nor.push(d.x,d.y,d.z);uv.push(t,k/s)}}
 for(let i=0;i<n;i++)for(let k=0;k<s;k++){const a=i*(s+1)+k,b=a+s+1;idx.push(a,a+1,b,b,a+1,b+1)}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new T.Float32BufferAttribute(nor,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);
 return add(g,geo,m)}
// many fine tapered ribbons joined into one shape: hair, beard, brows, lashes, body hair
function strandBag(){const pos=[],nor=[],uv=[];
 return{add(pts,w,out){for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],side=out.clone().cross(b.clone().sub(a)).normalize(),wa=w*(1-i/pts.length*.9),wb=w*(1-(i+1)/pts.length*.9);
     const q=[a.clone().addScaledVector(side,wa),a.clone().addScaledVector(side,-wa),b.clone().addScaledVector(side,wb),b.clone().addScaledVector(side,-wb)];
     for(const k of[0,1,2,2,1,3]){pos.push(q[k].x,q[k].y,q[k].z);nor.push(out.x,out.y,out.z);uv.push(0,0)}}},
  mesh(g,m){if(!pos.length)return;const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new T.Float32BufferAttribute(nor,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   const o=add(g,geo,m);o.castShadow=false;return o}}}
const hairMats=c=>[mixC(c,'#000000',.28),c,mixC(c,'#ffffff',.17)].map(k=>mat(k,{roughness:.55,side:T.DoubleSide,envMapIntensity:.25}));
const threeBags=()=>{const b=[strandBag(),strandBag(),strandBag()];return{pick:r=>b[r()*3|0],mesh:(g,c)=>hairMats(c).forEach((m,i)=>b[i].mesh(g,m))}};

// hair growing from the scalp. o: n strands, len, lift, flow(dir) the way it is combed, curl, width, where(dir)
function growHair(hd,shape,c,o,r){
 const bags=threeBags(),far=detail<1,n=Math.round(o.n*(far?.2:1)),w=(o.w||.0016)*(far?2.8:1),steps=far?3:5;
 for(let i=0,made=0;i<n*5&&made<n;i++){
  const y=r()*1.7-.7,a=r()*6.283185,s=Math.sqrt(1-Math.min(1,y*y)),d=V(Math.cos(a)*s,y,Math.sin(a)*s);
  if(!(o.where||scalp)(d))continue;made++;
  const len=o.len*(.7+r()*.6),flow=o.flow(d).normalize(),pts=[];let dir=d.clone(),lift=0;
  const curl=o.curl||0,ph=r()*6.283;
  for(let k=0;k<=steps;k++){const t=k/steps,p=shape(dir).multiplyScalar(1.012+lift);
   if(curl){p.x+=Math.sin(t*14+ph)*curl*t;p.z+=Math.cos(t*14+ph)*curl*t}
   pts.push(p);const q=shape(dir);
   dir=q.addScaledVector(flow,len/steps).divide(V(.117,.136,.11)).normalize();lift+=(o.lift||0)/steps*(1.35-t)*(1+(r()-.5)*.6)}
  bags.pick(r).add(pts,w,d)}
 bags.mesh(hd,c)}
// where hair grows: high on the forehead, down to the ears at the sides, to the nape behind
const scalp=d=>d.y>(d.x>.55?.66:d.x>.2?.5:d.x>-.35?.2:-.38);

// ---------- the face
function buildHead(hd,d,o){
 const i=D.indexOf(d),F=FACES[i],shape=headShape(F),r=seedR(i*131+7),far=detail<1;
 const skinFlat=mat(d.skin,{roughness:.55,envMapIntensity:.4}),brows=F.browC||(d.hs==='bald'?'#1b120c':d.hs==='hood'||d.hs==='fila'?'#b9bcc2':mixC(d.hair,'#120a06',d.gold?0:.35));
 if(o.covered){add(hd,sphereG(.112,32,24),skinFlat,null,null,[1,1.15,.95]);return{shape,F}}
 // skull, cheeks and jaw as one sculpted skin
 const geo=new T.SphereGeometry(1,few(72,28),few(56,22)),p=geo.attributes.position;
 for(let k=0;k<p.count;k++){const q=shape(V(p.getX(k),p.getY(k),p.getZ(k)));p.setXYZ(k,q.x,q.y,q.z)}
 geo.computeVertexNormals();
 add(hd,geo,skinMaterial(d,F,shape,o.stubble?mixC(d.hair,'#000000',.3):''));
 const white=mat('#f4f0e9',{roughness:.14,envMapIntensity:.8}),iris=mat(F.eye,{roughness:.08,envMapIntensity:1}),ink=mat('#0a0605',{roughness:.05}),glint=mat('#ffffff',{emissive:col('#ffffff'),emissiveIntensity:.9}),lid=mat(mixC(d.skin,F.liner||'#3a1c14',F.liner?.16:.07),{roughness:.5,envMapIntensity:.4,side:T.DoubleSide});
 const lashC=mat('#120a07',{roughness:.6}),bag=threeBags();
 for(const s of[-1,1]){
  const at=facePoint(shape,.012,s*.04);const E=V(at.x-.0125,at.y,at.z),R=.0205;
  ball(hd,E,R,white);
  ball(hd,V(E.x+R*.83,E.y-.0005,E.z-s*.0012),.0105,iris,[.45,1,1]);
  ball(hd,V(E.x+R*.99,E.y-.0005,E.z-s*.0014),.0052,ink,[.35,1,1]);
  ball(hd,V(E.x+R*1.03,E.y+.0045,E.z+.0035),.0022,glint,[.5,1,1]);
  // upper and lower lids wrap the eyeball
  add(hd,sphereG(R*1.1,28,14,0,6.283185,0,1.15),lid,E,[0,0,-.33]);
  add(hd,sphereG(R*1.08,28,10,0,6.283185,2.3,.84),lid,E,[0,0,.12]);
  const rim=(up,drop)=>[-1,-.5,0,.5,1].map(t=>{const z=t*.0188,yy=up*(1-t*t*.8)+drop;return V(E.x+Math.sqrt(Math.max(0,R*R*1.21-z*z-yy*yy)),E.y+yy,E.z+z)});
  const top=rim(.0085,.0002);if(!far)sweep(hd,top,t=>.0012*Math.sin(t*3.14)+.0005,lashC,14,5);
  if(F.lashes&&!far)for(let k=0;k<22;k++){const t=r(),c=new T.CatmullRomCurve3(top).getPoint(t),out=V(.8,.55,(t-.5)*.8).normalize();bag.pick(r).add([c,c.clone().addScaledVector(out,.0055),c.clone().addScaledVector(out,.009).add(V(0,.0032,0))],.0006,V(1,0,0))}
  // eyebrows, hair by hair
  const nb=far?26:130;for(let k=0;k<nb;k++){const t=r(),z=s*(.012+t*.062),y=.052+Math.sin(t*2.5)*.011-t*t*.004+(r()-.5)*.0085*F.brow*(1-t*.5),a=facePoint(shape,y,z,.002),b=facePoint(shape,y+.004-t*.006,z+s*.011,.003);
   bag.pick(r).add([a,a.clone().lerp(b,.5).add(V(.0022,0,0)),b],(far?.0022:.0009)*Math.sqrt(F.brow),V(1,0,0))}}
 bag.mesh(hd,brows);
 // nose: bridge, tip, wings and nostrils
 const nz=F.nose,tip=facePoint(shape,-.025,0,.017*nz);
 sweep(hd,[facePoint(shape,.026,0,-.006),facePoint(shape,.004,0,.005*nz),tip.clone().add(V(-.003,.004,0))],t=>(.0038+t*.0058)*nz,skinFlat,14,12);
 ball(hd,tip,.0125*nz,mat(mixC(d.skin,'#c8403a',.14),{roughness:.5,envMapIntensity:.4}),[1,.9,1.05]);
 for(const s of[-1,1]){const w=facePoint(shape,-.03,s*.0145*nz,.004);ball(hd,w,.0085*nz,skinFlat,[1,.85,1.05]);ball(hd,V(tip.x-.006,tip.y-.0095*nz,s*.0068*nz),.0032*nz,mat(mixC(d.skin,'#100402',.75),{roughness:.9}),[1.2,.45,1])}
 // lips
 const lip=mat(F.lip,{roughness:.32,envMapIntensity:.7}),mouth=(y,bow,out)=>[-1,-.6,-.25,0,.25,.6,1].map(t=>facePoint(shape,y+(Math.abs(t)<.3&&bow?-bow*(1-Math.abs(t)/.3):0)+t*t*.004,t*.027,out*(1-t*t*.7)));
 sweep(hd,mouth(-.0605,.0022,.0028),t=>.0006+.0034*Math.sin(t*3.14),lip,20,10);
 sweep(hd,mouth(-.0712,0,.0022),t=>.0006+.0047*Math.sin(t*3.14),lip,20,10);
 sweep(hd,mouth(-.0657,0,.0035),t=>.0009,mat(mixC(F.lip,'#100306',.65),{roughness:.6}),20,5);
 // ears with rim, hollow and lobe, and what hangs from them
 const gold=metal('#e0b04a',.2),steel=metal('#d7dbe2',.2);
 for(const s of[-1,1]){const E=V(-.008,.004,s*.11);
  if(far){ball(hd,E,.027,skinFlat,[.82,1.22,.35]);continue}
  const ear=new T.Group();ear.position.copy(E);ear.rotation.set(0,-s*.42,.14);hd.add(ear);
  ball(ear,V(0,.002,0),.027,skinFlat,[.82,1.22,.3]);add(ear,torusG(.0215,.0055,10,28),skinFlat,V(0,.006,s*.008),null,[.84,1.2,1]);
  ball(ear,V(.002,.003,s*.0085),.012,mat(mixC(d.skin,'#7a241c',.42),{roughness:.6}),[.8,1.2,.3]);ball(ear,V(.012,-.001,s*.009),.006,skinFlat);ball(ear,V(.004,-.028,s*.003),.0095,skinFlat,[1,1,.7]);
  const lobe=V(.004,-.033,s*.006);
  if(F.ears==='hoops'){add(ear,torusG(.016,.0023,8,24),d.gold||i===8?gold:steel,lobe.clone().add(V(0,-.013,0)));if(i===0)for(let k=0;k<2;k++)add(ear,torusG(.0065,.0016,6,16),steel,V(-.017,.012+k*.016,s*.008))}
  if(F.ears==='studs'){ball(ear,lobe.clone().add(V(0,0,s*.006)),.0045,i===4?mat('#eee9dc',{roughness:.2}):metal('#f4f6fa',.05))}
  if(F.ears==='drops'){rod(ear,lobe,lobe.clone().add(V(0,-.022,0)),.0012,gold);ball(ear,lobe.clone().add(V(0,-.028,0)),.007,metal('#b98a3c',.1),[1,1.4,1])}
  if(F.ears==='ring'&&s>0)add(ear,torusG(.011,.0028,8,20),gold,lobe.clone().add(V(0,-.007,0)))}
 // nose ring for some
 if(!far&&(i===0||i===8))add(hd,torusG(.0058,.0011,6,16),steel,V(tip.x-.003,tip.y-.009,.0105),[0,1.2,0]);
 // beard and moustache
 if(F.beard){const bc=F.beardC||(d.hair),hb=threeBags(),full=F.beard==='full',goat=F.beard==='goatee',stub=F.beard==='stubble';
  const count=Math.round((full?2600:goat?700:900)*(far?.18:1)),w=(stub?.0007:.0013)*(far?3:1);
  for(let k=0,made=0;k<count*4&&made<count;k++){const y=-.038-r()*.095,z=(r()-.5)*(goat?.07:.2);
   if(y>-.084&&Math.abs(z)<.031)continue;if(y>-.055&&Math.abs(z)<.05)continue;if(goat&&y>-.084)continue;made++;
   const a=facePoint(shape,y,z),out=a.clone().normalize(),len=stub?.004:(full?.018+Math.max(0,-y-.07)*.75:.022)*(.6+r()*.8);
   const b=a.clone().addScaledVector(out,len*.55).add(V((r()-.5)*.008,-len*.45,(r()-.5)*.01)),c=b.clone().addScaledVector(out,len*.12).add(V((r()-.5)*.008,-len*.55,(r()-.5)*.01));
   hb.pick(r).add(stub?[a,b]:[a,b,c],w,out)}
  if(!stub)for(let k=0;k<(far?60:420);k++){const t=r(),s=r()<.5?-1:1,a=facePoint(shape,-.047-t*.004+(r()-.5)*.006,s*t*.027,.004),out=V(1,0,s*t).normalize();
   const b=facePoint(shape,-.06-t*t*.022,s*(t*.03+.012),.008);hb.pick(r).add([a,a.clone().lerp(b,.5).add(V(.006,.002,0)),b],far?.003:.0011,out)}
  hb.mesh(hd,bc)}
 return{shape,F}}

// ---------- hair styles
function buildHair(hd,d,shape,style){
 const i=D.indexOf(d),r=seedR(i*53+29),far=detail<1,c=d.hair;
 const back=n=>V(-1,-.35,n.z*.5),down=n=>V(n.x*.15-.25,-1,n.z*.4),side=n=>V(-.45,-.5,n.z>0?.6:-.6);
 // a close cap under everything so no scalp shows between strands
 const under=(y)=>{const geo=new T.SphereGeometry(1,few(48,20),few(32,14),0,6.283185,0,y||1.5),p=geo.attributes.position;
  for(let k=0;k<p.count;k++){const n=V(p.getX(k),p.getY(k),p.getZ(k)).applyAxisAngle(V(0,0,1),.5),q=shape(n).multiplyScalar(1.008);p.setXYZ(k,q.x,q.y,q.z)}geo.computeVertexNormals();add(hd,geo,mat(mixC(c,'#000000',.25),{roughness:.8,side:T.DoubleSide}))};
 if(style==='quiff'){under(1.35);
  growHair(hd,shape,c,{n:2300,len:.085,lift:.34,flow:n=>n.y>.55?V(-.8,.2,n.z*.3):down(n),where:n=>scalp(n)&&n.y>.45,w:.0014},r);
  growHair(hd,shape,c,{n:1100,len:.03,lift:.05,flow:down,where:n=>scalp(n)&&n.y<=.45},r)}
 else if(style==='swept'){under(1.25);
  growHair(hd,shape,c,{n:2000,len:.17,lift:.17,flow:n=>V(-.35,-.55,.85),where:n=>scalp(n)&&n.y>.48,w:.0016},r);
  growHair(hd,shape,c,{n:900,len:.016,lift:0,flow:down,where:n=>scalp(n)&&n.y<=.5,w:.0009},r)}
 else if(style==='sleek'){under();growHair(hd,shape,c,{n:2200,len:.16,lift:.015,flow:side,w:.0019},r);
  const root=V(-.118,.045,0),bag=threeBags();add(hd,torusG(.022,.008,8,20),mat('#8b6cff'),root,[0,1.57,.5]);
  for(let k=0;k<(far?90:520);k++){const j=()=>(r()-.5),a=root.clone().add(V(j()*.02,j()*.03,j()*.03)),b=a.clone().add(V(-.07+j()*.03,-.04+j()*.03,j()*.05)),e=b.clone().add(V(-.015+j()*.04,-.13+j()*.06,j()*.06));bag.pick(r).add([a,b,b.clone().lerp(e,.5).add(V(-.012,0,0)),e],far?.004:.0017,V(-1,0,0))}bag.mesh(hd,c)}
 else if(style==='bob'){under();growHair(hd,shape,c==='#222'?'#2a1f26':c,{n:2400,len:.13,lift:.09,flow:n=>n.x>.15?V(-.45,-.1,n.z>0?1:-1):down(n),w:.0018},r)}
 else if(style==='knot'){under();growHair(hd,shape,c,{n:1900,len:.15,lift:.012,flow:n=>V(-1,.55-n.y*.4,-n.z*.7),w:.0015},r);
  const at=V(-.09,.135,0),bag=threeBags();ball(hd,at,.038,mat(mixC(c,'#000000',.2),{roughness:.6}),[1,1.05,1]);
  for(let k=0;k<(far?100:650);k++){const a=r()*6.283,e=r()*3.14-1.57,pts=[];for(let q=0;q<5;q++){const u=a+q*.45,v=e+Math.sin(u)*.35;pts.push(at.clone().add(V(Math.cos(v)*Math.cos(u),Math.sin(v),Math.cos(v)*Math.sin(u)).multiplyScalar(.044)))}bag.pick(r).add(pts,far?.003:.0013,pts[2].clone().sub(at).normalize())}
  bag.mesh(hd,c);add(hd,torusG(.028,.008,8,24),mat('#b01c2e'),V(-.075,.115),[1.57,.55,0])}
 else if(style==='roll'){under();growHair(hd,shape,c,{n:1800,len:.14,lift:.03,flow:n=>V(-1,-.3,n.z*.7),w:.0016},r);
  growHair(hd,shape,c,{n:900,len:.09,lift:.12,curl:.012,flow:down,where:n=>n.x<-.2&&n.y<.25&&n.y>-.5},r);
  const bag=threeBags();for(let k=0;k<(far?120:800);k++){const a=r()*6.283,x=r(),pts=[];for(let q=0;q<5;q++){const u=a+q*.5,rad=.036+r()*.004;pts.push(V(.062+Math.cos(u)*rad*.75,.14+Math.sin(u)*rad,-.06+x*.12+q*.004))}bag.pick(r).add(pts,far?.003:.0013,V(Math.cos(a+1),Math.sin(a+1),0))}bag.mesh(hd,c)}
 else if(style==='braids'){under(1.6);growHair(hd,shape,c,{n:700,len:.028,lift:.02,flow:down},r);
  const hair=hairMats(c),n=far?16:40,beads=far?8:26,gold=metal('#e0b04a',.2);
  for(let k=0;k<n;k++){const a=1.15+k/n*3.98+(r()-.5)*.1,row=k%2,s=V(Math.cos(a)*(row?.5:.8),row?.86:.6,Math.sin(a)*(row?.5:.8)).normalize(),root=shape(s).multiplyScalar(1.01);
   const x=Math.cos(a),z=Math.sin(a),len=.2+r()*.14;
   const curve=new T.CatmullRomCurve3([root,V(x*.125,.035,z*.125),V(x*.14-.02,-.07,z*.14),V(x*.135-.05,-.07-len*.6,z*.135),V(x*.13-.06,-.07-len,z*.13)]);
   for(let q=0;q<beads;q++){const t=q/(beads-1),p=curve.getPoint(t),tg=curve.getTangent(t),b=add(hd,sphereG((far?.014:.0098)*(1-t*.35),8,6),hair[1+(q%2)*(k%3?0:1)],p,null,[1,far?2.1:1.6,1]);
    b.quaternion.setFromUnitVectors(UP,tg);b.rotateZ(q%2?.45:-.45);b.translateX(q%2?.0022:-.0022)}
   if(k%4===0){const p=curve.getPoint(.78);add(hd,torusG(.008,.003,6,14),gold,p,[1.57,0,0])}}}
 else{under();growHair(hd,shape,c,{n:1500,len:.04,lift:.03,flow:down},r)}}
