// Roadside scenery, buildings and road segments
const SEG=48,NSEG=9;
function segment(tr,v){
 const g=new T.Group(),id=tr.id;
 const cyl=(x,y,z,a,b,h,m,s=8)=>add(g,new T.CylinderGeometry(a,b,h,s),m,V(x,y,z));
 const bx=(x,y,z,w,h,d,m)=>add(g,new T.BoxGeometry(w,h,d,Math.max(1,Math.ceil(w/4)),1,Math.max(1,Math.ceil(d/3))),m,V(x,y,z));
 const both=f=>{for(const s of[-1,1])f(s)};
 const pine=(x,z,s,snowy)=>pineTree(g,x,z,s,snowy);
 const rock=(x,z,r,c)=>add(g,new T.DodecahedronGeometry(r,0),mat(c,{flatShading:true,roughness:1}),V(x,r*.5,z),[rnd(0,3),rnd(0,3),0]);
 const billboard=(x,z,y=4.4)=>{for(const dx of[-1.8,1.8])cyl(x,y/2,z+dx*.35,.09,.12,y,metal('#666c76',.5));const p=add(g,new T.PlaneGeometry(6,2.3),ad('board',2.6),V(x,y+.9,z),[0,-1.5708+(z>0?-.35:.35),0]);p.castShadow=false;bx(x+.12,y+.9,z,.12,2.5,.2,mat('#222'))};
 const lamp=(x,s)=>{cyl(x,3,s*8.4,.07,.11,6,metal('#777d88',.5));bx(x,5.95,s*7.6,.12,.1,1.7,metal('#777d88',.5));bx(x,5.85,s*6.9,.35,.12,.5,glowM('#ffe2a8'));add(g,new T.PlaneGeometry(1.7,1.1),lightMat('#ffd58a',.75),V(x-.2,5.8,s*6.9),[0,-1.5708,0]);add(g,new T.PlaneGeometry(4.5,3),lightMat('#ffcf80',.2),V(x,.04,s*5.9),[-1.5708,0,0]);if(id=='city'||id=='highway')add(g,new T.CylinderGeometry(.14,1.9,5.7,20,1,true),shaftM,V(x,2.95,s*6.9))};
 const house=(x,z,w,h,dp,c,roof)=>{bx(x,h/2,z,w,h,dp,mat(c));const r=add(g,new T.CylinderGeometry(0,Math.max(w,dp)*.78,h*.55,4),mat(roof),V(x,h+h*.27,z),[0,.785,0]);const s=Math.sign(z);for(const dx of[-w*.28,w*.28])bx(x+dx,h*.55,z-s*(dp/2+.02),.8,.8,.06,glowM('#ffd27a'));bx(x,.75,z-s*(dp/2+.03),.8,1.5,.06,mat('#3a2416'));const p=add(g,new T.PlaneGeometry(w*.8,.75),ad('banner',Math.round(w*.8/.75)),V(x,h-.45,z-s*(dp/2+.08)),[0,s>0?3.1416:0,0])};
 const rail=s=>{for(let x=1;x<SEG;x+=3){bx(x,.42,s*8.55,.1,.84,.12,metal('#8d949e'));bx(x-.07,.72,s*8.42,.03,.1,.14,glowM('#ffab2e'))}
  bx(SEG/2,.72,s*8.45,SEG,.13,.06,metal('#cfd4dc',.35));bx(SEG/2,.56,s*8.45,SEG,.11,.06,metal('#b9c0ca',.35))};
 // open-country tracks share the scenery kit
 if(tr.lush||tr.scenic){countryside(g,v,bx,billboard,lamp,tr);if(id=='mountain')rail(1);for(let x=2;x<SEG;x+=4)for(const z of[-3.5,3.5])bx(x+1,.015,z,.14,.03,.1,glowM('#ffdf9a'));
  if(v==4){for(const s of[-1,1])cyl(2,3.4,s*8.3,.18,.18,6.8,metal('#c9ced6'));add(g,new T.PlaneGeometry(16.6,2),sign(0,'banner','',8.5),V(2,6.4,0),[0,-1.5708,0])}
  merge(g);g.children.forEach(c=>c.castShadow=false);return g}
 // highway and city from here
 both(s=>{bx(SEG/2,.04,s*7.8,SEG,.12,.6,mat(id=='city'?'#9a9ca2':'#b8b4a8'))});
 // kerb stripes, reflector posts, cat's eyes and pebbles
 both(s=>{for(let x=0;x<SEG;x+=2)bx(x+.5,.11,s*7.8,1,.04,.62,mat(x%4?'#d9d6cc':'#c4202c'));
  for(let x=4;x<SEG;x+=8){cyl(x,.42,s*8.2,.04,.05,.62,mat('#e6e8ec'));bx(x-.045,.66,s*8.2,.02,.09,.07,glowM(s>0?'#ff5a3a':'#cfe8ff'))}
  for(let i=0;i<18;i++)rock(rnd(0,SEG),s*rnd(8.2,10.4),rnd(.04,.12),'#7d776d')});
 for(let x=2;x<SEG;x+=4)for(const z of[-3.5,3.5])bx(x+1,.015,z,.14,.03,.1,glowM('#ffdf9a'));
 const K=lushKit('woods');K.now=[K.leaves[v%3]];
 // grass along the highway barrier and leafy trees beyond its wall
 if(id=='highway')both(s=>{for(let i=0;i<60;i++)plant(g,K.grass,rnd(0,SEG),s*rnd(9.2,11.4),rnd(.9,1.4),rnd(0,3));for(let i=0;i<5;i++)roundTree(g,(i+rnd(.2,.8))*SEG/5,s*rnd(15,24),rnd(1,1.5))});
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
 if(id=='highway'){both(s=>{bx(SEG/2,.55,s*8.5,SEG,.9,.45,mat('#b6b8bc'));for(let x=6;x<SEG;x+=24)lamp(x+(s>0?12:0),s);for(let i=0;i<4;i++){const h=rnd(8,22);tower(g,i*12+6,s*rnd(28,42),8,h,8,true)}});
  billboard(14,11);billboard(38,-11);
  if(v%2==0){for(const z of[-9.8,9.8])bx(30,3,z,1.4,6,1.4,mat('#9a9da3'));bx(30,6.4,0,3,.9,21,mat('#8b8e95'));add(g,new T.PlaneGeometry(8,1.3),ADS[v%4]('banner',6),V(28.45,6.4,-3.5),[0,-1.5708,0]);add(g,new T.PlaneGeometry(8,1.3),roadSign(6),V(28.45,6.4,5),[0,-1.5708,0])}}
 if(id=='city'){both(s=>{add(g,new T.BoxGeometry(SEG,.14,3,12,1,1),pavingM,V(SEG/2,.06,s*9.6));let x=0;while(x<SEG-4){const w=Math.min(rnd(7,11),SEG-x),h=rnd(9,30);tower(g,x+w/2,s*15,w-.5,h,8);
     const p=add(g,new T.PlaneGeometry(w-1.6,1.5),ad('banner',Math.round((w-1.6)/1.5*2)/2),V(x+w/2,3.5,s*10.95),[0,s>0?3.1416:0,0]);if(Math.random()<.4)add(g,new T.PlaneGeometry(4,7),sign(Math.random()*4|0,'tall'),V(x+.2,h*.55,s*10.6),[0,-1.5708,0]);x+=w}
   for(let x=6;x<SEG;x+=16){lamp(x,s);roundTree(g,x+5,s*10,.6);person(g,x+rnd(-3,0),s*rnd(9.2,10.4),false,true)}});
  if(v%3==0){both(s=>cyl(24,3.2,s*8.6,.14,.14,6.4,mat('#22242a')));const p=add(g,new T.PlaneGeometry(17,1.6),ADS[(v/3|0)%4]('banner',10.5),V(24,6.3,0),[0,-1.5708,0])}}
 if(v==4){both(s=>cyl(2,3.4,s*8.3,.18,.18,6.8,metal('#c9ced6')));add(g,new T.PlaneGeometry(16.6,2),sign(id=='city'?1:2,'banner','',8.5),V(2,6.4,0),[0,-1.5708,0])}
 merge(g);g.children.forEach(c=>c.castShadow=false);return g}
