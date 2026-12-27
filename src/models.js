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
const metal=(c,r=.28)=>mat(c,{metalness:.95,roughness:r});
const cloth=c=>mat(c,{roughness:.85,bumpMap:weave,bumpScale:.012,envMapIntensity:.5});
const glowM=c=>mat(c,{emissive:col(c),emissiveIntensity:1.6});
function add(g,geo,m,p,r,s){const o=new T.Mesh(geo,m);if(p)o.position.copy(p);if(r)o.rotation.set(...r);if(s)o.scale.set(...s);o.castShadow=o.receiveShadow=true;g.add(o);return o}
const ball=(g,p,r,m,s)=>add(g,new T.SphereGeometry(r,12,9),m,p,null,s);
const box=(g,p,w,h,d,m,r)=>add(g,new T.BoxGeometry(w,h,d),m,p,r);
const UP=V(0,1,0);
function place(o,a,b){const d=b.clone().sub(a),l=d.length();o.position.copy(a).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(UP,d.normalize());o.scale.y=l;return o}
const rod=(g,a,b,r1,m,r2=r1)=>place(add(g,new T.CylinderGeometry(r2,r1,1,18),m),a,b);
const tube=(g,pts,r,m)=>add(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts),40,r,10),m);

function wheel(g,x,r,d,o){const w=new T.Group();w.position.set(x,r,0);g.add(w);
 const th=o.th,rub=mat('#0c0c0e',{roughness:.95,bumpMap:weave,bumpScale:.02});
 add(w,new T.TorusGeometry(r-th,th,10,32),rub);
 const rim=d.glow&&d.b=="road"?glowM(d.glow):metal(d.b=="emoto"?'#d8a23a':d.b=="iron"?'#3a3d44':'#c9ced6');
 for(const z of[-th*.55,th*.55])add(w,new T.TorusGeometry(r-th*1.9,.012,6,32),rim,V(0,0,z));
 rod(w,V(0,0,-.09),V(0,0,.09),.05,metal('#777d87'));
 if(d.b=="rover"){for(let i=0;i<10;i++){const a=i/10*6.283,c=Math.cos,s=Math.sin;tube(w,[V(0,0),V(c(a+.3)*r*.45,s(a+.3)*r*.45),V(c(a)*(r-th*1.9),s(a)*(r-th*1.9))],.02,metal('#8d939e'))}}
 else{const n=o.moto?(d.b=="emoto"?16:9):24;for(let i=0;i<n;i++){const a=i/n*6.283;rod(w,V(0,0,(i%2?1:-1)*.05),V(Math.cos(a)*(r-th*1.9),Math.sin(a)*(r-th*1.9)),o.moto?.016:.0045,o.moto?rim:metal('#dfe3ea'),o.moto?.008:.0045)}}
 if(o.moto)add(w,new T.TorusGeometry(r*.33,.016,8,40),metal('#9aa0aa'),V(0,0,.1));
 const knob=d.b=="mtb"||d.b=="rally"||d.b=="fat"||d.b=="bmx";
 if(knob||d.x.includes('studs'))for(let i=0;i<44;i++){const a=i/44*6.283;box(w,V(Math.cos(a)*(r-.008),Math.sin(a)*(r-.008),(i%2?1:-1)*th*.45),.035,.035,.045,d.x.includes('studs')?metal('#e8eef5'):rub,[0,0,a])}
 return w}

