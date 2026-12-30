// The rider: body, clothes, head and carried gear
function makeRider(d,o={}){
 // any rider can sit on any motorcycle, or stand with none
 const stand=o.stand,gear=o.gear||{},lid=gear.helmet&&gear.helmet.c?gear.helmet:null,suit=gear.suit&&gear.suit.top?gear.suit:null,bd={...(o.bike||d),tyre:gear.tyre};
 const{g,wheels,r,rr,xr,xf,S,H,B,head,paint,black,front,axis}=stand?{g:new T.Group(),wheels:[],S:V(-.02,.89),H:V(.5,.9),B:V(0,0)}:makeBike(bd),anim={wheels,front,axis};
 // a bought helmet or suit replaces the rider's own
 const OFF_HEAD=['hoodup','fur','goggles','visor','monocle','crown','bandana'],OFF_BODY=['armor','lines','belt','shoulders','cape','coat','agbada','metal','baggy','scarf','tape','pads'];
 const has=k=>d.x.includes(k)&&!(lid&&OFF_HEAD.includes(k))&&!(suit&&OFF_BODY.includes(k)),carries=k=>!stand&&bd.x.includes(k);
 const man=new T.Group();
 // ---- rider
 const k=d.bulk||1,baggy=has('baggy')||has('agbada')?1.25:1;
 const metalSuit=has('metal');
 const summer=!suit&&!metalSuit&&!!TRACKS[trk].lush;
 const top=suit?cloth(suit.top):metalSuit?metal(d.top,.38):cloth(summer?d.c:d.top),pant=suit?cloth(suit.pant):metalSuit?metal(d.pant,.45):cloth(summer?'#3d5a80':d.pant),skin=mat(d.skin,{roughness:.55,envMapIntensity:.4}),glove=has('tape')?cloth('#eee8dc'):mat('#1b1715',{roughness:.55}),boot=mat(suit?suit.boot:has('metal')?'#32353c':summer?'#e8e6e0':'#1f1a18',{roughness:.5,metalness:has('metal')?.8:.1});
 const hip=V(S.x+.02,S.y+.1);
 let sh=stand?V(hip.x+.02,hip.y+.55):null,best=9;for(let a=-.1;!stand&&a<1.25;a+=.03){const p=V(hip.x+Math.sin(a)*.55,hip.y+Math.cos(a)*.55),e=Math.abs(p.distanceTo(H)-.6)+Math.abs(a-.45)*.04;if(e<best){best=e;sh=p}}
 const ik=(a,b,l1,l2,key,z)=>{const dx=b.x-a.x,dy=b.y-a.y,L=Math.min(Math.hypot(dx,dy),l1+l2-.001),base=Math.atan2(dy,dx),al=Math.acos(Math.max(-1,Math.min(1,(l1*l1+L*L-l2*l2)/(2*l1*L))));
  const c=[1,-1].map(s=>V(a.x+Math.cos(base+s*al)*l1,a.y+Math.sin(base+s*al)*l1,z));return key(c[0])>key(c[1])?c[0]:c[1]};
 const mid=hip.clone().lerp(sh,.5);
 const torso=add(man,new T.LatheGeometry([[0,-.36],[.13,-.33],[.14,-.18],[.125,-.04],[.165,.14],[.18,.25],[.1,.32],[0,.33]].map(p=>new T.Vector2(p[0],p[1])),28),top,mid,[0,0,Math.atan2(hip.x-sh.x,sh.y-hip.y)],[.85*k*baggy,1,1.18*k*baggy]);
 ball(man,hip,.135*k,pant,[1,.9,1.2]);
 const along=t=>hip.clone().lerp(sh,t),lean=torso.rotation.z;
 // collar and zip
 add(man,torusG(.075,.022,10,28),top,along(.96).add(V(.02,0,0)),[1.5708,lean,0]);
 if(suit)for(const s of[-1,1])tube(man,[along(.05).add(V(.06,0,s*.15*k)),along(.5).add(V(.09,0,s*.165*k)),along(.9).add(V(.04,0,s*.19*k))],.012,mat(suit.trim,{roughness:.4}));
 tube(man,[along(.12).add(V(.135*k*baggy,0,0)),along(.5).add(V(.125*k*baggy,0,0)),along(.82).add(V(.165*k*baggy,0,0))],.006,metal('#8c929c'));
 if(has('belt')){add(man,torusG(.125*k,.028,8,32),mat('#4a2d17'),along(.14),[1.5708,lean,0],[.9,1.2,1]);box(man,along(.14).add(V(.12,0,0)),.03,.07,.09,metal('#d0a24a'))}
 if(has('armor')){const am=metal(d.gold?'#d9a63c':has('metal')?'#6d7480':'#2b2e35',.35);ball(man,along(.7).add(V(.045,0,0)),.16*k,am,[.85,1.15,1.15]);for(let i=0;i<3;i++)add(man,torusG(.13*k,.016,8,32),am,along(.22+i*.11),[1.5708,lean,0],[.95,1.22,1])}
 if(has('lines'))for(const s of[-1,1])tube(man,[along(.05).add(V(.05,0,s*.16*k)),along(.5).add(V(.08,0,s*.17*k)),along(.9).add(V(.03,0,s*.2*k))],.009,glowM(d.glow||d.glowLine));
 const legs=[],arms=[];
 for(const s of[-1,1]){
  const z=s*.13,shz=s*.22*k;
  const sp=V(sh.x,sh.y-.04,shz),hand=stand?V(sh.x+.05,hip.y-.07,s*.31*k):V(H.x-.02,H.y+.01,s*.27),elbow=ik(sp,hand,.33,.33,stand?p=>-p.x:p=>-p.y,s*.33*k);
  ball(man,sp,.085*k*baggy,top);
  const upper=rod(man,sp,elbow,.078*k*baggy,top,.058*k*baggy),joint=ball(man,elbow,.058*k*baggy,top);
  const fore=rod(man,elbow,hand,.058*k*baggy,summer||has('tape')||d.hs=="braids"&&!d.gold?skin:top,.038*k);
  const fist=new T.Group();fist.position.copy(hand);man.add(fist);ball(fist,V(0,0),.058,glove,[1.2,.85,1]);for(let i=-1;i<2;i++)add(fist,torusG(.033,.013,8,16),glove,V(0,0,i*.028));
  arms.push({s,sp,hand,elbow,upper,joint,fore,fist});
  if(has('shoulders')){const m=metal(d.gold?'#d9a63c':has('metal')?'#6d7480':'#7a1420',.35);for(let i=0;i<3;i++)ball(man,sp.clone().add(V(0,.05-i*.055,s*(.03+i*.025))),.115-i*.012,m,[1.1,.38,1])}
  const L={s,z,thigh:rod(man,hip,sh,.092*k*baggy,pant,.066*k*baggy),shin:rod(man,hip,sh,.066*k,summer?skin:pant,.045*k),knee:ball(man,hip,(has('pads')?.082:.064)*k,has('pads')?black:pant),boot:ball(man,hip,.07,boot,[1.9,.95,1.05]),cuff:ball(man,hip,.056,boot,[1,1.5,1])};legs.push(L);
 }
 // strike: {side, kick, k} with k from 0 to 1
 function pose(strike){
  for(const A of arms){const k=strike&&!strike.kick&&A.s===strike.side?strike.k:0;
   const to=A.hand.clone().lerp(V(sh.x+.18,sh.y-.08,A.s*.95),k),el=A.elbow.clone().lerp(A.sp.clone().lerp(V(sh.x+.18,sh.y-.08,A.s*.95),.5),k);
   place(A.upper,A.sp,el);place(A.fore,el,to);A.joint.position.copy(el);A.fist.position.copy(to);A.fist.scale.setScalar(1+k*.5)}
  for(const L of legs){const k=strike&&strike.kick&&L.s===strike.side?strike.k:0;
   const h=V(hip.x,hip.y,L.z);let foot=stand?V(.02,.07,L.s*.17):V(B.x+.06,B.y+.02,L.s*.23),kn=ik(h,foot,.46,.46,p=>p.x,L.s*(stand?.15:.19));
   if(k){const out=V(hip.x+.16,hip.y-.1,L.s*1.08);foot=foot.lerp(out,k);kn=kn.lerp(h.clone().lerp(out,.5),k)}
   place(L.thigh,h,kn);place(L.shin,kn,foot);L.knee.position.copy(kn);L.boot.position.copy(foot).add(V(.04,-.02,0));L.cuff.position.copy(foot).add(V(0,.06,0));L.boot.scale.setScalar(1+k*.35);L.boot.scale.x*=1.9;L.boot.scale.y*=.95;L.boot.scale.z*=1.05}}
 pose();anim.pose=pose;
 // ---- head
 const hd=new T.Group();hd.position.set(sh.x+.07,sh.y+.21,0);man.add(hd);
 rod(man,V(sh.x,sh.y),V(sh.x+.06,sh.y+.13),.052,skin);
 const hair=mat(d.hair,{roughness:.75,bumpMap:weave,bumpScale:.03});
 const face=lid||!['helm','mask','fullface'].includes(d.hs);
 ball(hd,V(0,0),.118,skin,[1,1.14,.94]);
 if(face){ball(hd,V(.03,-.06),.078,skin,[1.05,.85,1.05]);
  for(const s of[-1,1]){ball(hd,V(.1,.022,s*.04),.018,mat('#f3efe8',{roughness:.2}),[.7,.75,1.1]);ball(hd,V(.115,.022,s*.04),.0085,mat('#241409',{roughness:.1}));
   rod(hd,V(.112,.054,s*.018),V(.1,.058,s*.068),.007,hair);ball(hd,V(-.005,-.005,s*.112),.028,skin,[.8,1.2,.5])}
  rod(hd,V(.11,.025),V(.138,-.025),.012,skin,.02);ball(hd,V(.108,-.062),.022,mat('#8e4a44',{roughness:.4}),[.55,.35,1.3]);}
 const cap=(c,r=.128,len=1.75)=>add(hd,sphereG(r,32,20,0,6.283,0,len),c,V(-.012,.018),[0,0,.55]);
 const h=lid?'shop':d.hs;
 if(lid){const m=mat(lid.c,{metalness:lid.gold?.9:.35,roughness:.18,side:T.DoubleSide}),trim=lid.glow?glowM(lid.glow):metal(lid.gold?'#fff0b0':'#c9ced6',.2),c=V(0,.012),R=.162;
  // crown, sides and chin, leaving a window for the eyes
  const shell=(from,len,top,depth,mm,r=R)=>add(hd,sphereG(r,48,16,from,len,top,depth),mm,c);
  shell(0,6.2832,0,1.18,m);shell(0,6.2832,1.92,.62,m);shell(3.1416+1.05,6.2832-2.1,1.18,.74,m);
  shell(3.1416-1.05,2.1,1.18,.74,new T.MeshStandardMaterial({color:col(lid.visor),metalness:.9,roughness:.06,envMap,transparent:true,opacity:.55,side:T.DoubleSide}),R+.002);
  for(const t of[1.18,1.92])add(hd,torusG(R*Math.sin(t)+.002,.005,8,40,2.1),trim,V(0,.012+R*Math.cos(t)),[1.5708,0,-1.05]);
  add(hd,torusG(R+.001,.008,8,48,2.2),trim,c,[0,0,.45]);
  for(const s of[-1,1])ball(hd,V(.052,.012,s*.155),.022,trim,[1,1,.45])}
 if(h=="undercut"){cap(hair,.124,1.4);for(let i=0;i<22;i++){const z=rnd(-.07,.07);tube(hd,[V(.07,.1,z),V(-.02,.17,z*1.2),V(-.12,.08,z+.09),V(-.1,-.06,z+.11)],.009,hair)}}
 if(h=="braids"){cap(hair);for(let i=0;i<30;i++){const a=rnd(1.3,4.98),sx=Math.cos(a)*.11,sz2=Math.sin(a)*.11;const pts=[V(sx*.6,.12,sz2*.7),V(sx*1.2,.03,sz2*1.15),V(sx*1.5-.03,-.14,sz2*1.3),V(sx*1.5-.08,-.3+rnd(-.05,.05),sz2*1.25)];tube(hd,pts,.012,d.gold&&i%5==0?metal('#e0b04a'):hair);if(i%3==0)ball(hd,pts[3],.018,metal('#e0b04a'))}}
 if(h=="knot"){cap(hair);ball(hd,V(-.08,.15),.055,hair);add(hd,torusG(.028,.01,8,20),mat('#b01c2e'),V(-.065,.128),[1.57,.5,0])}
 if(h=="roll"){cap(hair);add(hd,torusG(.045,.033,12,24),hair,V(.06,.135),[0,1.57,0]);ball(hd,V(-.11,-.02),.075,hair,[.9,1.3,1.2])}
 if(h=="bald"){}
 if(h=="hood"||has('hoodup')){add(hd,sphereG(.175,32,20,.85,4.6,0,2.5),mat(h=="hood"?d.top:d.cape,{side:T.DoubleSide,roughness:.9}),V(-.02,.015),[0,3.1416,0]);}
 if(has('fur'))for(let i=0;i<40;i++){const a=i/90*6.283;ball(hd,V(.075+rnd(-.02,.02),.01+Math.sin(a)*.17,Math.cos(a)*.148),rnd(.02,.035),cloth('#d9cdb8'))}
 if(h=="aero"){const m=mat('#f4f1ff',{metalness:.3,roughness:.15});cap(m,.14,1.55);ball(hd,V(-.11,.07),.085,m,[2,.75,.95])}
 if(h=="fullface"||h=="mx"){const m=mat(h=="mx"?'#f3efe4':d.frame,{metalness:.3,roughness:.2});add(hd,sphereG(.16,32,24,.7,4.9),m,V(-.005,.015),[0,3.1416,0]);cap(m,.163,1.2);
  ball(hd,V(.12,-.085),.06,m,[1.2,.6,1.6]);box(hd,V(.15,.11),.14,.016,.2,mat(d.c),[0,0,.25]);if(h=="fullface")ball(hd,V(.1,.015),.07,metal('#3bd1c5',.08),[.7,.6,1.5])}
 if(h=="space"){ball(hd,V(0,0),.21,new T.MeshStandardMaterial({color:col('#9fd8ff'),metalness:.9,roughness:.04,envMap,transparent:true,opacity:.3,envMapIntensity:2}));add(hd,torusG(.14,.035,12,40),metal('#c9ced8'),V(0,-.17),[1.57,0,0]);cap(hair)}
 if(h=="helm"){const m=metal('#636a76',.35);cap(m,.15,1.7);add(hd,cylG(.148,.125,.19,32),m,V(0,-.055));box(hd,V(.143,.005),.02,.028,.19,glowM('#ff2a2a'));box(hd,V(.148,-.05),.015,.16,.022,metal('#3a3f48'));for(const s of[-1,1])tube(hd,[V(0,.09,s*.13),V(-.02,.17,s*.22),V(-.1,.25,s*.23)],.022,metal('#b8ac90'))}
 if(h=="mask"){const m=mat('#4b4a40',{roughness:.9,bumpMap:weave,bumpScale:.04});ball(hd,V(.02,-.01),.128,m,[1,1.13,.98]);for(const s of[-1,1]){add(hd,torusG(.032,.01,8,24),metal('#777'),V(.138,.025,s*.047),[0,1.57,0]);ball(hd,V(.135,.025,s*.047),.028,glowM(d.c),[.4,1,1])}rod(hd,V(.11,-.07),V(.2,-.1),.045,metal('#44483f',.5));for(let i=0;i<6;i++)rod(hd,V(.142,.1-i*.012,-.012),V(.142,.09-i*.012,.012),.003,black)}
 if(h=="tophat"){cap(hair);ball(hd,V(-.11,-.01),.08,hair);add(hd,cylG(.17,.17,.016,32),black,V(-.01,.13),[0,0,.08]);add(hd,cylG(.11,.1,.18,32),black,V(-.018,.22),[0,0,.08]);add(hd,torusG(.103,.018,8,32),metal('#b98a3c'),V(-.012,.155),[1.57,.08,0])}
 if(h=="fila"){cap(cloth('#1c6b4e'),.135,1.45);ball(hd,V(-.07,.125,.05),.08,cloth('#1c6b4e'),[1.2,.8,1])}
 if(has('beard')){const m=mat(h=="bald"?'#241a14':d.hair,{roughness:1,bumpMap:weave,bumpScale:.05});for(let i=0;i<30;i++){const a=rnd(-1.5,1.5);ball(hd,V(Math.cos(a)*.095+.005,-.085-rnd(0,.05)*Math.cos(a),Math.sin(a)*.095),rnd(.018,.03),m)}rod(hd,V(.125,-.045,-.035),V(.125,-.045,.035),.011,m)}
 if(has('goggles')){const up=h!="bald";add(hd,torusG(.12,.012,8,48),black,V(0,up?.085:.03),[1.57,up?.2:0,0],[h=="mx"?1.4:1.02,h=="mx"?1.42:1,1]);const gx=h=="mx"?.17:.12;for(const s of[-1,1]){const y=up?.11:.028;add(hd,torusG(.033,.01,8,24),metal('#8a6b42'),V(gx,y,s*.042),[0,1.57,0]);ball(hd,V(gx,y,s*.042),.03,metal('#e08a30',.08),[.35,1,1])}}
 if(has('visor'))add(hd,cylG(.127,.127,.052,32,1,true,.3,2.55),new T.MeshStandardMaterial({color:col(d.glow||d.glowLine),metalness:.9,roughness:.08,envMap,transparent:true,opacity:.75,side:T.DoubleSide}),V(.008,.025));
 if(has('monocle')){add(hd,torusG(.026,.006,8,24),metal('#d9ad55'),V(.128,.025,.042),[0,1.57,0]);tube(hd,[V(.128,0,.05),V(.09,-.1,.1),V(0,-.16,.09)],.003,metal('#d9ad55'))}
 if(has('crown'))for(let i=0;i<9;i++){const a=(i-4)*.33;rod(hd,V(.03-Math.abs(i-4)*.02,.1,Math.sin(a)*.11),V(-.02-Math.abs(i-4)*.02,.25-Math.abs(i-4)*.016,Math.sin(a)*.21),.018,metal('#f0bd48',.2),.002)}
 if(has('bandana')){add(hd,torusG(.121,.022,8,40),cloth('#c4202c'),V(-.005,.083),[1.57,.25,0],[1,.96,1]);for(const s of[-1,1])ball(hd,V(-.02+s*.03,.17),.03,cloth('#c4202c'),[1,1.5,.5])}
 if(has('scarf')){add(man,torusG(.085,.045,10,32),cloth(d.scarf),V(sh.x+.04,sh.y+.07),[1.4,0,0]);}
 // flowing cloth
 anim.flags=[];
 const flag=(c,w,len,at,side)=>{const geo=new T.PlaneGeometry(len,w,20,8);geo.translate(-len/2,0,0);const m=add(man,geo,new T.MeshStandardMaterial({color:col(c),roughness:.85,side:T.DoubleSide,bumpMap:weave,bumpScale:.02}),at,stand?[0,1.5708,1.5708]:[side?0:-1.5708,0,0]);anim.flags.push({mesh:m,geo,base:geo.attributes.position.array.slice(),len,side})};
 if(has('cape'))flag(d.cape,.5,.95,V(sh.x-.14,sh.y-.02));
 if(has('coat'))for(const s of[-1,1])flag(d.cape,.3,.7,V(hip.x-.08,hip.y+.04,s*.14));
 if(has('scarf'))flag(d.scarf,.13,.75,V(sh.x-.06,sh.y+.07,.07),true);
 if(has('agbada')){flag(d.cape,.72,.55,V(sh.x-.1,sh.y-.03));for(const s of[-1,1])ball(man,along(.72).add(V(0,0,s*.2)),.14,cloth(d.cape),[1,1.3,.8])}
 // gear
 const back=along(.62).add(V(-.21,.03,0));
 if(has('katana'))for(const s of[-1,1]){const a=back.clone().add(V(.02,-.3,s*.2)),b=back.clone().add(V(-.02,.36,-s*.15));rod(man,a,b,.022,mat('#14080a',{roughness:.25}));rod(man,b,b.clone().add(b.clone().sub(a).multiplyScalar(.28)),.02,cloth('#8d1f2e'));add(man,torusG(.03,.01,8,16),metal('#d0a24a'),b,[1.1,0,0])}
 if(has('tank'))for(const s of[-1,1]){rod(man,back.clone().add(V(0,-.16,s*.08)),back.clone().add(V(.06,.16,s*.08)),.065,metal('#dfe3ea'));tube(man,[back.clone().add(V(.06,.17,s*.08)),V(sh.x-.08,sh.y+.22,s*.14),V(hd.position.x-.08,hd.position.y-.14,s*.1)],.014,black)}
 if(carries('cans'))for(const s of[-1,1])for(let i=0;i<2;i++){const c=V(xr-.02+i*.24,rr+.3,s*.24);box(g,c,.19,.27,.11,mat(i?'#57603a':'#7d4a2a',{metalness:.6,roughness:.55}));rod(g,c.clone().add(V(0,.13,0)),c.clone().add(V(0,.19,0)),.025,black)}
 if(carries('packs')){for(const s of[-1,1])ball(g,V(xr+.02,rr+.26,s*.25),.17,cloth('#3f5a46'),[1.4,1.1,.7]);rod(g,V(xr,rr+.57,-.3),V(xr,rr+.57,.3),.1,cloth('#a8562e'))}
 if(carries('yams')){box(g,V(xr-.06,S.y-.1),.5,.04,.4,metal('#555'));for(let i=0;i<3;i++){const y=S.y+.02+i*.22,x=xr-.12-i*.015;add(g,cylG(.24,.18,.18,24,3,true),mat('#a8743a',{side:T.DoubleSide,bumpMap:weave,bumpScale:.08}),V(x,y));add(g,torusG(.24,.022,8,32),mat('#7d5126'),V(x,y+.09),[1.57,0,0]);for(let j=0;j<6;j++)ball(g,V(x+rnd(-.1,.1),y+.07,rnd(-.12,.12)),.055,mat('#7a5634',{roughness:1,bumpMap:weave,bumpScale:.1}),[2.1,.9,.9])}}
 if(carries('chart')){box(g,V(H.x+.07,H.y+.07),.07,.11,.17,black);box(g,V(H.x+.03,H.y+.075),.008,.08,.13,mat('#f5efd8'));box(g,V(head.x+.12,head.y+.07),.06,.2,.24,paint,[0,0,-.2])}
 if(carries('skull')){const bone=mat('#d8ceb4',{roughness:.6});const c=V(H.x+.3,H.y-.12);ball(g,c,.11,bone,[1.1,.95,1]);ball(g,c.clone().add(V(.12,-.05,0)),.065,bone,[1.8,.8,.9]);for(const s of[-1,1]){ball(g,c.clone().add(V(.095,.02,s*.05)),.025,glowM('#ff2a2a'));rod(g,c.clone().add(V(-.02,.07,s*.06)),c.clone().add(V(-.1,.19,s*.1)),.035,bone,.002);for(let i=0;i<3;i++)rod(g,c.clone().add(V(.13+i*.04,-.08,s*.035)),c.clone().add(V(.13+i*.04,-.14,s*.035)),.009,bone,.001)}}
 if(carries('lantern')){const c=V(xf+.12,r*2+.08);tube(g,[V(head.x,head.y),V(c.x-.1,c.y+.3),V(c.x,c.y+.14)],.012,black);ball(g,c,.065,glowM('#ffb347'),[1,1.3,1]);for(const y of[-.1,.1])add(g,cylG(.06,.07,.035,16),metal('#333'),c.clone().add(V(0,y,0)))}
 if(carries('mud'))for(let i=0;i<70;i++){const x=Math.random()<.5?xr:xf,a=rnd(0,3.14);ball(g,V(x+Math.cos(a)*rnd(.2,.52),r+Math.sin(a)*rnd(.1,.55),rnd(-.14,.14)),rnd(.008,.022),mat('#4a3423',{roughness:.4}))}
 anim.moving=[...legs.flatMap(L=>[L.thigh,L.shin,L.knee,L.boot,L.cuff]),...arms.flatMap(A=>[A.upper,A.joint,A.fore,A.fist])];
 return{bike:g,man,anim,hip:V(S.x+.02,S.y+.1)}}