// a box whose picture repeats a whole number of times on each side
function cladding(w,h,d,unit,tall){const geo=new T.BoxGeometry(w,h,d),uv=geo.attributes.uv,across=[d,d,w,w,w,w];
 for(let i=0;i<uv.count;i++){const f=i/4|0;if(f===2||f===3){uv.setXY(i,.01,.01);continue}uv.setXY(i,uv.getX(i)*Math.max(1,Math.round(across[f]/unit)),uv.getY(i)*tall)}
 return geo}
function tower(g,x,z,w,h,d,far){const style=Math.random()*STYLE.length|0,st=STYLE[style],s=Math.sign(z),front=z-s*d/2,base=3.9;
 const floors=Math.max(2,Math.round((h-base)/STOREY)),top=base+floors*STOREY,stone=mat(st.trim,{roughness:.85}),dark=mat('#43464e',{roughness:.7}),iron=metal('#3a3d44',.6);
 const part=(px,py,pz,pw,ph,pd,m)=>add(g,new T.BoxGeometry(pw,ph,pd),m,V(px,py,pz));
 add(g,cladding(w+.1,base,d+.1,8.8,1),shops[Math.random()*shops.length|0],V(x,base/2,z));
 add(g,cladding(w,floors*STOREY,d,8.8,floors/4),facades[style],V(x,base+floors*STOREY/2,z));
 // cornice over the shops, floor ledges, corner piers and a parapet
 part(x,base+.06,z,w+.5,.24,d+.5,stone);
 if(st.kind!=='curtain'){for(let k=far?floors:2;k<floors;k+=2)part(x,base+k*STOREY,z,w+.2,.12,d+.2,stone);
  for(const dx of[-w/2,w/2])part(x+dx,base+floors*STOREY/2,front,.34,floors*STOREY,.34,stone)}
 else{const n=Math.max(2,Math.round(w/2.2));for(let k=0;k<=n;k++)part(x-w/2+k*w/n,base+floors*STOREY/2,front-s*.06,.09,floors*STOREY,.14,metal('#9aa3ae',.4))}
 part(x,top+.14,z,w+.55,.28,d+.55,stone);
 for(const[px,pz,pw,pd]of[[x,z-d/2,w,.22],[x,z+d/2,w,.22],[x-w/2,z,.22,d],[x+w/2,z,.22,d]])part(px,top+.6,pz,pw,.66,pd,facadeTrim[style]);
 if(!far){
  // balconies with iron railings, and an awning over the pavement
  if(st.balcony)for(const col of[-.27,.27])for(let k=1;k<floors&&k<6;k++){const by=base+k*STOREY+.05,bx=x+col*w;
   part(bx,by,front-s*.42,1.9,.14,.84,stone);part(bx,by+.96,front-s*.82,1.9,.07,.06,iron);for(let r=-.92;r<=.93;r+=.368)part(bx+r,by+.5,front-s*.82,.045,.9,.045,iron);
   for(const e of[-.93,.93])part(bx+e,by+.96,front-s*.42,.05,.06,.84,iron)}
  const aw=add(g,new T.BoxGeometry(w*.42,.07,1.15),mat(['#a3262d','#1f6a50','#27477c','#b97a1c'][Math.random()*4|0],{roughness:.9}),V(x+(Math.random()<.5?-1:1)*w*.23,2.75,front-s*.55));aw.rotation.x=-s*.24;
  part(x-w/2+.28,top/2,front-s*.12,.13,top,.13,dark)}
 // rooftop: stair house, air units, and sometimes a water tank or aerial
 part(x+w*.18,top+1.3,z+s*d*.15,w*.3,2.1,d*.3,facadeTrim[style]);
 for(let k=0;k<3;k++)part(x-w*.3+k*1.25,top+.62,z-s*d*.22,.95,.66,.8,mat('#b9bdc2',{roughness:.5,metalness:.4}));
 if(Math.random()<.5){const tx=x-w*.22,tz=z+s*d*.2;for(const lx of[-.7,.7])for(const lz of[-.7,.7])part(tx+lx,top+1.1,tz+lz,.12,1.7,.12,iron);
  add(g,new T.CylinderGeometry(1.05,1.05,1.9,14),mat('#7a5236',{roughness:.9}),V(tx,top+2.85,tz));add(g,new T.ConeGeometry(1.2,.75,14),dark,V(tx,top+4.15,tz))}
 else add(g,new T.CylinderGeometry(.035,.05,3.4,5),iron,V(x-w*.3,top+2,z))}
