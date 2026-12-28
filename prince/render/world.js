// Roadside scenery, buildings and road segments
const SEG=48,NSEG=9;
function segment(tr,v){
 const g=new T.Group(),id=tr.id;
 const gm=add(g,new T.PlaneGeometry(90,SEG,30,12),null,V(SEG/2,-.06),[-1.5708,0,1.5708]);gm.material=groundMat;gm.castShadow=false;
 const rm=add(g,new T.PlaneGeometry(SEG,15,24,1),roadMat,V(SEG/2,0),[-1.5708,0,0]);rm.castShadow=false;
 const cyl=(x,y,z,a,b,h,m,s=8)=>add(g,new T.CylinderGeometry(a,b,h,s),m,V(x,y,z));
 const bx=(x,y,z,w,h,d,m)=>add(g,new T.BoxGeometry(w,h,d,Math.max(1,Math.ceil(w/4)),1,Math.max(1,Math.ceil(d/3))),m,V(x,y,z));
 const both=f=>{for(const s of[-1,1])f(s)};
 const pine=(x,z,s,snowy)=>{cyl(x,.6*s,z,.14*s,.2*s,1.2*s,mat('#4a3322'));for(let k=0;k<4;k++){cyl(x,(1.4+k*.75)*s,z,0,(1.45-k*.28)*s,1.4*s,mat(snowy?'#2f4f4a':'#1f4a2c',{flatShading:true}),9);if(snowy)cyl(x,(1.83+k*.75)*s,z,0,(.82-k*.15)*s,.6*s,mat('#f2f8fc'),9)}};
 const rock=(x,z,r,c)=>add(g,new T.DodecahedronGeometry(r,0),mat(c,{flatShading:true,roughness:1}),V(x,r*.5,z),[rnd(0,3),rnd(0,3),0]);
 const billboard=(x,z,y=4.4)=>{for(const dx of[-1.8,1.8])cyl(x,y/2,z+dx*.35,.09,.12,y,metal('#666c76',.5));const p=add(g,new T.PlaneGeometry(6,2.3),ad(),V(x,y+.9,z),[0,-1.5708+(z>0?-.35:.35),0]);p.castShadow=false;bx(x+.12,y+.9,z,.12,2.5,.2,mat('#222'))};
 const lamp=(x,s)=>{cyl(x,3,s*8.4,.07,.11,6,metal('#777d88',.5));bx(x,5.95,s*7.6,.12,.1,1.7,metal('#777d88',.5));bx(x,5.85,s*6.9,.35,.12,.5,glowM('#ffe2a8'));if(id=='city'||id=='highway')add(g,new T.CylinderGeometry(.14,1.9,5.7,20,1,true),shaftM,V(x,2.95,s*6.9))};
 const house=(x,z,w,h,dp,c,roof)=>{bx(x,h/2,z,w,h,dp,mat(c));const r=add(g,new T.CylinderGeometry(0,Math.max(w,dp)*.78,h*.55,4),mat(roof),V(x,h+h*.27,z),[0,.785,0]);const s=Math.sign(z);for(const dx of[-w*.28,w*.28])bx(x+dx,h*.55,z-s*(dp/2+.02),.8,.8,.06,glowM('#ffd27a'));bx(x,.75,z-s*(dp/2+.03),.8,1.5,.06,mat('#3a2416'));const p=add(g,new T.PlaneGeometry(w*.8,.75),ad(),V(x,h-.45,z-s*(dp/2+.08)),[0,s>0?3.1416:0,0])};
 both(s=>{bx(SEG/2,.04,s*7.8,SEG,.12,.6,mat(id=='city'?'#9a9ca2':'#b8b4a8'))});
 // kerb stripes, reflector posts, cat's eyes, pebbles and grass
 both(s=>{for(let x=0;x<SEG;x+=2)bx(x+.5,.11,s*7.8,1,.04,.62,mat(x%4?'#d9d6cc':(id=='snow'?'#2f62b8':'#c4202c')));
  for(let x=4;x<SEG;x+=8){cyl(x,.42,s*8.2,.04,.05,.62,mat('#e6e8ec'));bx(x-.045,.66,s*8.2,.02,.09,.07,glowM(s>0?'#ff5a3a':'#cfe8ff'))}
  for(let i=0;i<40;i++)rock(rnd(0,SEG),s*rnd(8.2,10.4),rnd(.03,.11),id=='snow'?'#c9d8e6':'#7d776d');
  if(id=='woods'||id=='mountain'||id=='highway')for(let i=0;i<60;i++){const x=rnd(0,SEG),z=s*rnd(8.7,14);cyl(x,.16,z,0,rnd(.05,.11),rnd(.22,.45),mat(i%3?'#4d7a34':'#6c8c3c',{flatShading:true}),5)}});
 for(let x=2;x<SEG;x+=4)for(const z of[-3.5,3.5])bx(x+1,.015,z,.14,.03,.1,glowM('#ffdf9a'));
 if(id=='mountain'){both(s=>{for(let x=1;x<SEG;x+=3){bx(x,.45,8.5,.14,.9,.14,metal('#aab0b8'))}});bx(SEG/2,.8,8.5,SEG,.28,.08,metal('#cfd4dc',.35));
  for(let x=0;x<SEG;x+=4){rock(x+rnd(-1,1),-rnd(11,13),rnd(2.5,5),'#6e655c');rock(x,-rnd(16,22),rnd(5,9),'#7c7268')}
  for(let i=0;i<9;i++)pine(rnd(0,SEG),rnd(11,26),rnd(.8,1.6));billboard(12,11);if(v%2)house(32,14,6,3,5,'#8a5a38','#4a2c22')}
 if(id=='snow'){both(s=>{for(let x=0;x<SEG;x+=3)add(g,new T.SphereGeometry(1,10,8),mat('#f4f9fd'),V(x,0,s*9),null,[2,rnd(.35,.8),1]);for(let i=0;i<10;i++)pine(rnd(0,SEG),s*rnd(11,30),rnd(.8,1.7),true)});
  house(24,v%2?15:-15,7,3.2,5,'#7a4a30','#f2f8fc');billboard(8,v%2?-10.5:10.5);for(let x=4;x<SEG;x+=16)lamp(x,v%2?1:-1)}
 if(id=='highway'){both(s=>{bx(SEG/2,.55,s*8.5,SEG,.9,.45,mat('#b6b8bc'));for(let x=6;x<SEG;x+=24)lamp(x+(s>0?12:0),s);for(let i=0;i<4;i++){const h=rnd(8,22);tower(g,i*12+6,s*rnd(28,42),8,h,8)}});
  billboard(14,11);billboard(38,-11);
  if(v%2==0){for(const z of[-9.8,9.8])bx(30,3,z,1.4,6,1.4,mat('#9a9da3'));bx(30,6.4,0,3,.9,21,mat('#8b8e95'));add(g,new T.PlaneGeometry(8,1.3),ADS[v%4](),V(28.45,6.4,-3.5),[0,-1.5708,0]);add(g,new T.PlaneGeometry(8,1.3),sign('NATIVECTO CITY 2 km','#14603a','#ffffff'),V(28.45,6.4,5),[0,-1.5708,0])}}
 if(id=='city'){both(s=>{bx(SEG/2,.06,s*9.6,SEG,.14,3,mat('#8d8f96'));let x=0;while(x<SEG-4){const w=Math.min(rnd(7,11),SEG-x),h=rnd(9,30);tower(g,x+w/2,s*15,w-.5,h,8);
     const p=add(g,new T.PlaneGeometry(w-1.6,1.5),ad(),V(x+w/2,3.5,s*10.95),[0,s>0?3.1416:0,0]);if(Math.random()<.4)add(g,new T.PlaneGeometry(4,7),sign(Math.random()<.5?'FAVEZY':'$NATIVECTO','#190b2e','#ff57c8'),V(x+.2,h*.55,s*10.6),[0,-1.5708,0]);x+=w}
   for(let x=6;x<SEG;x+=16){lamp(x,s);cyl(x+5,1,s*9.8,.1,.13,2,mat('#4a3322'));add(g,new T.IcosahedronGeometry(1,1),mat('#2f6b3a',{flatShading:true}),V(x+5,2.5,s*9.8))}});
  if(v%3==0){both(s=>cyl(24,3.2,s*8.6,.14,.14,6.4,mat('#22242a')));const p=add(g,new T.PlaneGeometry(17,1.6),ADS[(v/3|0)%4](),V(24,6.3,0),[0,-1.5708,0])}}
 if(id=='woods'){both(s=>{for(let i=0;i<22;i++)pine(rnd(0,SEG),s*rnd(9.5,28),rnd(.9,2));for(let i=0;i<5;i++)rock(rnd(0,SEG),s*rnd(8.8,11),rnd(.3,.7),'#66705c');const l=cyl(rnd(5,40),.3,s*9.4,.3,.3,3,mat('#5d3f27'));l.rotation.z=1.5708});billboard(20,v%2?-9.6:9.6,3.4);if(v%3==0)house(36,v%2?13:-13,6,2.8,5,'#6d4527','#2d3f24')}
 if(id=='desert'){both(s=>{for(let i=0;i<3;i++){const x=rnd(0,SEG),z=s*rnd(10,24),h=rnd(2,4),m=mat('#3f7a44');cyl(x,h/2,z,.28,.32,h,m);for(const d of[-1,1]){const a=cyl(x,h*.55,z+d*.5,.16,.16,1,m);a.rotation.x=1.5708;cyl(x,h*.55+.55,z+d*.95,.14,.16,1.2,m)}}
    for(let i=0;i<6;i++)rock(rnd(0,SEG),s*rnd(9,20),rnd(.3,1.1),'#a8663c');const x=rnd(6,40),h=rnd(5,13);cyl(x,h/2,s*rnd(34,42),rnd(2,5),rnd(6,8),h,mat('#b45f36',{flatShading:true,roughness:1}),7)});
  billboard(16,v%2?-11:11);if(v%3==1){house(34,14,8,3,5,'#d8b184','#8a3b2a')}}
 if(v==4){both(s=>cyl(2,3.4,s*8.3,.18,.18,6.8,metal('#c9ced6')));add(g,new T.PlaneGeometry(16.6,2),sign(id=='city'?'$NATIVECTO BOULEVARD':'FAVEZY x $NATIVECTO','#0b0b10','#ffc21a'),V(2,6.4,0),[0,-1.5708,0])}
 merge(g);g.children.forEach(c=>c.castShadow=false);return g}
