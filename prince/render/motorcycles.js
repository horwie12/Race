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

function wheel(g,x,r,d,o){const w=new T.Group();w.position.set(x,r,0);g.add(w);
 const th=o.th,rub=mat('#0c0c0e',{roughness:.9,normalMap:grainN});
 add(w,torusG(r-th,th,16,56),rub);
 // tread grooves and valve
 if(!o.knob&&detail==1)for(let i=0;i<40;i++){const a=i/40*6.283;for(const s of[-1,1])box(w,V(Math.cos(a+s*.04)*(r-.012),Math.sin(a+s*.04)*(r-.012),s*th*.45),.012,.035,th*.75,mat('#050506',{roughness:1}),[s*.5,0,a-1.5708])}
 rod(w,V(r-th*2.1,0,0),V(r-th*2.7,0,0),.008,metal('#c9ced6'));
 const rim=d.b=="neon"?glowM(d.glow):metal({emoto:'#d8a23a',iron:'#3a3d44',steam:'#b98a3c',night:'#22262a',super:'#e3b341',enduro:'#22252b',supermoto:'#19c4d8'}[d.b]||'#c9ced6');
 const inner=r-th*1.9;
 for(const z of[-th*.55,th*.55])add(w,torusG(inner,.014,8,36),rim,V(0,0,z));
 if(d.b=="bobber")for(const z of[-th*.9,th*.9])add(w,torusG(r-th*1.25,.022,8,36),mat('#eee9dc',{roughness:.8}),V(0,0,z));
 rod(w,V(0,0,-.1),V(0,0,.1),.055,metal('#777d87'));
 if(d.b=="rover"){for(let i=0;i<10;i++){const a=i/10*6.283;tube(w,[V(0,0),V(Math.cos(a+.3)*r*.45,Math.sin(a+.3)*r*.45),V(Math.cos(a)*inner,Math.sin(a)*inner)],.022,metal('#8d939e'))}}
 else{const n=o.spokes,thin=n>20;for(let i=0;i<n;i++){const a=i/n*6.283;rod(w,V(0,0,(i%2?1:-1)*.05),V(Math.cos(a)*inner,Math.sin(a)*inner),thin?.006:.022,thin?metal('#dfe3ea'):rim,thin?.006:.01)}}
 // brake disc
 add(w,torusG(r*.3,.02,8,40),metal('#9aa0aa'),V(0,0,.11));
 add(w,torusG(r*.22,.01,8,32),metal('#5c616a'),V(0,0,.11));
 if(detail==1)for(let i=0;i<8;i++){const a=i/8*6.283;ball(w,V(Math.cos(a)*r*.25,Math.sin(a)*r*.25,.13),.009,metal('#e8eef5'))}
 const studs=d.x.includes('studs');
 if(o.knob||studs)for(let i=0;i<44;i++){const a=i/44*6.283;box(w,V(Math.cos(a)*(r-.008),Math.sin(a)*(r-.008),(i%2?1:-1)*th*.45),.035,.035,.045,studs?metal('#e8eef5'):rub,[0,0,a])}
 return w}

// a solid body panel from a side outline
function shell(g,pts,width,m,z=0){const s=new T.Shape();s.moveTo(pts[0][0],pts[0][1]);for(const p of pts.slice(1))s.lineTo(p[0],p[1]);
 const bev=Math.min(.03,width*.3),geo=new T.ExtrudeGeometry(s,{depth:width-bev*2,bevelEnabled:true,bevelSize:bev,bevelThickness:bev,bevelSegments:3});
 geo.translate(0,0,-(width-bev*2)/2);return add(g,geo,m,V(0,0,z))}

