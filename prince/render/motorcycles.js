// The motorcycles. x points forward, y is up, z is across the bike.
// r/rr front and rear wheel radius, th tyre thickness, wb wheelbase,
// S seat, H handlebars, B footpegs
const BIKES={
 neon:     {th:.09, r:.45,wb:1.6, S:[-.34,1.00],H:[.46,1.08],B:[-.08,.44],spokes:6, electric:1},
 scrambler:{th:.125,r:.48,wb:1.6, S:[-.30,1.04],H:[.44,1.24],B:[0,.46],   spokes:24,knob:1},
 emoto:    {th:.11, r:.45,wb:1.65,S:[-.34,.98], H:[.46,1.16],B:[0,.45],   spokes:16,electric:1},
 cafe:     {th:.095,r:.45,wb:1.6, S:[-.36,.98], H:[.45,1.10],B:[-.02,.42],spokes:9},
 bobber:   {th:.11, r:.45,wb:1.75,S:[-.36,.90], H:[.38,1.22],B:[.18,.40], spokes:28},
 snow:     {th:.15, r:.50,wb:1.65,S:[-.32,1.06],H:[.44,1.25],B:[0,.48],   spokes:18,knob:1},
 enduro:   {th:.09, r:.51,wb:1.6, S:[-.30,1.14],H:[.45,1.35],B:[0,.53],   spokes:24,knob:1},
 steam:    {th:.07, r:.52,wb:1.75,S:[-.36,1.02],H:[.44,1.24],B:[.10,.44], spokes:32},
 supermoto:{th:.085,r:.44,wb:1.48,S:[-.28,1.06],H:[.42,1.26],B:[-.02,.48],spokes:7, knob:1},
 iron:     {th:.14, r:.47,wb:1.85,S:[-.38,.95], H:[.42,1.24],B:[.18,.42], spokes:9},
 rover:    {th:.12, r:.44,wb:1.65,S:[-.34,1.00],H:[.46,1.14],B:[0,.46],   spokes:0, electric:1},
 rally:    {th:.09, r:.52,wb:1.65,S:[-.30,1.17],H:[.46,1.38],B:[0,.55],   spokes:18,knob:1},
 night:    {th:.10, r:.45,wb:1.75,S:[-.36,.92], H:[.38,1.20],B:[.16,.40], spokes:5, electric:1},
 super:    {th:.095,r:.43,wb:1.55,S:[-.36,1.02],H:[.44,1.03],B:[-.18,.48],spokes:5},
 okada:    {th:.08, r:.43,wb:1.55,S:[-.22,.96], H:[.45,1.18],B:[.10,.42], spokes:9}};

