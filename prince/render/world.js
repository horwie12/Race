// Roadside scenery, buildings and road segments
const SEG=48,NSEG=9;
function segment(tr,v){
 const g=new T.Group(),id=tr.id;
 const gm=add(g,new T.PlaneGeometry(90,SEG,30,12),null,V(SEG/2,-.06),[-1.5708,0,1.5708]);gm.material=groundMat;gm.castShadow=false;
 const rm=add(g,new T.PlaneGeometry(SEG,15,24,1),roadMat,V(SEG/2,0),[-1.5708,0,0]);rm.castShadow=false;
 const cyl=(x,y,z,a,b,h,m,s=8)=>add(g,new T.CylinderGeometry(a,b,h,s),m,V(x,y,z));
 const bx=(x,y,z,w,h,d,m)=>add(g,new T.BoxGeometry(w,h,d,Math.max(1,Math.ceil(w/4)),1,Math.max(1,Math.ceil(d/3))),m,V(x,y,z));
 const both=f=>{for(const s of[-1,1])f(s)};
 const pine=(x,z,s,snowy)=>pineTree(g,x,z,s,snowy);
 const rock=(x,z,r,c)=>add(g,new T.DodecahedronGeometry(r,0),mat(c,{flatShading:true,roughness:1}),V(x,r*.5,z),[rnd(0,3),rnd(0,3),0]);
 const billboard=(x,z,y=4.4)=>{for(const dx of[-1.8,1.8])cyl(x,y/2,z+dx*.35,.09,.12,y,metal('#666c76',.5));const p=add(g,new T.PlaneGeometry(6,2.3),ad('board',2.6),V(x,y+.9,z),[0,-1.5708+(z>0?-.35:.35),0]);p.castShadow=false;bx(x+.12,y+.9,z,.12,2.5,.2,mat('#222'))};
 const lamp=(x,s)=>{cyl(x,3,s*8.4,.07,.11,6,metal('#777d88',.5));bx(x,5.95,s*7.6,.12,.1,1.7,metal('#777d88',.5));bx(x,5.85,s*6.9,.35,.12,.5,glowM('#ffe2a8'));add(g,new T.PlaneGeometry(1.7,1.1),lightMat('#ffd58a',.75),V(x-.2,5.8,s*6.9),[0,-1.5708,0]);add(g,new T.PlaneGeometry(4.5,3),lightMat('#ffcf80',.2),V(x,.04,s*5.9),[-1.5708,0,0]);if(id=='city'||id=='highway')add(g,new T.CylinderGeometry(.14,1.9,5.7,20,1,true),shaftM,V(x,2.95,s*6.9))};
 const house=(x,z,w,h,dp,c,roof)=>{bx(x,h/2,z,w,h,dp,mat(c));const r=add(g,new T.CylinderGeometry(0,Math.max(w,dp)*.78,h*.55,4),mat(roof),V(x,h+h*.27,z),[0,.785,0]);const s=Math.sign(z);for(const dx of[-w*.28,w*.28])bx(x+dx,h*.55,z-s*(dp/2+.02),.8,.8,.06,glowM('#ffd27a'));bx(x,.75,z-s*(dp/2+.03),.8,1.5,.06,mat('#3a2416'));const p=add(g,new T.PlaneGeometry(w*.8,.75),ad('banner',Math.round(w*.8/.75)),V(x,h-.45,z-s*(dp/2+.08)),[0,s>0?3.1416:0,0])};
 // the countryside builds its own roadside
 if(tr.lush){countryside(g,v,bx,billboard);for(let x=2;x<SEG;x+=4)for(const z of[-3.5,3.5])bx(x+1,.015,z,.14,.03,.1,glowM('#ffdf9a'));
  if(v==4){for(const s of[-1,1])cyl(2,3.4,s*8.3,.18,.18,6.8,metal('#c9ced6'));add(g,new T.PlaneGeometry(16.6,2),sign(0,'banner','',8.5),V(2,6.4,0),[0,-1.5708,0])}
  merge(g);g.children.forEach(c=>c.castShadow=false);return g}
 both(s=>{bx(SEG/2,.04,s*7.8,SEG,.12,.6,mat(id=='city'?'#9a9ca2':'#b8b4a8'))});
 // kerb stripes, reflector posts, cat's eyes, pebbles and grass
 both(s=>{for(let x=0;x<SEG;x+=2)bx(x+.5,.11,s*7.8,1,.04,.62,mat(x%4?'#d9d6cc':(id=='snow'?'#2f62b8':'#c4202c')));
  for(let x=4;x<SEG;x+=8){cyl(x,.42,s*8.2,.04,.05,.62,mat('#e6e8ec'));bx(x-.045,.66,s*8.2,.02,.09,.07,glowM(s>0?'#ff5a3a':'#cfe8ff'))}
  for(let i=0;i<18;i++)rock(rnd(0,SEG),s*rnd(8.2,10.4),rnd(.04,.12),id=='snow'?'#c9d8e6':'#7d776d');
  if(id=='woods'||id=='mountain'||id=='highway')for(let i=0;i<60;i++){const x=rnd(0,SEG),z=s*rnd(8.7,14);cyl(x,.16,z,0,rnd(.05,.11),rnd(.22,.45),mat(i%3?'#4d7a34':'#6c8c3c',{flatShading:true}),5)}});
 for(let x=2;x<SEG;x+=4)for(const z of[-3.5,3.5])bx(x+1,.015,z,.14,.03,.1,glowM('#ffdf9a'));
 const rail=s=>{for(let x=1;x<SEG;x+=3){bx(x,.42,s*8.55,.1,.84,.12,metal('#8d949e'));bx(x-.07,.72,s*8.42,.03,.1,.14,glowM('#ffab2e'))}
  bx(SEG/2,.72,s*8.45,SEG,.13,.06,metal('#cfd4dc',.35));bx(SEG/2,.56,s*8.45,SEG,.11,.06,metal('#b9c0ca',.35))};
 if(id=='woods'||id=='desert'||id=='snow')both(rail);
 if(id=='highway'){for(const s of v==5?[1]:[-1,1]){bx(SEG/2,1.3,s*12,SEG,2.6,.6,concreteM);bx(SEG/2,2.72,s*12,SEG,.24,.85,mat('#8d8f93'));for(let x=3;x<SEG;x+=6)bx(x,.9,s*11.68,.22,.22,.06,mat('#1c1e22'))}}
 // a bridge across the road, high enough to ride under
 if((id=='highway'||id=='city')&&v==3){const z=id=='city'?8.9:10.6;
  bx(12,7.5,0,5,.9,z*2+5,concreteM);for(const x of[9.6,14.4]){bx(x,8.35,0,.3,.8,z*2+5,concreteM);for(let k=-z-2;k<z+2.5;k+=2)bx(x,8.95,k,.1,.5,.1,metal('#8d949e'))}
  for(const s of[-1,1]){bx(12,3.6,s*z,1.6,7.2,1.3,concreteM);bx(12,6.9,s*z,4,.4,1.8,concreteM);bx(12,7,s*3.5,1.2,.1,.35,glowM('#ffe2a8'))}
  add(g,new T.PlaneGeometry(9,.85),roadSign(10.5),V(9.3,7.5,0),[0,-1.5708,0])}
 // rest stop with lit windows and a canopy
 if(id=='highway'&&v==5){bx(24,2.2,-19,16,4.4,7,mat('#cfc8ba'));bx(24,4.65,-19,17,.5,8,mat('#3b414c'));
  for(let x=17.5;x<31;x+=2.6){bx(x,1.6,-15.45,1.9,2.2,.08,glowM('#ffd9a0'));bx(x,1.6,-15.38,.08,2.2,.04,mat('#22242a'));bx(x,3.5,-15.45,1.9,.6,.08,glowM('#bfe0ff'))}
  bx(24,3.7,-13,14,.3,3.6,mat('#c4202c'));for(const x of[17.5,30.5])cyl(x,1.85,-11.6,.12,.12,3.7,metal('#c9ced6'));
  add(g,new T.PlaneGeometry(10,1.5),ad('banner',6.5),V(24,5.7,-15.4))}
 if(id=='mountain'){rail(1);cliff(g,-11.8,10,-1);
  for(let x=0;x<SEG;x+=4){rock(x+rnd(-1,1),-rnd(9.4,10.8),rnd(.4,1.3),'#6e655c');rock(x,-rnd(20,26),rnd(5,9),'#7c7268')}
  for(let i=0;i<9;i++)pine(rnd(0,SEG),rnd(11,26),rnd(.8,1.6));billboard(12,11);if(v%2)house(32,14,6,3,5,'#8a5a38','#4a2c22')}
 if(id=='snow'){both(s=>{for(let x=0;x<SEG;x+=3)add(g,new T.SphereGeometry(1,10,8),mat('#f4f9fd'),V(x,0,s*9),null,[2,rnd(.35,.8),1]);for(let i=0;i<10;i++)pine(rnd(0,SEG),s*rnd(11,30),rnd(.8,1.7),true)});
  house(24,v%2?15:-15,7,3.2,5,'#7a4a30','#f2f8fc');billboard(8,v%2?-10.5:10.5);for(let x=4;x<SEG;x+=16)lamp(x,v%2?1:-1)}
 if(id=='highway'){both(s=>{bx(SEG/2,.55,s*8.5,SEG,.9,.45,mat('#b6b8bc'));for(let x=6;x<SEG;x+=24)lamp(x+(s>0?12:0),s);for(let i=0;i<4;i++){const h=rnd(8,22);tower(g,i*12+6,s*rnd(28,42),8,h,8)}});
  billboard(14,11);billboard(38,-11);
  if(v%2==0){for(const z of[-9.8,9.8])bx(30,3,z,1.4,6,1.4,mat('#9a9da3'));bx(30,6.4,0,3,.9,21,mat('#8b8e95'));add(g,new T.PlaneGeometry(8,1.3),ADS[v%4]('banner',6),V(28.45,6.4,-3.5),[0,-1.5708,0]);add(g,new T.PlaneGeometry(8,1.3),roadSign(6),V(28.45,6.4,5),[0,-1.5708,0])}}
 if(id=='city'){both(s=>{bx(SEG/2,.06,s*9.6,SEG,.14,3,mat('#8d8f96'));let x=0;while(x<SEG-4){const w=Math.min(rnd(7,11),SEG-x),h=rnd(9,30);tower(g,x+w/2,s*15,w-.5,h,8);
     const p=add(g,new T.PlaneGeometry(w-1.6,1.5),ad('banner',Math.round((w-1.6)/1.5*2)/2),V(x+w/2,3.5,s*10.95),[0,s>0?3.1416:0,0]);if(Math.random()<.4)add(g,new T.PlaneGeometry(4,7),sign(Math.random()*4|0,'tall'),V(x+.2,h*.55,s*10.6),[0,-1.5708,0]);x+=w}
   for(let x=6;x<SEG;x+=16){lamp(x,s);leafTree(g,x+5,s*10,.75)}});
  if(v%3==0){both(s=>cyl(24,3.2,s*8.6,.14,.14,6.4,mat('#22242a')));const p=add(g,new T.PlaneGeometry(17,1.6),ADS[(v/3|0)%4]('banner',10.5),V(24,6.3,0),[0,-1.5708,0])}}
 if(id=='woods'){both(s=>{for(let i=0;i<17;i++)pine(rnd(0,SEG),s*rnd(9.5,28),rnd(.9,2));for(let i=0;i<6;i++)leafTree(g,rnd(2,SEG-2),s*rnd(10,18),rnd(.8,1.3));for(let i=0;i<5;i++)rock(rnd(0,SEG),s*rnd(8.8,11),rnd(.3,.7),'#66705c');const l=cyl(rnd(5,40),.3,s*9.4,.3,.3,3,mat('#5d3f27'));l.rotation.z=1.5708});billboard(20,v%2?-9.6:9.6,3.4);if(v%3==0)house(36,v%2?13:-13,6,2.8,5,'#6d4527','#2d3f24')}
 if(id=='desert'){both(s=>{for(let i=0;i<3;i++){const x=rnd(0,SEG),z=s*rnd(10,24),h=rnd(2,4),m=mat('#3f7a44');cyl(x,h/2,z,.28,.32,h,m);for(const d of[-1,1]){const a=cyl(x,h*.55,z+d*.5,.16,.16,1,m);a.rotation.x=1.5708;cyl(x,h*.55+.55,z+d*.95,.14,.16,1.2,m)}}
    for(let i=0;i<6;i++)rock(rnd(0,SEG),s*rnd(9,20),rnd(.3,1.1),'#a8663c');const x=rnd(6,40),h=rnd(5,13);cyl(x,h/2,s*rnd(34,42),rnd(2,5),rnd(6,8),h,mat('#b45f36',{flatShading:true,roughness:1}),7)});
  billboard(16,v%2?-11:11);if(v%3==1){house(34,14,8,3,5,'#d8b184','#8a3b2a')}}
 if(v==4){both(s=>cyl(2,3.4,s*8.3,.18,.18,6.8,metal('#c9ced6')));add(g,new T.PlaneGeometry(16.6,2),sign(id=='city'?1:2,'banner','',8.5),V(2,6.4,0),[0,-1.5708,0])}
 merge(g);g.children.forEach(c=>c.castShadow=false);return g}