function makeBike(d){
 const g=new T.Group(),o=BIKES[d.b];
 const has=k=>d.x.includes(k);
 const th=o.th,r=o.r,rr=r,wb=o.wb,S=V(o.S[0],o.S[1]),H=V(o.H[0],o.H[1]),B=V(o.B[0],o.B[1]);
 const xr=-wb/2,xf=wb/2;
 const paint=d.b=="scrambler"?mat(d.frame,{metalness:.6,roughness:.75,bumpMap:weave,bumpScale:.04}):mat(d.frame,{metalness:.55,roughness:d.b=="night"?.7:has('skull')?.55:.22});
 const chrome=metal('#cfd4dc',.15),black=mat('#141418',{roughness:.7}),engine=metal('#4a4e57',.45),brass=metal('#b98a3c',.3);
 const wheels=[[wheel(g,xr,rr,d,o),rr],[wheel(g,xf,r,d,o),r]];
 const sz=th+.05;
 // forks and handlebars
 const head=V(H.x+.03,H.y-.17);
 for(const s of[-1,1]){rod(g,V(xf,r,s*sz),V(head.x,head.y,s*.08),.038,d.b=="super"||d.b=="enduro"?brass:chrome);
  rod(g,V(xf,r,s*sz),V(xf-(xf-head.x)*.4,r+(head.y-r)*.4,s*(sz+(.08-sz)*.4)),.05,black);
  tube(g,[V(head.x,head.y+.05,s*.03),V(H.x,H.y,s*.12),V(H.x,H.y,s*.24),V(H.x-.02,H.y,s*.3)],.018,chrome);
  rod(g,V(H.x-.02,H.y,s*.22),V(H.x-.02,H.y,s*.34),.028,black);
  // mirrors on road bikes
  if(!o.knob&&d.b!="steam"){rod(g,V(H.x,H.y,s*.24),V(H.x-.02,H.y+.13,s*.33),.008,black);ball(g,V(H.x-.02,H.y+.14,s*.34),.045,black,[.4,.8,1.4])}
  // indicators
  ball(g,V(H.x+.12,H.y-.2,s*.15),.025,glowM('#ff9a20'));ball(g,V(xr-.1,S.y-.2,s*.14),.025,glowM('#ff9a20'))}
 rod(g,V(head.x,head.y-.04,-.1),V(head.x,head.y-.04,.1),.028,engine);
 // frame and swing arm
 for(const s of[-1,1]){tube(g,[V(head.x,head.y,s*.06),V(.15,.82,s*.13),V(S.x,S.y-.14,s*.11),V(S.x-.3,S.y-.1,s*.08)],.032,paint);
  tube(g,[V(head.x-.02,head.y-.08,s*.07),V(.3,.45,s*.12),V(-.12,.36,s*.12)],.028,paint);
  rod(g,V(xr,rr,s*sz),V(-.12,.5,s*.11),.042,d.b=="night"?black:chrome);
  rod(g,V(xr,rr,s*sz),V(S.x-.2,S.y-.12,s*.1),.026,black);
  // rear spring
  for(let i=1;i<9;i++){const t=i/10,a=V(xr,rr),b=V(S.x-.2,S.y-.12);add(g,torusG(.04,.009,6,14),d.b=="super"||d.b=="neon"?glowM(d.glow||d.glowLine):chrome,V(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,s*(sz+(.1-sz)*t)),[1.5708,Math.atan2(a.x-b.x,b.y-a.y),0])}
  // footpegs
  rod(g,V(B.x+.06,B.y-.06,s*.1),V(B.x+.06,B.y-.06,s*.3),.022,chrome)}
 // chain and sprockets
 add(g,torusG(.11,.014,8,30),engine,V(xr,rr,-.12));add(g,torusG(.06,.014,8,24),engine,V(-.12,.46,-.12));
 for(const dy of[1,-1])rod(g,V(-.12,.46+dy*.06,-.12),V(xr,rr+dy*.11,-.12),.009,black);
 // power unit
 if(o.electric){shell(g,[[-.26,.38],[.24,.38],[.32,.56],[.18,.76],[-.2,.74]],.24,d.b=="night"?black:paint);
  for(const s of[-1,1]){for(let i=0;i<4;i++)box(g,V(0,.46+i*.07,s*.127),.42-i*.02,.016,.012,d.b=="night"?engine:glowM(d.glow));
   add(g,torusG(.09,.022,8,28),chrome,V(-.12,.46,s*.13))}}
 else if(d.b=="steam"){rod(g,V(-.36,.62),V(.34,.62),.19,brass);
  for(const x of[-.3,-.08,.14,.3])add(g,torusG(.193,.013,8,32),metal('#5b4420'),V(x,.62),[0,1.5708,0]);
  ball(g,V(.35,.62),.17,brass,[.45,1,1]);ball(g,V(.42,.62),.055,glowM('#ff8a2a'),[.3,1,1]);
  rod(g,V(.18,.78),V(.2,1.02),.045,metal('#3a2c18'));add(g,torusG(.05,.016,8,24),brass,V(.2,1.03),[1.5708,0,0]);
  for(const s of[-1,1]){rod(g,V(-.3,.45,s*.2),V(.1,.45,s*.2),.06,engine);rod(g,V(.1,.45,s*.2),V(xr,rr,s*.17),.016,chrome);
   add(g,torusG(.045,.012,8,24),brass,V(-.05,.66,s*.2));ball(g,V(-.05,.66,s*.195),.038,mat('#f5efd8'),[1,1,.3])}
  rod(g,V(-.3,.46,-.19),V(xr-.2,.42,-.19),.04,brass)}
 else{box(g,V(0,.49),.44,.22,.22,engine);
  for(const s of[-1,1]){add(g,cylG(.13,.13,.05,28),chrome,V(-.06,.46,s*.13),[1.5708,0,0]);add(g,cylG(.06,.06,.07,20),engine,V(-.06,.46,s*.14),[1.5708,0,0])}
  for(const a of[-.45,.45]){const c=V(-Math.sin(a)*.18,.66+Math.cos(a)*.02);for(let i=0;i<6;i++)add(g,cylG(.11-i*.005,.11-i*.005,.016,24),metal('#9aa0ab',.4),V(c.x-Math.sin(a)*i*.025,c.y-.06+Math.cos(a)*i*.025),[0,0,a])}
  // exhausts
  const high=["rally","enduro","scrambler","supermoto"].includes(d.b),under=d.b=="super";
  for(const s of d.b=="iron"||d.b=="bobber"||under?[-1,1]:[1]){
   const end=under?V(S.x-.28,S.y-.2,s*.08):V(xr-.2,high?.92:.4,s*.2);
   tube(g,[V(.18,.6,s*.13),V(.34,.36,s*.17),V(-.2,high?.55:.3,s*.19),V((-.2+end.x)/2,under?.72:(high?.74:.34),s*(under?.12:.2))],.035,chrome);
   rod(g,V((-.2+end.x)/2,under?.72:(high?.74:.34),s*(under?.12:.2)),end,.068,metal(d.b=="iron"?'#33363d':'#b9bec8'));ball(g,end,.05,black,[.6,1,1])}}
 // tank
 const top=S.y;
 if(d.b=="super"){
  for(const s of[-1,1]){shell(g,[[-.12,.34],[.44,.34],[xf-.12,r+.3],[xf+.08,H.y-.14],[H.x+.08,H.y+.02],[.16,top-.02],[-.08,.72]],.05,paint,s*.15);
   tube(g,[V(-.05,.52,s*.19),V(.28,.66,s*.19),V(xf-.06,H.y-.2,s*.18)],.012,glowM(d.glowLine))}
  shell(g,[[-.24,top-.12],[-.08,top+.06],[.22,top+.05],[.34,top-.12]],.22,paint);
  shell(g,[[H.x+.08,H.y-.02],[H.x+.3,H.y-.14],[xf+.1,H.y-.2],[xf-.02,H.y-.32],[H.x+.04,H.y-.2]],.24,paint);
  shell(g,[[H.x+.06,H.y],[H.x+.16,H.y+.12],[H.x+.3,H.y-.12]],.18,mat('#10151c',{metalness:.9,roughness:.05}));
  shell(g,[[S.x-.46,top+.08],[S.x-.06,top-.02],[S.x+.06,top-.14],[S.x-.34,top-.1]],.2,paint)}
 else if(d.b=="enduro"||d.b=="supermoto"||d.b=="rally"){
  shell(g,[[-.18,top-.2],[-.06,top+.02],[.2,top+.04],[.42,top-.08],[.3,.7],[0,.72]],.25,paint);
  for(const s of[-1,1])shell(g,[[.08,top-.06],[.4,top-.08],[.52,.74],[.24,.68]],.03,mat(d.c,{roughness:.4}),s*.15);
  shell(g,[[S.x-.42,top+.02],[S.x+.12,top-.06],[S.x+.02,top-.16],[S.x-.3,top-.1]],.17,paint);
  box(g,V(H.x+.14,H.y-.1),.03,.2,.2,mat('#f3efe4'),[0,0,-.3]);box(g,V(H.x+.158,H.y-.1),.012,.09,.09,mat(d.c),[0,0,-.3]);
  if(d.b=="rally"){shell(g,[[H.x+.1,H.y],[H.x+.16,H.y+.24],[H.x+.24,H.y+.2],[H.x+.3,H.y-.16],[H.x+.14,H.y-.2]],.26,paint)}
  for(const s of[-1,1])ball(g,V(H.x+.04,H.y+.01,s*.3),.05,paint,[1.1,.8,1.3])}
 else if(d.b=="rover"){
  shell(g,[[-.22,top-.22],[-.12,top+.02],[.28,top+.04],[.5,top-.14],[.26,.7]],.27,paint);
  shell(g,[[S.x-.44,top+.06],[S.x+.02,top-.06],[S.x-.04,top-.18],[S.x-.36,top-.14]],.24,paint);
  for(const s of[-1,1]){box(g,V(xr+.08,.86,s*.2),.42,.22,.13,paint);box(g,V(xr+.08,.86,s*.27),.3,.04,.01,glowM(d.glow));tube(g,[V(S.x,top-.16,s*.14),V(.05,top-.1,s*.15),V(.4,top-.16,s*.14)],.014,glowM(d.glow))}
  rod(g,V(xr,.95),V(xr-.15,1.6),.008,chrome);ball(g,V(xr-.15,1.6),.03,glowM(d.glow))}
 else{
  const long=d.b=="bobber"||d.b=="night"?.08:0;
  shell(g,[[-.16-long,top-.14],[-.06,top+.04],[.2,top+.06],[.36,top-.04],[.28,top-.18],[0,top-.2]],.26,paint);
  add(g,cylG(.04,.04,.03,20),chrome,V(.1,top+.075));
  for(const s of[-1,1])tube(g,[V(-.1,top-.07,s*.133),V(.08,top-.03,s*.136),V(.3,top-.07,s*.133)],.008,d.b=="iron"||d.b=="night"?engine:chrome);
  for(const s of[-1,1])shell(g,[[S.x-.1,top-.16],[S.x+.24,top-.16],[S.x+.18,top-.34],[S.x-.02,top-.32]],.03,paint,s*.12)}
 // lamps
 if(d.b!="super"){ball(g,V(H.x+.14,H.y-.14),.11,d.b=="emoto"||d.b=="night"?paint:chrome);ball(g,V(H.x+.22,H.y-.14),.075,glowM(d.glow||'#fff1c4'));add(g,torusG(.08,.012,8,28),chrome,V(H.x+.235,H.y-.14),[0,1.5708,0])}
 else for(const s of[-1,1])ball(g,V(xf+.02,H.y-.23,s*.07),.035,glowM('#eaf4ff'),[1.4,.7,1.2]);
 ball(g,V(xr-.12,S.y-.14),.04,glowM('#ff2030'),[1,.8,2]);
 // number plate
 box(g,V(xr-.22,S.y-.28),.02,.12,.22,mat('#f5f3ea'),[0,0,.25]);
 // instruments
 add(g,cylG(.055,.055,.035,20),black,V(H.x+.05,H.y+.02),[0,0,-.6]);
 // windshield
 if(d.b=="snow")shell(g,[[H.x+.14,H.y-.06],[H.x+.12,H.y+.26],[H.x+.18,H.y+.26],[H.x+.24,H.y-.08]],.32,mat('#bfe4ff',{metalness:.6,roughness:.05,transparent:true,opacity:.45}));
 // seat
 ball(g,V(S.x-.1,S.y-.03),.09,mat(d.b=="bobber"||d.b=="cafe"||d.b=="steam"?'#4a2618':'#17161a',{roughness:.8}),[3.1,.55,1.15]);
 // fenders
 if(["bobber","okada","iron","night","scrambler","snow","steam"].includes(d.b))for(const x of[xr,xf])add(g,torusG(r+.04,th*.7,8,48,d.b=="bobber"?2.4:2),paint,V(x,r),[0,0,.55]);
 if(d.b=="neon"||d.b=="cafe"||d.b=="emoto"||d.b=="super")add(g,torusG(r+.035,th*.6,8,40,1.3),paint,V(xf,r),[0,0,.9]);
 if(d.b=="rally"||d.b=="enduro"||d.b=="supermoto"){ball(g,V(xf+.02,r*2+.09),.1,paint,[2.8,.2,1.2]);ball(g,V(xr-.08,r*2+.07),.1,paint,[2.6,.2,1.1])}
 if(d.b=="supermoto")for(const x of[xr,xf])rod(g,V(x,r,-.27),V(x,r,.27),.03,chrome);
 // brake calipers, levers and cables
 for(const x of[xr,xf]){box(g,V(x+r*.3,r+.02,.13),.08,.13,.06,mat(d.c,{metalness:.5,roughness:.3}),[0,0,.3])}
 for(const s of[-1,1]){tube(g,[V(H.x,H.y,s*.21),V(H.x+.06,H.y-.01,s*.25),V(H.x+.05,H.y-.02,s*.32)],.008,chrome);
  tube(g,[V(H.x,H.y,s*.2),V(H.x+.16,H.y-.06,s*.1),V(head.x+.09,head.y-.1,s*.11),V(xf-(xf-head.x)*.3,r+.16,s*.12)],.006,black)}
 // radiator, engine bolts
 if(!o.electric&&d.b!="steam"&&d.b!="bobber"){box(g,V(.3,.62),.06,.24,.26,black,[0,0,-.25]);for(let i=0;i<9;i++)box(g,V(.334+i*.0055-.022,.53+i*.023),.006,.006,.25,metal('#8d939e'),[0,0,-.25])}
 for(const s of[-1,1])for(let i=0;i<6&&detail==1;i++){const a=i*1.047;ball(g,V(-.06+Math.cos(a)*.1,.46+Math.sin(a)*.1,s*.165),.011,metal('#e8eef5'))}
 return{g,wheels,o,r,rr,th,wb,xr,xf,S,H,B,head,paint,black,chrome}}