function tower(g,x,z,w,h,d){const m=facades[Math.random()*facades.length|0];const s=Math.sign(z);
 const geo=new T.BoxGeometry(w,h,d),uv=geo.attributes.uv;for(let i=0;i<uv.count;i++){const face=i/4|0;if(face!=2&&face!=3)uv.setY(i,uv.getY(i)*Math.max(1,Math.round(h/14)))}
 add(g,geo,m,V(x,h/2,z));
 for(let y=3.6;y<h-1;y+=Math.max(3.4,h/6))add(g,new T.BoxGeometry(w+.18,.14,d+.18),mat('#8a8d96'),V(x,y,z));
 for(const dx of[-w/2,w/2])add(g,new T.BoxGeometry(.3,h,.3),mat('#6a6d76'),V(x+dx,h/2,z-s*d/2));add(g,new T.BoxGeometry(w+.3,.4,d+.3),mat('#6a6d76'),V(x,h+.2,z));add(g,new T.BoxGeometry(w*.35,1.2,d*.35),mat('#50535b'),V(x+w*.15,h+.9,z));
 add(g,new T.CylinderGeometry(.04,.04,3,6),metal('#999'),V(x-w*.3,h+1.9,z))}
const facades=['#8c5a48','#b9b2a4','#4f5d72','#6d4d66','#39485c'].map((c,i)=>{const x=facadeMaps(c,i>2?.45:.22);
 return new T.MeshStandardMaterial({map:x.map,normalMap:x.normal,roughnessMap:x.rough,roughness:1,metalness:.3,envMap,emissive:new T.Color(1,1,1),emissiveMap:x.glow,emissiveIntensity:1.1})});
// cones of light under the street lamps
const shaftM=new T.MeshBasicMaterial({color:new T.Color(1,.72,.38),transparent:true,opacity:.055,blending:T.AdditiveBlending,depthWrite:false,fog:false,side:T.DoubleSide});
let groundMat,roadMat;