function tower(g,x,z,w,h,d){const m=facades[Math.random()*facades.length|0];const s=Math.sign(z);
 const geo=new T.BoxGeometry(w,h,d),uv=geo.attributes.uv;for(let i=0;i<uv.count;i++){const face=i/4|0;if(face!=2&&face!=3)uv.setY(i,uv.getY(i)*Math.max(1,Math.round(h/14)))}
 add(g,geo,m,V(x,h/2,z));
 for(let y=3.6;y<h-1;y+=Math.max(3.4,h/6))add(g,new T.BoxGeometry(w+.18,.14,d+.18),mat('#8a8d96'),V(x,y,z));
 for(const dx of[-w/2,w/2])add(g,new T.BoxGeometry(.3,h,.3),mat('#6a6d76'),V(x+dx,h/2,z-s*d/2));add(g,new T.BoxGeometry(w+.3,.4,d+.3),mat('#6a6d76'),V(x,h+.2,z));add(g,new T.BoxGeometry(w*.35,1.2,d*.35),mat('#50535b'),V(x+w*.15,h+.9,z));
 add(g,new T.CylinderGeometry(.04,.04,3,6),metal('#999'),V(x-w*.3,h+1.9,z))}
// poured concrete with form joints and rain stains
const concreteM=(()=>{const map=tex(cv(256,256,(g,w,h)=>{g.fillStyle='#9b9d9f';g.fillRect(0,0,w,h);speckle(g,w,h,3500,80,200,1,2);for(let i=0;i<30;i++){const x=rnd(0,w),gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(40,44,50,.35)');gr.addColorStop(rnd(.3,1),'rgba(40,44,50,0)');g.fillStyle=gr;g.fillRect(x,0,rnd(2,9),h)}
  g.fillStyle='#0004';for(let x=0;x<w;x+=64)g.fillRect(x,0,3,h);g.fillRect(0,h/2,w,2)}),true);map.repeat.set(4,1);return new T.MeshStandardMaterial({map,roughness:.82,envMap})})();
const facades=['#8c5a48','#b9b2a4','#4f5d72','#6d4d66','#39485c'].map((c,i)=>{const x=facadeMaps(c,i>2?.45:.22);
 return new T.MeshStandardMaterial({map:x.map,normalMap:x.normal,roughnessMap:x.rough,roughness:1,metalness:.3,envMap,emissive:new T.Color(1,1,1),emissiveMap:x.glow,emissiveIntensity:1.1})});
// cones of light under the street lamps
const shaftM=new T.MeshBasicMaterial({color:new T.Color(1,.72,.38),transparent:true,opacity:.055,blending:T.AdditiveBlending,depthWrite:false,fog:false,side:T.DoubleSide});
let groundMat,roadMat;