// ---------- smooth surfaces
// joins rings of points into one closed, smoothly shaded skin
function skin(g,rings,m){
 const n=rings[0].length,count=rings.length*n+2,pos=new Float32Array(count*3),uv=new Float32Array(count*2),idx=[];
 rings.forEach((ring,i)=>ring.forEach((p,k)=>{const at=i*n+k;pos.set([p.x,p.y,p.z],at*3);uv.set([i/rings.length*4,k/n*4],at*2)}));
 for(const[at,ring]of[[count-2,rings[0]],[count-1,rings[rings.length-1]]]){const c=ring.reduce((a,p)=>a.add(p),V(0,0,0)).multiplyScalar(1/n);pos.set([c.x,c.y,c.z],at*3)}
 const last=(rings.length-1)*n;
 for(let k=0;k<n;k++){const j=(k+1)%n;
  for(let i=0;i<rings.length-1;i++){const a=i*n+k,b=a+n,c=i*n+j,d=c+n;idx.push(a,b,c,c,b,d)}
  idx.push(count-2,k,j,count-1,last+j,last+k)}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('uv',new T.BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
 return add(g,geo,m)}
// a sculpted body panel: each station is [x, top, bottom, half width]
function loft(g,st,m,pow=2.5,z=0){
 const around=few(22,12),sub=detail==1?5:2,P=[];
 for(let i=0;i<st.length-1;i++){const a=st[Math.max(0,i-1)],b=st[i],c=st[i+1],e=st[Math.min(st.length-1,i+2)];
  for(let k=0;k<sub;k++){const t=k/sub;P.push(b.map((v,j)=>.5*(2*v+(c[j]-a[j])*t+(2*a[j]-5*v+4*c[j]-e[j])*t*t+(3*v-a[j]-3*c[j]+e[j])*t*t*t)))}}
 P.push(st[st.length-1]);
 const bend=q=>Math.sign(q)*Math.pow(Math.abs(q),2/pow);
 return skin(g,P.map(([x,top,bottom,w])=>Array.from({length:around},(_,k)=>{const a=k/around*6.2832;return V(x,(top+bottom)/2+(top-bottom)/2*bend(Math.sin(a)),z+Math.max(.004,w)*bend(Math.cos(a)))})),m)}
// a curved mudguard hugging a wheel, from angle a0 to a1
function fender(g,cx,cy,R,a0,a1,w,m){
 const steps=few(22,9),cross=[-1,-.6,0,.6,1],rings=[];
 for(let i=0;i<=steps;i++){const a=a0+(a1-a0)*i/steps,taper=1-Math.pow(Math.abs(i/steps*2-1),4)*.45,at=(u,drop)=>{const rad=R-u*u*.045-drop;return V(cx+Math.cos(a)*rad,cy+Math.sin(a)*rad,u*w*taper)};
  rings.push([...cross.map(u=>at(u,0)),...[...cross].reverse().map(u=>at(u,.014))])}
 return skin(g,rings,m)}
function wheel(g,x,r,d,o){const w=new T.Group();w.position.set(x,r,0);g.add(w);
 const th=o.th,rub=mat('#0c0c0e',{roughness:.9,normalMap:grainN});
 add(w,torusG(r-th,th,18,56),rub,null,null,[1,1,o.knob?1:1.18]);
 // tread grooves and valve
 if(!o.knob&&detail==1)for(let i=0;i<40;i++){const a=i/40*6.283;for(const s of[-1,1])box(w,V(Math.cos(a+s*.04)*(r-th*.15-.004),Math.sin(a+s*.04)*(r-th*.15-.004),s*th*.5),.012,.012,th*.7,mat('#050506',{roughness:1}),[s*.5,0,a-1.5708])}
 rod(w,V(r-th*2.1,0,0),V(r-th*2.7,0,0),.008,metal('#c9ced6'));
 const rimCol={emoto:'#d8a23a',iron:'#3a3d44',steam:'#b98a3c',night:'#22262a',super:'#e3b341',enduro:'#22252b',supermoto:'#19c4d8',cafe:'#23252a'}[d.b]||'#c9ced6';
 const rim=d.b=="neon"?glowM(d.glow):metal(rimCol,.22);
 const inner=r-th*1.9;
 // a deep rim: polished lips on both sides of a dark barrel
 add(w,cylG(inner+.012,inner+.012,th*1.25,40,1,true),metal('#2b2e35',.4),V(0,0,0),[1.5708,0,0]);
 for(const z of[-th*.66,th*.66])add(w,torusG(inner,.017,8,44),rim,V(0,0,z));
 if(d.b=="bobber")for(const z of[-th*1.02,th*1.02])add(w,torusG(r-th*1.3,.024,8,44),mat('#eee9dc',{roughness:.8}),V(0,0,z));
 // hub with end caps
 rod(w,V(0,0,-.11),V(0,0,.11),.058,metal('#777d87'));
 for(const z of[-.115,.115])add(w,cylG(.028,.028,.025,6),metal('#e8eef5'),V(0,0,z),[1.5708,0,0]);
 if(d.b=="rover"){for(let i=0;i<10;i++){const a=i/10*6.283;tube(w,[V(0,0),V(Math.cos(a+.3)*r*.45,Math.sin(a+.3)*r*.45),V(Math.cos(a)*inner,Math.sin(a)*inner)],.022,metal('#8d939e'))}}
 else if(o.spokes>12){const n=o.spokes,thin=n>20;for(let i=0;i<n;i++){const a=i/n*6.283,side=i%2?1:-1;rod(w,V(Math.cos(a+side*.5)*.05,Math.sin(a+side*.5)*.05,side*.085),V(Math.cos(a)*inner,Math.sin(a)*inner),thin?.0055:.018,thin?metal('#dfe3ea'):rim,thin?.0055:.008)}}
 // cast wheels: each arm splits towards the rim
 else for(let i=0;i<o.spokes;i++){const a=i/o.spokes*6.283;for(const s of[-1,1])rod(w,V(Math.cos(a)*.05,Math.sin(a)*.05),V(Math.cos(a+s*.17)*inner,Math.sin(a+s*.17)*inner),.026,rim,.012)}
 // drilled brake disc
 add(w,new T.RingGeometry(r*.2,r*.34,few(36,18)),mat('#a7adb6',{metalness:.95,roughness:.35,side:T.DoubleSide}),V(0,0,.118));
 add(w,torusG(r*.2,.012,8,32),metal('#3d4148'),V(0,0,.12));
 if(detail==1)for(let i=0;i<14;i++){const a=i/14*6.283;ball(w,V(Math.cos(a)*r*.27,Math.sin(a)*r*.27,.12),.008,mat('#17181c'),[1,1,.3])}
 // bought tyres carry a coloured ring on each side wall
 const ty=d.tyre;if(ty&&ty.ring){const m=ty.glow?glowM(ty.ring):ty.metal?metal(ty.ring,.2):mat(ty.ring,{roughness:.6});for(const z of[-th*1.1,th*1.1])add(w,torusG(r-th*1.15,.02,8,48),m,V(0,0,z))}
 const studs=d.x.includes('studs');
 if(o.knob||studs)for(let i=0;i<44;i++){const a=i/44*6.283;box(w,V(Math.cos(a)*(r-.008),Math.sin(a)*(r-.008),(i%2?1:-1)*th*.45),.035,.035,.045,studs?metal('#e8eef5'):rub,[0,0,a])}
 return w}

function makeBike(d){
 const g=new T.Group(),o=BIKES[d.b];
 const has=k=>d.x.includes(k);
 const th=o.th,r=o.r,rr=r,wb=o.wb,S=V(o.S[0],o.S[1]),H=V(o.H[0],o.H[1]),B=V(o.B[0],o.B[1]);
 const xr=-wb/2,xf=wb/2,top=S.y,is=(...k)=>k.includes(d.b);
 const paint=d.b=="scrambler"?mat(d.frame,{metalness:.6,roughness:.75,bumpMap:weave,bumpScale:.04}):d.b=="night"?mat(d.frame,{metalness:.55,roughness:.62}):mat(d.frame,{metalness:.55,roughness:.22});
 const chrome=metal('#aab1bc',.2),black=mat('#141418',{roughness:.7}),engine=metal('#4a4e57',.45),brass=metal('#b98a3c',.25),trim=mat(d.c,{metalness:.5,roughness:.3});
 const head=V(H.x+.03,H.y-.17);
 // everything that turns with the handlebars pivots about the steering head
 const front=new T.Group(),turns=new T.Group();front.position.copy(head);turns.position.set(-head.x,-head.y,-head.z);front.add(turns);g.add(front);
 const wheels=[[wheel(g,xr,rr,d,o),rr],[wheel(turns,xf,r,d,o),r]];
 const sz=th+.05;
 // ---- front end: forks, clamps, handlebars, grips, levers
 for(const s of[-1,1]){const low=V(xf,r,s*sz),up=V(head.x,head.y,s*.095),at=t=>low.clone().lerp(up,t);
  rod(turns,low,at(.5),.052,is("super","enduro","rally","supermoto")?black:engine);
  rod(turns,at(.45),at(1.08),.036,is("super","enduro","rally")?brass:chrome);
  rod(turns,at(.48),at(.54),.058,chrome);
  tube(turns,[V(head.x,head.y+.05,s*.04),V(H.x,H.y,s*.12),V(H.x,H.y,s*.24),V(H.x-.02,H.y,s*.3)],.019,chrome);
  rod(turns,V(H.x-.02,H.y,s*.22),V(H.x-.02,H.y,s*.34),.031,black);ball(turns,V(H.x-.02,H.y,s*.35),.022,chrome);
  box(turns,V(H.x,H.y,s*.2),.05,.05,.04,black);
  tube(turns,[V(H.x,H.y,s*.21),V(H.x+.07,H.y-.01,s*.25),V(H.x+.055,H.y-.025,s*.33)],.008,chrome);
  tube(turns,[V(H.x,H.y,s*.2),V(H.x+.16,H.y-.07,s*.1),V(head.x+.09,head.y-.1,s*.11),V(xf-(xf-head.x)*.3,r+.16,s*.13)],.006,black);
  // mirrors on road bikes
  if(!o.knob&&d.b!="steam"){tube(turns,[V(H.x,H.y,s*.23),V(H.x+.01,H.y+.09,s*.27),V(H.x-.02,H.y+.14,s*.34)],.008,black);ball(turns,V(H.x-.02,H.y+.15,s*.355),.042,black,[.5,.75,1.6]);ball(turns,V(H.x-.042,H.y+.15,s*.355),.036,metal('#9fc4e8',.05),[.2,.7,1.55])}
  ball(turns,V(H.x+.12,H.y-.2,s*.15),.024,glowM('#ff9a20'),[1.5,.9,.9]);
  // front brake caliper
  box(turns,V(xf-r*.29,r+r*.04,s*.135),.07,.13,.05,trim,[0,0,.2])}
 for(const t of[1,.72]){const p=V(xf,r,0).lerp(head,t);box(turns,p,.09,.035,.23,engine,[0,0,-Math.atan2(xf-head.x,head.y-r)*-1])}
 // instruments
 add(turns,cylG(.058,.05,.045,24),black,V(H.x+.05,H.y+.025),[0,0,-.6]);add(turns,cylG(.045,.045,.006,24),glowM('#1d4050'),V(H.x+.037,H.y+.048),[0,0,-.6]);
 // ---- frame, swing arm, rear suspension, footpegs
 for(const s of[-1,1]){tube(g,[V(head.x,head.y,s*.06),V(.15,.82,s*.13),V(S.x,S.y-.14,s*.11),V(S.x-.3,S.y-.1,s*.08)],.032,paint);
  tube(g,[V(head.x-.02,head.y-.08,s*.07),V(.3,.45,s*.12),V(-.12,.36,s*.12)],.028,paint);
  rod(g,V(xr,rr,s*sz),V(-.12,.5,s*.11),.052,d.b=="night"?black:chrome,.04);
  const a=V(xr,rr,s*sz),b=V(S.x-.2,S.y-.12,s*.12);rod(g,a,b,.02,black);rod(g,a.clone().lerp(b,.6),b,.034,engine);
  for(let i=1;i<9;i++){const t=.1+i*.06,p=a.clone().lerp(b,t);add(g,torusG(.04,.01,6,14),is("super","neon")?glowM(d.glow||d.glowLine):is("rally","enduro","supermoto")?trim:chrome,p,[1.5708,Math.atan2(a.x-b.x,b.y-a.y),0])}
  rod(g,V(B.x+.06,B.y-.06,s*.1),V(B.x+.06,B.y-.06,s*.3),.022,chrome);rod(g,V(B.x+.06,B.y-.06,s*.2),V(B.x+.06,B.y-.06,s*.31),.03,black);
  box(g,V(xr+r*.29,r+.03,s*.135),.07,.12,.045,trim,[0,0,-.3]);
  ball(g,V(xr-.12,S.y-.2,s*.13),.024,glowM('#ff9a20'),[1.5,.9,.9])}
 // gear lever and side stand
 tube(g,[V(-.02,.4,-.16),V(B.x+.14,B.y-.08,-.22),V(B.x+.18,B.y-.08,-.27)],.012,chrome);
 tube(g,[V(-.08,.38,-.14),V(-.22,.3,-.2),V(-.3,.22,-.25)],.016,black);
 // ---- chain: separate links round both sprockets
 {const a=V(-.12,.46),b=V(xr,rr),ra=.065,rb=.115,link=(x,y,ang)=>box(g,V(x,y,-.12),.03,.014,.022,engine,[0,0,ang]);
  for(const[c,rad,from]of[[a,ra,-1.5708],[b,rb,1.5708]]){add(g,torusG(rad-.012,.012,6,24),metal('#5c616a'),V(c.x,c.y,-.12));
   const n=few(12,6);for(let i=0;i<=n;i++){const t=from+i/n*3.1416;link(c.x+Math.cos(t)*rad,c.y+Math.sin(t)*rad,t+1.5708)}}
  const n=few(18,9);for(const u of[1,-1])for(let i=1;i<n;i++){const t=i/n;link(a.x+(b.x-a.x)*t,a.y+u*ra+(b.y+u*rb-a.y-u*ra)*t,Math.atan2(b.y+u*rb-a.y-u*ra,b.x-a.x))}}
 // ---- power unit
 if(o.electric){loft(g,[[-.28,.62,.4,.08],[-.2,.74,.36,.125],[.06,.78,.36,.13],[.24,.68,.38,.12],[.33,.56,.46,.07]],d.b=="night"?black:paint,4);
  for(const s of[-1,1]){for(let i=0;i<5;i++)box(g,V(0,.44+i*.058,s*.13),.4-i*.02,.012,.012,d.b=="night"?engine:glowM(d.glow));
   add(g,cylG(.11,.11,.04,28),engine,V(-.12,.46,s*.13),[1.5708,0,0]);add(g,torusG(.09,.02,8,28),chrome,V(-.12,.46,s*.15))}}
 else if(d.b=="steam"){rod(g,V(-.36,.62),V(.34,.62),.19,brass);
  for(const x of[-.3,-.08,.14,.3]){add(g,torusG(.193,.014,8,32),metal('#5b4420'),V(x,.62),[0,1.5708,0]);if(detail==1)for(let i=0;i<10;i++){const a=i*.628;ball(g,V(x,.62+Math.cos(a)*.205,Math.sin(a)*.205),.012,brass)}}
  ball(g,V(.35,.62),.17,brass,[.45,1,1]);ball(g,V(.42,.62),.055,glowM('#ff8a2a'),[.3,1,1]);
  rod(g,V(.18,.78),V(.2,1.02),.045,metal('#3a2c18'));add(g,torusG(.05,.016,8,24),brass,V(.2,1.03),[1.5708,0,0]);
  for(const s of[-1,1]){rod(g,V(-.3,.45,s*.2),V(.1,.45,s*.2),.06,engine);rod(g,V(.1,.45,s*.2),V(xr,rr,s*.17),.016,chrome);
   add(g,torusG(.045,.012,8,24),brass,V(-.05,.66,s*.2));ball(g,V(-.05,.66,s*.195),.038,mat('#f5efd8'),[1,1,.3]);
   tube(g,[V(-.34,.62,s*.1),V(-.42,.82,s*.16),V(-.1,.86,s*.17),V(.18,.8,s*.1)],.018,metal('#b5673a'))}
  rod(g,V(-.3,.46,-.19),V(xr-.2,.42,-.19),.04,brass)}
 else{loft(g,[[-.27,.5,.42,.08],[-.18,.58,.34,.12],[.04,.6,.33,.115],[.2,.54,.38,.09],[.25,.5,.42,.05]],engine,3.5);
  for(const s of[-1,1]){add(g,cylG(.13,.13,.05,28),chrome,V(-.06,.46,s*.13),[1.5708,0,0]);add(g,torusG(.1,.012,8,28),engine,V(-.06,.46,s*.158));add(g,cylG(.05,.05,.07,20),engine,V(-.06,.46,s*.15),[1.5708,0,0])}
  for(const a of[-.45,.45]){const at=t=>V(-Math.sin(a)*.18-Math.sin(a)*t,.6+Math.cos(a)*t,0);
   rod(g,at(0),at(.16),.075,engine);for(let i=0;i<6;i++)add(g,cylG(.115-i*.005,.115-i*.005,.012,24),metal('#9aa0ab',.35),at(.01+i*.028),[0,0,a]);
   add(g,cylG(.07,.085,.045,20),chrome,at(.185),[0,0,a]);tube(g,[at(.19),V(at(.19).x+.05,.86,.09),V(.12,.62,.12)],.006,mat('#b3202a'))}
  // air cleaner
  add(g,cylG(.085,.085,.07,24),chrome,V(.02,.66,.15),[1.5708,0,0]);add(g,cylG(.045,.045,.08,16),black,V(.02,.66,.15),[1.5708,0,0]);
  // exhausts
  const high=is("rally","enduro","scrambler","supermoto"),under=d.b=="super";
  for(const s of is("iron","bobber")||under?[-1,1]:[1]){
   const end=under?V(S.x-.3,S.y-.2,s*.08):V(xr-.22,high?.92:.42,s*.2),mid=V((-.2+end.x)/2,under?.72:(high?.74:.35),s*(under?.12:.2));
   tube(g,[V(.2,.62,s*.11),V(.36,.4,s*.17),V(.18,.3,s*.19),V(-.2,high?.55:.31,s*.19),mid],.032,chrome);
   const can=metal(d.b=="iron"?'#33363d':'#b9bec8',.3),a=mid,b=a.clone().lerp(end,.18);
   rod(g,a,b,.034,can,.072);rod(g,b,end,.072,can,.066);
   const dir=end.clone().sub(a).normalize();rod(g,end,end.clone().addScaledVector(dir,.04),.074,chrome,.06);rod(g,end.clone().addScaledVector(dir,.03),end.clone().addScaledVector(dir,.047),.045,black);
   if(high)for(const t of[.35,.55,.75]){const p=b.clone().lerp(end,t);box(g,V(p.x,p.y,p.z+s*.072),.09,.035,.008,black,[0,0,Math.atan2(end.y-b.y,end.x-b.x)])}}}
 // ---- bodywork
 const seatM=mat(is("bobber","cafe","steam","scrambler")?'#4a2618':'#141318',{roughness:.82,bumpMap:weave,bumpScale:.012});
 const saddle=(st)=>{loft(g,st,seatM,2.8);for(const s of[-1,1])tube(g,st.map(p=>V(p[0],p[1]-.028,s*p[3]*.97)),.005,mat(d.c,{roughness:.6}))};
 const tank=(st,pow=2.3)=>{loft(g,st,paint,pow);add(g,cylG(.044,.044,.022,24),chrome,V(st[2][0],st[2][1]+.004));add(g,cylG(.02,.02,.03,6),black,V(st[2][0],st[2][1]+.008))};
 const stripe=(pts)=>{for(const s of[-1,1])tube(g,pts.map(p=>V(p[0],p[1],s*p[2])),.008,trim)};
 if(d.b=="super"){
  // full fairing, humped tank and sharp tail
  loft(g,[[-.16,.6,.34,.11],[.06,.82,.22,.19],[.3,top-.04,.25,.215],[H.x-.02,H.y-.02,.46,.215],[H.x+.2,H.y-.01,H.y-.2,.17],[xf+.03,H.y-.09,H.y-.24,.09],[xf+.13,H.y-.17,H.y-.21,.02]],paint,3);
  for(const s of[-1,1]){tube(g,[V(-.05,.52,s*.17),V(.28,.66,s*.2),V(H.x+.16,H.y-.14,s*.19)],.011,glowM(d.glowLine));
   for(let i=0;i<4;i++)box(g,V(.14+i*.055,.5,s*.19),.02,.14,.012,black,[0,0,-.5]);
   loft(g,[[H.x+.1,H.y-.14,H.y-.165,.02],[H.x+.2,H.y-.14,H.y-.165,.07],[H.x+.3,H.y-.16,H.y-.175,.03]],black,3,s*.21)}
  tank([[-.14,top-.08,top-.16,.07],[-.02,top+.04,top-.2,.12],[.14,top+.09,top-.18,.135],[.27,top+.03,top-.14,.1],[.34,top-.05,top-.12,.05]]);
  loft(g,[[H.x+.07,H.y+.01,H.y-.04,.11],[H.x+.15,H.y+.11,H.y-.05,.1],[H.x+.24,H.y+.04,H.y-.08,.06]],mat('#10151c',{metalness:.9,roughness:.04,transparent:true,opacity:.7}),2.2);
  saddle([[S.x-.24,top+.03,top-.06,.06],[S.x-.06,top+.01,top-.1,.11],[S.x+.16,top-.02,top-.12,.09]]);
  loft(g,[[S.x-.55,top+.14,top+.1,.015],[S.x-.4,top+.12,top-.01,.085],[S.x-.22,top+.03,top-.14,.12],[S.x-.04,top-.08,top-.18,.09]],paint,3)}
 else if(is("enduro","supermoto","rally")){
  tank([[-.2,top-.08,top-.2,.06],[-.06,top+.02,top-.22,.11],[.12,top+.07,top-.3,.13],[.28,top+.02,top-.3,.1],[.4,top-.1,top-.24,.05]],2.8);
  // radiator shrouds and side plates
  for(const s of[-1,1]){loft(g,[[.02,top-.06,top-.2,.012],[.2,top-.02,top-.34,.028],[.38,top-.1,top-.4,.022],[.5,top-.24,top-.36,.008]],mat(d.c,{roughness:.35,metalness:.2}),3,s*.155);
   loft(g,[[S.x-.3,top-.08,top-.2,.008],[S.x-.12,top-.06,top-.32,.018],[S.x+.08,top-.12,top-.26,.008]],mat('#f3efe4',{roughness:.4}),3,s*.13)}
  saddle([[S.x-.3,top+.04,top-.04,.05],[S.x-.12,top+.02,top-.08,.085],[S.x+.12,top+.0,top-.09,.085],[S.x+.34,top+.04,top-.06,.05]]);
  loft(g,[[S.x-.55,top+.08,top+.04,.03],[S.x-.4,top+.06,top-.04,.075],[S.x-.22,top+.0,top-.12,.08]],paint,3);
  // headlamp mask with its number plate
  loft(turns,[[H.x+.1,H.y-.02,H.y-.2,.09],[H.x+.18,H.y-.03,H.y-.21,.1],[H.x+.23,H.y-.07,H.y-.17,.05]],paint,3.5);
  if(d.b=="rally"){loft(turns,[[H.x+.08,H.y+.04,H.y-.06,.12],[H.x+.13,H.y+.22,H.y-.04,.115],[H.x+.19,H.y+.14,H.y-.05,.08]],paint,3);
   for(const s of[-1,1])loft(g,[[.02,.72,.5,.012],[.18,.76,.46,.04],[.34,.66,.48,.012]],paint,3,s*.16)}
  for(const s of[-1,1])loft(turns,[[H.x-.02,H.y+.05,H.y-.03,.012],[H.x+.04,H.y+.055,H.y-.035,.05],[H.x+.1,H.y+.03,H.y-.01,.015]],paint,2.5,s*.3)}
 else if(d.b=="rover"){
  tank([[-.24,top-.14,top-.24,.07],[-.1,top+.03,top-.26,.13],[.14,top+.07,top-.28,.15],[.36,top+.0,top-.28,.13],[.52,top-.14,top-.22,.06]],3.5);
  saddle([[S.x-.3,top+.02,top-.05,.07],[S.x-.08,top+.0,top-.09,.11],[S.x+.14,top-.02,top-.1,.09]]);
  loft(g,[[S.x-.52,top+.08,top-.02,.04],[S.x-.34,top+.02,top-.16,.12],[S.x-.04,top-.1,top-.2,.1]],paint,3.5);
  for(const s of[-1,1]){loft(g,[[xr-.16,.9,.78,.02],[xr-.04,.98,.74,.075],[xr+.22,.97,.75,.075],[xr+.34,.9,.82,.03]],paint,3.5,s*.23);box(g,V(xr+.08,.86,s*.31),.3,.035,.008,glowM(d.glow));
   tube(g,[V(S.x,top-.16,s*.14),V(.05,top-.1,s*.155),V(.4,top-.16,s*.135)],.012,glowM(d.glow))}
  rod(g,V(xr,.95),V(xr-.15,1.6),.008,chrome);ball(g,V(xr-.15,1.6),.03,glowM(d.glow))}
 else if(d.b=="okada"){
  tank([[-.02,top-.04,top-.14,.06],[.08,top+.06,top-.16,.11],[.2,top+.08,top-.16,.125],[.32,top+.02,top-.14,.1],[.4,top-.08,top-.12,.04]]);
  // long two-up seat, side covers, carrier and crash bars
  saddle([[S.x-.46,top+.02,top-.06,.08],[S.x-.24,top+.02,top-.09,.11],[S.x+.04,top-.01,top-.1,.11],[S.x+.24,top+.0,top-.09,.075]]);
  for(const s of[-1,1]){loft(g,[[S.x-.38,top-.08,top-.14,.008],[S.x-.14,top-.08,top-.3,.03],[S.x+.18,top-.12,top-.28,.01]],paint,3,s*.11);
   rod(g,V(S.x-.66,top+.04,s*.12),V(S.x-.4,top+.04,s*.12),.012,chrome);rod(g,V(S.x-.5,top+.04,s*.12),V(S.x-.34,top-.2,s*.12),.012,chrome);
   tube(g,[V(.3,.66,s*.12),V(.42,.56,s*.3),V(.34,.34,s*.3),V(.14,.34,s*.14)],.016,chrome)}
  for(const x of[S.x-.66,S.x-.54,S.x-.42])rod(g,V(x,top+.04,-.12),V(x,top+.04,.12),.01,chrome)}
 else{
  const low=is("bobber","night","iron"),long=is("bobber","night")?.08:0,w=is("iron")?1.15:1;
  tank(low?[[-.2-long,top-.12,top-.18,.04],[-.06,top+.02,top-.2,.1*w],[.14,top+.1,top-.2,.145*w],[.3,top+.08,top-.16,.13*w],[.4,top-.02,top-.1,.05]]
     :[[S.x+.18,top-.04,top-.15,.07],[S.x+.31,top+.03,top-.21,.11],[H.x-.29,top+.11,top-.21,.15],[H.x-.14,top+.09,top-.17,.14],[H.x-.04,top-.0,top-.11,.05]],low?2.1:is("neon")?3.6:2.4);
  if(d.b=="cafe"){saddle([[S.x-.2,top+.03,top-.07,.08],[S.x+.02,top-.01,top-.1,.11],[S.x+.2,top-.01,top-.09,.085]]);
   loft(g,[[S.x-.48,top+.01,top-.04,.02],[S.x-.4,top+.11,top-.08,.09],[S.x-.26,top+.1,top-.1,.11],[S.x-.18,top+.03,top-.09,.09]],paint,2.4);
   stripe([[S.x+.2,top-.05,.092],[-.02,top+.01,.14],[H.x-.14,top+.01,.14]])}
  else if(is("bobber","steam")){saddle([[S.x-.2,top+.04,top-.02,.06],[S.x-.08,top+.02,top-.06,.14],[S.x+.08,top+.01,top-.05,.1],[S.x+.2,top+.03,top-.02,.035]]);
   for(const s of[-1,1])for(let i=0;i<4;i++)add(g,torusG(.028,.008,6,12),chrome,V(S.x-.12,top-.09-i*.022,s*.08),[1.5708,0,0]);
   if(d.b=="bobber")stripe([[-.18,top-.1,.075],[.08,top-.01,.142],[.34,top-.03,.11]])}
  else if(is("neon","emoto")){saddle([[S.x-.24,top+.03,top-.05,.06],[S.x-.06,top+.0,top-.09,.11],[S.x+.18,top-.01,top-.11,.085]]);
   loft(g,[[S.x-.54,top+.13,top+.09,.01],[S.x-.4,top+.11,top-.02,.08],[S.x-.22,top+.02,top-.12,.11],[S.x-.02,top-.09,top-.17,.08]],paint,3.6);
   for(const s of[-1,1]){loft(g,[[.04,top-.1,top-.2,.01],[.22,top-.02,top-.3,.026],[.42,top-.1,top-.34,.01]],paint,3.4,s*.15);tube(g,[V(S.x-.5,top+.09,s*.04),V(S.x-.24,top-.03,s*.112),V(S.x+.02,top-.12,s*.09)],.009,glowM(d.glow))}}
  else if(d.b=="snow"){saddle([[S.x-.34,top+.01,top-.05,.08],[S.x-.12,top+.01,top-.09,.125],[S.x+.14,top-.02,top-.11,.1]]);
   for(const s of[-1,1])loft(g,[[.1,top-.06,top-.24,.01],[.28,top+.0,top-.36,.04],[.46,top-.1,top-.3,.012]],paint,3,s*.17);
   loft(turns,[[H.x+.12,r*2+.14,r*2+.09,.09],[H.x+.3,r*2+.15,r*2+.11,.07],[xf+.22,r*2+.08,r*2+.06,.015]],paint,3)}
  else{saddle([[S.x-.36,top+.02,top-.05,.08],[S.x-.14,top+.01,top-.09,.11],[S.x+.1,top-.02,top-.11,.095],[S.x+.22,top-.01,top-.08,.05]]);
   for(const s of[-1,1])loft(g,[[S.x-.1,top-.14,top-.3,.008],[S.x+.08,top-.14,top-.36,.03],[S.x+.24,top-.18,top-.3,.008]],paint,3,s*.11);
   if(d.b=="scrambler")stripe([[-.14,top-.06,.085],[H.x-.29,top+.05,.152],[H.x-.14,top+.04,.142]])}}
 // ---- lamps
 if(d.b!="super"){const c=V(H.x+.15,H.y-.14),shellM=is("emoto","night")?paint:chrome;
  if(is("neon")){loft(turns,[[H.x+.08,H.y-.08,H.y-.2,.05],[H.x+.18,H.y-.07,H.y-.21,.085],[H.x+.235,H.y-.1,H.y-.18,.07]],paint,4);box(turns,V(H.x+.243,H.y-.14),.012,.04,.12,glowM(d.glow))}
  else{ball(turns,c,.11,shellM,[1.05,1,1]);ball(turns,V(H.x+.215,H.y-.14),.083,glowM(d.glow||'#fff1c4'),[.55,1,1]);add(turns,torusG(.088,.014,8,32),chrome,V(H.x+.228,H.y-.14),[0,1.5708,0])}}
 else for(const s of[-1,1])ball(g,V(xf+.075,H.y-.2,s*.055),.035,glowM('#eaf4ff'),[1.4,.6,1.3]);
 ball(g,V(xr-.12,S.y-.14),.04,glowM('#ff2030'),[1,.8,2]);box(g,V(xr-.095,S.y-.14),.03,.06,.17,black);
 // number plate on its bracket
 box(g,V(xr-.22,S.y-.28),.02,.12,.22,mat('#f5f3ea'),[0,0,.25]);box(g,V(xr-.234,S.y-.277),.006,.05,.16,mat('#1c2a55'),[0,0,.25]);rod(g,V(xr-.21,S.y-.24),V(xr-.08,S.y-.16),.012,black);
 // windshield
 if(d.b=="snow")loft(turns,[[H.x+.13,H.y+.0,H.y-.07,.15],[H.x+.13,H.y+.2,H.y-.02,.13],[H.x+.17,H.y+.28,H.y+.2,.07]],mat('#bfe4ff',{metalness:.6,roughness:.05,transparent:true,opacity:.4}),3);
 // ---- mudguards
 if(is("bobber","okada","iron","night","scrambler","snow","steam")){const deep=is("bobber","iron","night");
  fender(g,xr,r,r+.075,deep?.35:.6,deep?2.75:2.5,th*1.25,paint);fender(turns,xf,r,r+.07,.75,is("bobber")?2.6:2.3,th*1.15,paint)}
 if(is("neon","cafe","emoto","super"))fender(turns,xf,r,r+.055,.85,2.35,th*1.2,paint);
 if(is("rally","enduro","supermoto")){fender(turns,xf,r,r+.16,.75,2.25,th*1.3,paint);fender(g,xr,r,r+.15,1.35,2.6,th*1.2,paint)}
 // brace and hubs
 if(d.b=="supermoto")for(const[p,x]of[[g,xr],[turns,xf]])rod(p,V(x,r,-.27),V(x,r,.27),.03,chrome);
 // radiator
 if(!o.electric&&d.b!="steam"&&d.b!="bobber"){box(g,V(.3,.62),.06,.24,.26,black,[0,0,-.25]);for(let i=0;i<9;i++)box(g,V(.334+i*.0055-.022,.53+i*.023),.006,.006,.25,metal('#8d939e'),[0,0,-.25]);tube(g,[V(.3,.5,.1),V(.2,.42,.15),V(.06,.46,.15)],.018,black)}
 for(const s of[-1,1])for(let i=0;i<6&&detail==1;i++){const a=i*1.047;ball(g,V(-.06+Math.cos(a)*.1,.46+Math.sin(a)*.1,s*.165),.011,metal('#e8eef5'))}
 return{g,wheels,o,r,rr,th,wb,xr,xf,S,H,B,head,paint,black,chrome,front,axis:V(head.x-xf,head.y-r,0).normalize()}}