// poured concrete with form joints and rain stains
const concreteM=(()=>{const map=tex(cv(256,256,(g,w,h)=>{g.fillStyle='#9b9d9f';g.fillRect(0,0,w,h);speckle(g,w,h,3500,80,200,1,2);for(let i=0;i<30;i++){const x=rnd(0,w),gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(40,44,50,.35)');gr.addColorStop(rnd(.3,1),'rgba(40,44,50,0)');g.fillStyle=gr;g.fillRect(x,0,rnd(2,9),h)}
  g.fillStyle='#0004';for(let x=0;x<w;x+=64)g.fillRect(x,0,3,h);g.fillRect(0,h/2,w,2)}),true);map.repeat.set(4,1);return new T.MeshStandardMaterial({map,roughness:.82,envMap})})();
const STYLE=[
 {kind:'brick',wall:'#8d4a37',trim:'#d8ccb4',slab:'#c4b59a',frame:'#efe9dc',sky:'#a8c4dc',lit:.24,balcony:true},
 {kind:'stone',wall:'#c3b396',trim:'#e0d5bd',slab:'#d3c6a8',frame:'#4a3a2a',sky:'#a8c4dc',lit:.26,balcony:true},
 {kind:'curtain',wall:'#22344c',trim:'#8e98a6',slab:'#3d4f66',frame:'#a9b4c2',sky:'#bcdcf4',lit:.3},
 {kind:'render',wall:'#b07a52',trim:'#e6dccb',slab:'#9c6844',frame:'#2f4a40',sky:'#b4ccdf',lit:.3,balcony:true},
 {kind:'ribbon',wall:'#8f9296',trim:'#c4c6c8',slab:'#a9acb0',frame:'#2c3036',sky:'#a4c2da',lit:.34},
 {kind:'curtain',wall:'#161b24',trim:'#4c525c',slab:'#232a35',frame:'#565f6c',sky:'#8fb0cc',lit:.4}];
const facades=STYLE.map(o=>{const x=facadeMaps(o),glass=o.kind==='curtain';
 return new T.MeshStandardMaterial({map:x.map,normalMap:x.normal,roughnessMap:x.rough,roughness:1,metalness:glass?.55:.22,envMap,envMapIntensity:glass?1.1:.6,emissive:new T.Color(1,1,1),emissiveMap:x.glow,emissiveIntensity:1.05})});
const facadeTrim=STYLE.map(o=>mat(o.kind==='curtain'?o.slab:o.wall,{roughness:.9}));
const shops=[['#8f2830','#1d5a46','#223f6e'],['#2b2f36','#a4661c','#5a2d5e']].map(a=>{const x=shopMaps(a);
 return new T.MeshStandardMaterial({map:x.map,roughness:.45,metalness:.1,envMap,envMapIntensity:.5,emissive:new T.Color(1,1,1),emissiveMap:x.glow,emissiveIntensity:.9})});
// pavement slabs
const pavingM=(()=>{const map=tex(cv(256,256,(g,w,h)=>{g.fillStyle='#8c8e92';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=64)for(let x=(y/64%2)*32-32;x<w;x+=64){g.fillStyle=['#94969a','#85878c','#9b9b9c'][Math.random()*3|0];g.fillRect(x+1,y+1,62,62)}
  speckle(g,w,h,2600,70,190,1,2);blotch(g,w,h,14,30,.2,8,30);for(let i=0;i<40;i++){g.fillStyle='rgba(30,30,32,.35)';g.beginPath();g.arc(rnd(0,w),rnd(0,h),rnd(1,3),0,6.284);g.fill()}}),true);map.repeat.set(16,1);return new T.MeshStandardMaterial({map,roughness:.9})})();
// cones of light under the street lamps
const shaftM=new T.MeshBasicMaterial({color:new T.Color(1,.72,.38),transparent:true,opacity:.055,blending:T.AdditiveBlending,depthWrite:false,fog:false,side:T.DoubleSide});
let groundMat,roadMat;