function makeRider(d){
 const g=new T.Group(),anim={wheels:[]};
 const has=k=>d.x.includes(k);
 const moto=["emoto","cafe","iron","rally","okada"].includes(d.b);
 let r=.46,rr=.46,th=.045,wb=1.55,S=V(-.28,1.04),H=V(.47,1.16),B=V(-.04,.44);
 const P={road:{th:.028},fat:{th:.11,r:.5,H:V(.45,1.2)},mtb:{th:.07,r:.5,S:V(-.3,1.0),H:V(.48,1.2)},bmx:{th:.06,r:.34,wb:1.15,S:V(-.33,.82),H:V(.34,1.14),B:V(-.06,.36)},
  cruiser:{th:.07,wb:1.65,S:V(-.34,.98),H:V(.36,1.24)},penny:{th:.035,r:.72,rr:.26,wb:1.3,S:V(.38,1.46),H:V(.8,1.66),B:V(.65,.72)},
  emoto:{th:.11,r:.45,wb:1.65,S:V(-.34,.98),H:V(.46,1.16),B:V(0,.45)},cafe:{th:.095,r:.45,wb:1.6,S:V(-.36,.98),H:V(.45,1.1),B:V(-.02,.42)},
  iron:{th:.14,r:.47,wb:1.85,S:V(-.38,.95),H:V(.42,1.24),B:V(.18,.42)},rover:{th:.1,r:.44,wb:1.6,H:V(.46,1.18)},
  rally:{th:.09,r:.52,wb:1.65,S:V(-.3,1.17),H:V(.46,1.38),B:V(0,.55)},okada:{th:.08,r:.43,wb:1.55,S:V(-.22,.96),H:V(.45,1.18),B:V(.1,.42)}}[d.b];
 ({r=r,th=th,wb=wb,S=S,H=H,B=B}=P);rr=P.rr||r;
 const xr=-wb/2,xf=wb/2,RA=V(xr,rr),FA=V(xf,r);
 const paint=d.b=="fat"&&d.env=="desert"?mat(d.frame,{metalness:.6,roughness:.75,bumpMap:weave,bumpScale:.04}):mat(d.frame,{metalness:.55,roughness:has('skull')?.55:.22});
 const chrome=metal('#cfd4dc',.15),black=mat('#141418',{roughness:.7});
 anim.wheels.push([wheel(g,xr,rr,d,{th,moto}),rr],[wheel(g,xf,r,d,{th,moto}),r]);
 const sz=th+.05;
 // fork and bars
 const head=d.b=="penny"?V(xf-.02,H.y-.12):V(H.x+.03,H.y-.17);
 for(const s of[-1,1]){rod(g,V(xf,r,s*sz),V(head.x,head.y,s*.07),moto?.038:.022,moto?chrome:paint);
  tube(g,[V(head.x,head.y+.05,s*.03),V(H.x,H.y,s*.12),V(H.x,H.y,s*.24),V(H.x-.02,H.y,s*.3)],.018,chrome);
  rod(g,V(H.x-.02,H.y,s*.22),V(H.x-.02,H.y,s*.34),.028,black)}
 if(d.b=="penny"){
  tube(g,[head,V(.1,1.48),V(-.35,1.05),V(-.6,.58),V(xr,rr)],.035,paint);
  add(g,new T.CylinderGeometry(.19,.19,.5,32),metal('#b07a35',.35),V(-.22,.92),[0,0,.65]);
  for(const k of[-.18,0,.18])add(g,new T.TorusGeometry(.195,.012,8,32),metal('#5b4420'),V(-.22-k*.6,.92+k*.8),[1.5708,.65,0]);
  rod(g,V(-.36,1.1),V(-.52,1.44),.05,metal('#4a3a22'));
 }else if(!moto){
  const st=V(S.x+.05,S.y-.1),ft=d.b=="road"?.022:d.b=="fat"?.042:.032;
  for(const[a,b]of[[B,st],[B,head],[st,V(head.x-.02,head.y+.02)]])rod(g,a,b,ft,paint);
  for(const s of[-1,1]){rod(g,V(xr,rr,s*sz),V(B.x,B.y,s*.05),ft*.7,paint);rod(g,V(xr,rr,s*sz),V(st.x,st.y,s*.04),ft*.7,paint)}
  rod(g,st,V(S.x,S.y),.018,chrome);
 }else{
  for(const s of[-1,1]){tube(g,[V(head.x,head.y,s*.06),V(.15,.82,s*.14),V(S.x,S.y-.14,s*.12),V(S.x-.3,S.y-.1,s*.08)],.032,paint);
   rod(g,V(xr,rr,s*sz),V(-.12,.52,s*.11),.04,chrome);rod(g,V(xr,rr,s*sz),V(S.x-.2,S.y-.12,s*.1),.025,paint)}
  if(d.b=="emoto"){box(g,V(0,.57),.56,.34,.24,paint);for(const s of[-1,1])for(let i=0;i<4;i++)box(g,V(0,.46+i*.07,s*.125),.46,.018,.012,glowM(d.glow))}
  else{box(g,V(0,.5),.44,.24,.24,metal('#4a4e57',.45));
   for(const a of[-.45,.45]){const c=V(-Math.sin(a)*.18,.67+Math.cos(a)*.02);for(let i=0;i<6;i++)add(g,new T.CylinderGeometry(.11-i*.005,.11-i*.005,.016,24),metal('#9aa0ab',.4),V(c.x-Math.sin(a)*i*.025,c.y-.06+Math.cos(a)*i*.025),[0,0,a])}
   for(const s of d.b=="iron"?[-1,1]:[1]){tube(g,[V(.18,.6,s*.14),V(.34,.38,s*.18),V(-.2,.3,s*.19),V(xr-.1,d.b=="rally"?.85:.38,s*.2)],.035,chrome);rod(g,V(-.45,d.b=="rally"?.55:.32,s*.19),V(xr-.2,d.b=="rally"?.92:.4,s*.2),.065,metal(d.b=="iron"?'#33363d':'#b9bec8'))}}
  ball(g,V(.14,S.y-.08),.19,paint,[1.6,d.b=="rally"?1:.75,.95]);
  ball(g,V(H.x+.14,H.y-.14),.11,d.b=="emoto"?paint:chrome);ball(g,V(H.x+.22,H.y-.14),.072,glowM(d.glow||'#fff1c4'));
  ball(g,V(xr-.12,S.y-.14),.04,glowM('#ff2030'),[1,.8,2]);
 }
 // seat
 ball(g,V(S.x-(moto?.12:0),S.y-.03),.09,mat(d.b=="cruiser"?'#4a2618':'#17161a',{roughness:.8}),[moto?3.1:1.8,.55,1.15]);
 // fenders
 if(["cruiser","okada","iron"].includes(d.b))for(const x of[xr,xf])add(g,new T.TorusGeometry(r+.035,th*.75,8,48,2.1),paint,V(x,r),[0,0,.52]);
 if(d.b=="rally"||d.b=="mtb"){ball(g,V(xf+.02,r*2+.09),.1,paint,[2.8,.2,1.2]);ball(g,V(xr-.08,r*2+.07),.1,paint,[2.6,.2,1.1])}
 if(d.b=="mtb")for(const s of[-1,1])rod(g,V(xf,r,s*sz),V(xf-.12,r+.3,s*.105),.042,black);
 if(d.b=="bmx")for(const x of[xr,xf])rod(g,V(x,r,-.27),V(x,r,.27),.03,chrome);
 if(d.b=="rover"){for(const s of[-1,1]){box(g,V(xr+.05,.88,s*.2),.44,.24,.14,paint);box(g,V(xr+.05,.88,s*.275),.3,.04,.01,glowM(d.glow))}ball(g,V(H.x+.15,H.y-.1),.07,glowM('#cfefff'));rod(g,V(xr,.95),V(xr-.15,1.6),.008,chrome);ball(g,V(xr-.15,1.6),.03,glowM(d.glow))}
 // cranks
 const pedals=[];
 if(!moto&&d.b!="rover"){
  if(d.b!="penny"){add(g,new T.TorusGeometry(.12,.012,8,40),metal('#8a909b'),V(B.x,B.y,.075));for(const dy of[.12,-.12])rod(g,V(B.x,B.y+dy,.075),V(xr,rr+dy*.4,.075),.008,black)}
  for(const s of[-1,1])pedals.push({s,arm:rod(g,B,V(B.x,B.y-.16),.015,chrome),pad:box(g,V(0,0),.13,.035,.1,black)});
 }
 const man=new T.Group();
 // ---- rider
 const k=d.bulk||1,baggy=has('baggy')||has('agbada')?1.25:1;
 const metalSuit=has('metal');
 const top=metalSuit?metal(d.top,.38):cloth(d.top),pant=metalSuit?metal(d.pant,.45):cloth(d.pant),skin=mat(d.skin,{roughness:.55,envMapIntensity:.4}),glove=has('tape')?cloth('#eee8dc'):mat('#1b1715',{roughness:.55}),boot=mat(has('metal')?'#32353c':'#1f1a18',{roughness:.5,metalness:has('metal')?.8:.1});
 const hip=V(S.x+.02,S.y+.1);
 let sh,best=9;for(let a=-.1;a<1.25;a+=.03){const p=V(hip.x+Math.sin(a)*.55,hip.y+Math.cos(a)*.55),e=Math.abs(p.distanceTo(H)-.6)+Math.abs(a-.45)*.04;if(e<best){best=e;sh=p}}
 const ik=(a,b,l1,l2,key,z)=>{const dx=b.x-a.x,dy=b.y-a.y,L=Math.min(Math.hypot(dx,dy),l1+l2-.001),base=Math.atan2(dy,dx),al=Math.acos(Math.max(-1,Math.min(1,(l1*l1+L*L-l2*l2)/(2*l1*L))));
  const c=[1,-1].map(s=>V(a.x+Math.cos(base+s*al)*l1,a.y+Math.sin(base+s*al)*l1,z));return key(c[0])>key(c[1])?c[0]:c[1]};
 const mid=hip.clone().lerp(sh,.5);
 const torso=add(man,new T.LatheGeometry([[0,-.36],[.13,-.33],[.14,-.18],[.125,-.04],[.165,.14],[.18,.25],[.1,.32],[0,.33]].map(p=>new T.Vector2(p[0],p[1])),28),top,mid,[0,0,Math.atan2(hip.x-sh.x,sh.y-hip.y)],[.85*k*baggy,1,1.18*k*baggy]);
 ball(man,hip,.135*k,pant,[1,.9,1.2]);
 const along=t=>hip.clone().lerp(sh,t),lean=torso.rotation.z;
 if(has('belt')){add(man,new T.TorusGeometry(.125*k,.028,8,32),mat('#4a2d17'),along(.14),[1.5708,lean,0],[.9,1.2,1]);box(man,along(.14).add(V(.12,0,0)),.03,.07,.09,metal('#d0a24a'))}
 if(has('armor')){const am=metal(d.gold?'#d9a63c':has('metal')?'#6d7480':'#2b2e35',.35);ball(man,along(.7).add(V(.045,0,0)),.16*k,am,[.85,1.15,1.15]);for(let i=0;i<3;i++)add(man,new T.TorusGeometry(.13*k,.016,8,32),am,along(.22+i*.11),[1.5708,lean,0],[.95,1.22,1])}
 if(has('lines'))for(const s of[-1,1])tube(man,[along(.05).add(V(.05,0,s*.16*k)),along(.5).add(V(.08,0,s*.17*k)),along(.9).add(V(.03,0,s*.2*k))],.009,glowM(d.glow||d.glowLine));
 const legs=[];
 for(const s of[-1,1]){
  const z=s*.13,shz=s*.22*k;
  const sp=V(sh.x,sh.y-.04,shz),hand=V(H.x-.02,H.y+.01,s*.27),elbow=ik(sp,hand,.33,.33,p=>-p.y,s*.33*k);
  ball(man,sp,.085*k*baggy,top);
  rod(man,sp,elbow,.078*k*baggy,top,.058*k*baggy);ball(man,elbow,.058*k*baggy,top);
  rod(man,elbow,hand,.058*k*baggy,has('tape')||d.hs=="braids"&&!d.gold?skin:top,.038*k);
  ball(man,hand,.05,glove,[1.2,.85,1]);for(let i=-1;i<2;i++)add(man,new T.TorusGeometry(.033,.013,8,16),glove,hand.clone().add(V(0,0,i*.028)));
  if(has('shoulders')){const m=metal(d.gold?'#d9a63c':has('metal')?'#6d7480':'#7a1420',.35);for(let i=0;i<3;i++)ball(man,sp.clone().add(V(0,.05-i*.055,s*(.03+i*.025))),.115-i*.012,m,[1.1,.38,1])}
  const L={s,z,thigh:rod(man,hip,sh,.092*k*baggy,pant,.066*k*baggy),shin:rod(man,hip,sh,.066*k,pant,.045*k),knee:ball(man,hip,(has('pads')?.082:.064)*k,has('pads')?black:pant),boot:ball(man,hip,.07,boot,[1.9,.95,1.05]),cuff:ball(man,hip,.056,boot,[1,1.5,1])};legs.push(L);
 }
 function pose(ph){
  for(const p of pedals){const a=-ph+(p.s>0?0:3.1416),pp=V(B.x+Math.cos(a)*.16,B.y+Math.sin(a)*.16,p.s*.16);place(p.arm,V(B.x,B.y,p.s*.09),V(pp.x,pp.y,p.s*.09));p.pad.position.copy(pp)}
  for(const L of legs){
   let foot;if(pedals.length){const a=-ph+(L.s>0?0:3.1416);foot=V(B.x+Math.cos(a)*.16,B.y+Math.sin(a)*.16+.08,L.s*.17)}else foot=V(B.x+.06,B.y+.02,L.s*.23);
   const h=V(hip.x,hip.y,L.z),kn=ik(h,foot,.46,.46,p=>p.x,L.s*.19);
   place(L.thigh,h,kn);place(L.shin,kn,foot);L.knee.position.copy(kn);L.boot.position.copy(foot).add(V(.04,-.02,0));L.cuff.position.copy(foot).add(V(0,.06,0))}}
 pose(0);anim.pose=pose;
 if(!pedals.length)for(const s of[-1,1])rod(g,V(B.x+.06,B.y-.06,s*.1),V(B.x+.06,B.y-.06,s*.3),.022,chrome);
 // ---- head
 const hd=new T.Group();hd.position.set(sh.x+.07,sh.y+.21,0);man.add(hd);
 rod(man,V(sh.x,sh.y),V(sh.x+.06,sh.y+.13),.052,skin);
 const hair=mat(d.hair,{roughness:.75,bumpMap:weave,bumpScale:.03});
 const face=!['helm','mask','fullface'].includes(d.hs);
 ball(hd,V(0,0),.118,skin,[1,1.14,.94]);
 if(face){ball(hd,V(.03,-.06),.078,skin,[1.05,.85,1.05]);
  for(const s of[-1,1]){ball(hd,V(.1,.022,s*.04),.018,mat('#f3efe8',{roughness:.2}),[.7,.75,1.1]);ball(hd,V(.115,.022,s*.04),.0085,mat('#241409',{roughness:.1}));
   rod(hd,V(.112,.054,s*.018),V(.1,.058,s*.068),.007,hair);ball(hd,V(-.005,-.005,s*.112),.028,skin,[.8,1.2,.5])}
  rod(hd,V(.11,.025),V(.138,-.025),.012,skin,.02);ball(hd,V(.108,-.062),.022,mat('#8e4a44',{roughness:.4}),[.55,.35,1.3]);}
 const cap=(c,r=.128,len=1.75)=>add(hd,new T.SphereGeometry(r,32,20,0,6.283,0,len),c,V(-.012,.018),[0,0,.55]);
 const h=d.hs;
 if(h=="undercut"){cap(hair,.124,1.4);for(let i=0;i<22;i++){const z=rnd(-.07,.07);tube(hd,[V(.07,.1,z),V(-.02,.17,z*1.2),V(-.12,.08,z+.09),V(-.1,-.06,z+.11)],.009,hair)}}
 if(h=="braids"){cap(hair);for(let i=0;i<30;i++){const a=rnd(1.3,4.98),sx=Math.cos(a)*.11,sz2=Math.sin(a)*.11;const pts=[V(sx*.6,.12,sz2*.7),V(sx*1.2,.03,sz2*1.15),V(sx*1.5-.03,-.14,sz2*1.3),V(sx*1.5-.08,-.3+rnd(-.05,.05),sz2*1.25)];tube(hd,pts,.012,d.gold&&i%5==0?metal('#e0b04a'):hair);if(i%3==0)ball(hd,pts[3],.018,metal('#e0b04a'))}}
 if(h=="knot"){cap(hair);ball(hd,V(-.08,.15),.055,hair);add(hd,new T.TorusGeometry(.028,.01,8,20),mat('#b01c2e'),V(-.065,.128),[1.57,.5,0])}
 if(h=="roll"){cap(hair);add(hd,new T.TorusGeometry(.045,.033,12,24),hair,V(.06,.135),[0,1.57,0]);ball(hd,V(-.11,-.02),.075,hair,[.9,1.3,1.2])}
 if(h=="bald"){}
 if(h=="hood"||has('hoodup')){add(hd,new T.SphereGeometry(.175,32,20,.85,4.6,0,2.5),mat(h=="hood"?d.top:d.cape,{side:T.DoubleSide,roughness:.9}),V(-.02,.015),[0,3.1416,0]);}
 if(has('fur'))for(let i=0;i<40;i++){const a=i/90*6.283;ball(hd,V(.075+rnd(-.02,.02),.01+Math.sin(a)*.17,Math.cos(a)*.148),rnd(.02,.035),cloth('#d9cdb8'))}
 if(h=="aero"){const m=mat('#f4f1ff',{metalness:.3,roughness:.15});cap(m,.14,1.55);ball(hd,V(-.11,.07),.085,m,[2,.75,.95])}
 if(h=="fullface"||h=="mx"){const m=mat(h=="mx"?'#f3efe4':d.frame,{metalness:.3,roughness:.2});add(hd,new T.SphereGeometry(.16,32,24,.7,4.9),m,V(-.005,.015),[0,3.1416,0]);cap(m,.163,1.2);
  ball(hd,V(.12,-.085),.06,m,[1.2,.6,1.6]);box(hd,V(.15,.11),.14,.016,.2,mat(d.c),[0,0,.25]);if(h=="fullface")ball(hd,V(.1,.015),.07,metal('#3bd1c5',.08),[.7,.6,1.5])}
 if(h=="space"){ball(hd,V(0,0),.21,new T.MeshStandardMaterial({color:col('#9fd8ff'),metalness:.9,roughness:.04,envMap,transparent:true,opacity:.3,envMapIntensity:2}));add(hd,new T.TorusGeometry(.14,.035,12,40),metal('#c9ced8'),V(0,-.17),[1.57,0,0]);cap(hair)}
 if(h=="helm"){const m=metal('#636a76',.35);cap(m,.15,1.7);add(hd,new T.CylinderGeometry(.148,.125,.19,32),m,V(0,-.055));box(hd,V(.143,.005),.02,.028,.19,glowM('#ff2a2a'));box(hd,V(.148,-.05),.015,.16,.022,metal('#3a3f48'));for(const s of[-1,1])tube(hd,[V(0,.09,s*.13),V(-.02,.17,s*.22),V(-.1,.25,s*.23)],.022,metal('#b8ac90'))}
 if(h=="mask"){const m=mat('#4b4a40',{roughness:.9,bumpMap:weave,bumpScale:.04});ball(hd,V(.02,-.01),.128,m,[1,1.13,.98]);for(const s of[-1,1]){add(hd,new T.TorusGeometry(.032,.01,8,24),metal('#777'),V(.138,.025,s*.047),[0,1.57,0]);ball(hd,V(.135,.025,s*.047),.028,glowM(d.c),[.4,1,1])}rod(hd,V(.11,-.07),V(.2,-.1),.045,metal('#44483f',.5));for(let i=0;i<6;i++)rod(hd,V(.142,.1-i*.012,-.012),V(.142,.09-i*.012,.012),.003,black)}
 if(h=="tophat"){cap(hair);ball(hd,V(-.11,-.01),.08,hair);add(hd,new T.CylinderGeometry(.17,.17,.016,32),black,V(-.01,.13),[0,0,.08]);add(hd,new T.CylinderGeometry(.11,.1,.18,32),black,V(-.018,.22),[0,0,.08]);add(hd,new T.TorusGeometry(.103,.018,8,32),metal('#b98a3c'),V(-.012,.155),[1.57,.08,0])}
 if(h=="fila"){cap(cloth('#1c6b4e'),.135,1.45);ball(hd,V(-.07,.125,.05),.08,cloth('#1c6b4e'),[1.2,.8,1])}
 if(has('beard')){const m=mat(h=="bald"?'#241a14':d.hair,{roughness:1,bumpMap:weave,bumpScale:.05});for(let i=0;i<30;i++){const a=rnd(-1.5,1.5);ball(hd,V(Math.cos(a)*.095+.005,-.085-rnd(0,.05)*Math.cos(a),Math.sin(a)*.095),rnd(.018,.03),m)}rod(hd,V(.125,-.045,-.035),V(.125,-.045,.035),.011,m)}
 if(has('goggles')){const up=h!="bald";add(hd,new T.TorusGeometry(.12,.012,8,48),black,V(0,up?.085:.03),[1.57,up?.2:0,0],[h=="mx"?1.4:1.02,h=="mx"?1.42:1,1]);const gx=h=="mx"?.17:.12;for(const s of[-1,1]){const y=up?.11:.028;add(hd,new T.TorusGeometry(.033,.01,8,24),metal('#8a6b42'),V(gx,y,s*.042),[0,1.57,0]);ball(hd,V(gx,y,s*.042),.03,metal('#e08a30',.08),[.35,1,1])}}
 if(has('visor'))add(hd,new T.CylinderGeometry(.127,.127,.052,32,1,true,.3,2.55),new T.MeshStandardMaterial({color:col(d.glow||d.glowLine),metalness:.9,roughness:.08,envMap,transparent:true,opacity:.75,side:T.DoubleSide}),V(.008,.025));
 if(has('monocle')){add(hd,new T.TorusGeometry(.026,.006,8,24),metal('#d9ad55'),V(.128,.025,.042),[0,1.57,0]);tube(hd,[V(.128,0,.05),V(.09,-.1,.1),V(0,-.16,.09)],.003,metal('#d9ad55'))}
 if(has('crown'))for(let i=0;i<9;i++){const a=(i-4)*.33;rod(hd,V(.03-Math.abs(i-4)*.02,.1,Math.sin(a)*.11),V(-.02-Math.abs(i-4)*.02,.25-Math.abs(i-4)*.016,Math.sin(a)*.21),.018,metal('#f0bd48',.2),.002)}
 if(has('bandana')){add(hd,new T.TorusGeometry(.121,.022,8,40),cloth('#c4202c'),V(-.005,.083),[1.57,.25,0],[1,.96,1]);for(const s of[-1,1])ball(hd,V(-.02+s*.03,.17),.03,cloth('#c4202c'),[1,1.5,.5])}
 if(has('scarf')){add(man,new T.TorusGeometry(.085,.045,10,32),cloth(d.scarf),V(sh.x+.04,sh.y+.07),[1.4,0,0]);}
 // flowing cloth
 anim.flags=[];
 const flag=(c,w,len,at,side)=>{const geo=new T.PlaneGeometry(len,w,20,8);geo.translate(-len/2,0,0);const m=add(man,geo,new T.MeshStandardMaterial({color:col(c),roughness:.85,side:T.DoubleSide,bumpMap:weave,bumpScale:.02}),at,[side?0:-1.5708,0,0]);anim.flags.push({mesh:m,geo,base:geo.attributes.position.array.slice(),len,side})};
 if(has('cape'))flag(d.cape,.5,.95,V(sh.x-.14,sh.y-.02));
 if(has('coat'))for(const s of[-1,1])flag(d.cape,.3,.7,V(hip.x-.08,hip.y+.04,s*.14));
 if(has('scarf'))flag(d.scarf,.13,.75,V(sh.x-.06,sh.y+.07,.07),true);
 if(has('agbada')){flag(d.cape,.72,.55,V(sh.x-.1,sh.y-.03));for(const s of[-1,1])ball(man,along(.72).add(V(0,0,s*.2)),.14,cloth(d.cape),[1,1.3,.8])}
 // gear
 const back=along(.62).add(V(-.21,.03,0));
 if(has('katana'))for(const s of[-1,1]){const a=back.clone().add(V(.02,-.3,s*.2)),b=back.clone().add(V(-.02,.36,-s*.15));rod(man,a,b,.022,mat('#14080a',{roughness:.25}));rod(man,b,b.clone().add(b.clone().sub(a).multiplyScalar(.28)),.02,cloth('#8d1f2e'));add(man,new T.TorusGeometry(.03,.01,8,16),metal('#d0a24a'),b,[1.1,0,0])}
 if(has('tank'))for(const s of[-1,1]){rod(man,back.clone().add(V(0,-.16,s*.08)),back.clone().add(V(.06,.16,s*.08)),.065,metal('#dfe3ea'));tube(man,[back.clone().add(V(.06,.17,s*.08)),V(sh.x-.08,sh.y+.22,s*.14),V(hd.position.x-.08,hd.position.y-.14,s*.1)],.014,black)}
 if(has('cans'))for(const s of[-1,1])for(let i=0;i<2;i++){const c=V(xr-.02+i*.24,rr+.3,s*.24);box(g,c,.19,.27,.11,mat(i?'#57603a':'#7d4a2a',{metalness:.6,roughness:.55}));rod(g,c.clone().add(V(0,.13,0)),c.clone().add(V(0,.19,0)),.025,black)}
 if(has('packs')){for(const s of[-1,1])ball(g,V(xr+.02,rr+.26,s*.25),.17,cloth('#3f5a46'),[1.4,1.1,.7]);rod(g,V(xr,rr+.57,-.3),V(xr,rr+.57,.3),.1,cloth('#a8562e'))}
 if(has('yams')){box(g,V(xr-.06,S.y-.1),.5,.04,.4,metal('#555'));for(let i=0;i<3;i++){const y=S.y+.02+i*.22,x=xr-.12-i*.015;add(g,new T.CylinderGeometry(.24,.18,.18,24,3,true),mat('#a8743a',{side:T.DoubleSide,bumpMap:weave,bumpScale:.08}),V(x,y));add(g,new T.TorusGeometry(.24,.022,8,32),mat('#7d5126'),V(x,y+.09),[1.57,0,0]);for(let j=0;j<6;j++)ball(g,V(x+rnd(-.1,.1),y+.07,rnd(-.12,.12)),.055,mat('#7a5634',{roughness:1,bumpMap:weave,bumpScale:.1}),[2.1,.9,.9])}}
 if(has('chart')){box(g,V(H.x+.07,H.y+.07),.07,.11,.17,black);box(g,V(H.x+.03,H.y+.075),.008,.08,.13,mat('#f5efd8'));box(g,V(head.x+.12,head.y+.07),.06,.2,.24,paint,[0,0,-.2])}
 if(has('skull')){const bone=mat('#d8ceb4',{roughness:.6});const c=V(H.x+.3,H.y-.12);ball(g,c,.11,bone,[1.1,.95,1]);ball(g,c.clone().add(V(.12,-.05,0)),.065,bone,[1.8,.8,.9]);for(const s of[-1,1]){ball(g,c.clone().add(V(.095,.02,s*.05)),.025,glowM('#ff2a2a'));rod(g,c.clone().add(V(-.02,.07,s*.06)),c.clone().add(V(-.1,.19,s*.1)),.035,bone,.002);for(let i=0;i<3;i++)rod(g,c.clone().add(V(.13+i*.04,-.08,s*.035)),c.clone().add(V(.13+i*.04,-.14,s*.035)),.009,bone,.001)}}
 if(has('lantern')){const c=V(xf+.12,r*2+.08);tube(g,[V(head.x,head.y),V(c.x-.1,c.y+.3),V(c.x,c.y+.14)],.012,black);ball(g,c,.065,glowM('#ffb347'),[1,1.3,1]);for(const y of[-.1,.1])add(g,new T.CylinderGeometry(.06,.07,.035,16),metal('#333'),c.clone().add(V(0,y,0)))}
 if(has('mud'))for(let i=0;i<70;i++){const x=Math.random()<.5?xr:xf,a=rnd(0,3.14);ball(g,V(x+Math.cos(a)*rnd(.2,.52),r+Math.sin(a)*rnd(.1,.55),rnd(-.14,.14)),rnd(.008,.022),mat('#4a3423',{roughness:.4}))}
 anim.moving=[...pedals.flatMap(p=>[p.arm,p.pad]),...legs.flatMap(L=>[L.thigh,L.shin,L.knee,L.boot,L.cuff])];
 return{bike:g,man,anim,hip:V(S.x+.02,S.y+.1)}}

