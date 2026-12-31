// The rider: body, clothes, head and carried gear
// an arm or leg of one unit's length, shaped like muscle, with creases where the cloth bends
function muscle(g,a,b,r1,r2,m,creased){
 const n=few(30,8),pts=[];for(let i=0;i<=n;i++){const t=i/n,bulge=1+.11*Math.sin(Math.min(1,t*1.35)*3.1416),fold=creased?.075*(Math.exp(-Math.pow((t-.1)/.11,2))+Math.exp(-Math.pow((t-.9)/.1,2)))*Math.sin(t*95):0;
  // the ends round over, so no flat cut shows where two parts meet
  const e=Math.min(t,1-t)/.1,end=e>=1?1:Math.sqrt(1-(1-e)*(1-e))*.6+.4;
  pts.push(new T.Vector2((r1+(r2-r1)*t)*bulge*(1+fold)*end,t-.5))}
 return place(add(g,new T.LatheGeometry(pts,few(22,8)),m),a,b)}
// fine hair on a bare limb, in the limb's own units so it moves with it
function bodyHair(on,r1,r2,c,n){const bag=strandBag();
 for(let i=0;i<n;i++){const t=rnd(.12,.85),a=rnd(0,6.283),r=(r1+(r2-r1)*t)*(1+.11*Math.sin(Math.min(1,t*1.35)*3.1416)),out=V(Math.cos(a),0,Math.sin(a)),p=V(out.x*r,t-.5,out.z*r);
  bag.add([p,p.clone().addScaledVector(out,.008).add(V(0,rnd(.01,.03),0))],.00045,out)}
 bag.mesh(on,mat(c,{roughness:.7,side:T.DoubleSide}))}
// a hand with four fingers and a thumb: hanging at the side, or closed round the grip
function makeHand(g,s,hang,m,nails){
 const nail=mat('#e7b6a4',{roughness:.25}),P=(x,y,z)=>V(x,y,z);
 if(detail<1){ball(g,P(0,0,0),.045,m,hang?[.7,1.3,1]:[1.15,.85,1.3]);return}
 if(hang){ball(g,P(0,.008,0),.03,m,[.62,1.25,1.05]);ball(g,P(0,.045,0),.027,m,[.85,1,1]);
  [[.021,.052],[.0072,.062],[-.0068,.058],[-.02,.044]].forEach(([x,len])=>{const a=P(x,-.02,0),b=P(x*1.08,-.02-len*.55,-s*.006),c=P(x*1.12,-.02-len,-s*.018);
   sweep(g,[a,b,c],t=>.0085-t*.0022,m,9,8);ball(g,c,.0063,m);if(nails)ball(g,P(c.x,c.y+.006,c.z+s*.0052),.0045,nail,[.9,1.5,.45])});
  const c=P(.052,-.032,-s*.016);sweep(g,[P(.018,.02,0),P(.042,-.004,-s*.008),c],t=>.0115-t*.0042,m,8,8);ball(g,c,.0073,m)}
 else{ball(g,P(-.022,.022,0),.033,m,[1.15,.8,1.3]);
  for(let i=0;i<4;i++){const z=(i-1.5)*.0175,q=[P(-.008,.036,z),P(.022,.028,z),P(.031,.002,z),P(.014,-.025,z),P(-.008,-.028,z)];sweep(g,q,t=>.0092-t*.0026,m,12,8);ball(g,q[4],.0066,m)
   ball(g,P(.016,.032,z),.0088,m)}
  sweep(g,[P(-.03,.008,-s*.026),P(-.006,-.016,-s*.038),P(.018,-.022,-s*.026)],t=>.0125-t*.0048,m,8,8);ball(g,P(.018,-.022,-s*.026),.0077,m)}}
// a sneaker or boot with sole, tread, toe cap, tongue, laces and side stripe
function makeShoe(g,upper,stripe){
 const o=new T.Group();g.add(o);
 const sole=mat('#ece9e1',{roughness:.6}),under=mat('#15151a',{roughness:.9}),lace=mat('#f4f2ec',{roughness:.8}),accent=mat(stripe,{roughness:.4});
 const foot=(y,h,m,grow)=>{const sh=new T.Shape();sh.moveTo(-.1,0);sh.bezierCurveTo(-.108,.062*grow,-.02,.058*grow,.03,.056*grow);sh.bezierCurveTo(.1,.07*grow,.158,.05*grow,.158,0);sh.bezierCurveTo(.158,-.05*grow,.1,-.07*grow,.03,-.056*grow);sh.bezierCurveTo(-.02,-.058*grow,-.108,-.062*grow,-.1,0);
  const e=add(o,new T.ExtrudeGeometry(sh,{depth:h,bevelEnabled:true,bevelSize:.004,bevelThickness:.004,bevelSegments:2,curveSegments:few(10,4)}),m,V(-.022,y,0),[-1.5708,0,0]);return e};
 foot(-.062,.006,under,.99);foot(-.05,.018,sole,1.04);
 if(detail<1){ball(o,V(-.02,-.004,0),.056,upper,[1.9,.9,1.02]);ball(o,V(.09,-.018,0),.045,accent,[1.25,.6,1.1]);return o}
 if(detail==1)for(let i=0;i<9;i++)box(o,V(-.108+i*.028,-.067,0),.012,.008,.096,under);
 ball(o,V(-.04,-.002,0),.056,upper,[1.32,.92,1.02]);ball(o,V(.05,-.012,0),.052,upper,[1.55,.7,1.04]);
 ball(o,V(.1,-.019,0),.043,accent,[1.12,.58,1.12]);ball(o,V(-.095,-.012,0),.036,accent,[.72,1.05,1.35]);
 ball(o,V(.004,.031,0),.028,upper,[1.3,.75,1.1]);add(o,torusG(.037,.011,10,28),accent,V(-.042,.042,0),[1.5708,-.12,0]);
 for(let i=0;i<5;i++){const x=.072-i*.019,y=.022+i*.0085;tube(o,[V(x-.004,y-.01,-.03),V(x,y+.007,0),V(x+.004,y-.01,.03)],.0033,lace)}
 for(const s of[-1,1]){tube(o,[V(.01,.042,0),V(.02,.035,s*.022),V(.012,.018,s*.034)],.0028,lace);
  tube(o,[V(-.075,-.008,s*.056),V(-.02,-.028,s*.059),V(.05,-.014,s*.054),V(.082,.002,s*.042)],.0048,accent)}
 return o}
// prints and tattoos, painted once and kept
const printCache={};
function backPrint(){return printCache.back||(printCache.back=new T.MeshStandardMaterial({map:canvas(256,80,g=>{g.clearRect(0,0,256,80);g.font='italic 900 62px Impact,Arial Black,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=7;g.strokeStyle='#111';g.strokeText('FAVEZY',128,42);g.fillStyle='#fff';g.fillText('FAVEZY',128,42)}),alphaTest:.5,roughness:.8,side:T.DoubleSide}))}
function tattooInk(i){const key='t'+i;return printCache[key]||(printCache[key]=new T.MeshStandardMaterial({map:canvas(512,128,g=>{g.clearRect(0,0,512,128);g.strokeStyle='#17222b';g.fillStyle='#17222b';g.lineCap='round';const r=seedR(i*311+5);
 // the middle of the canvas wraps round to the side and front of the neck
 for(let n=0;n<34;n++){const x=70+r()*372,y=38+r()*58;g.lineWidth=2+r()*3.5;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+r()*34-17,y+r()*34-17,x+r()*44-22,y+r()*30-15,x+r()*40-20,y+r()*26-13);g.stroke()}
 for(const cx of[128,256,384]){g.beginPath();for(let k=0;k<10;k++){const a=k*.628,d=k%2?8:19;g.lineTo(cx+Math.cos(a)*d,64+Math.sin(a)*d)}g.fill()}}),alphaTest:.4,roughness:.55}))}
function makeRider(d,o={}){
 // any rider can sit on any motorcycle, or stand with none
 const stand=o.stand,gear=o.gear||{},lid=gear.helmet&&gear.helmet.c?gear.helmet:null,suit=gear.suit&&gear.suit.top?gear.suit:null,bd={...(o.bike||d),tyre:gear.tyre};
 const{g,wheels,r,rr,xr,xf,S,H,B,head,paint,black,front,axis}=stand?{g:new T.Group(),wheels:[],black:mat('#121214',{roughness:.45}),paint:mat(d.c,{roughness:.35}),S:V(-.02,.89),H:V(.5,.9),B:V(0,0)}:makeBike(bd),anim={wheels,front,axis};
 // a bought helmet or suit replaces the rider's own
 const OFF_HEAD=['hoodup','fur','goggles','visor','monocle','crown','bandana'],OFF_BODY=['armor','lines','belt','shoulders','cape','coat','agbada','metal','baggy','scarf','tape','pads'];
 const has=k=>d.x.includes(k)&&!(lid&&OFF_HEAD.includes(k))&&!(suit&&OFF_BODY.includes(k)),carries=k=>!stand&&bd.x.includes(k);
 const man=new T.Group();
 // ---- rider
 const k=d.bulk||1,baggy=has('baggy')||has('agbada')?1.25:1;
 const metalSuit=has('metal');
 const summer=!d.outfit&&!suit&&!metalSuit&&!!TRACKS[trk].lush;
 const top=suit?cloth(suit.top):metalSuit?metal(d.top,.38):cloth(summer?d.c:d.top),pant=suit?cloth(suit.pant):metalSuit?metal(d.pant,.45):cloth(summer?'#3d5a80':d.pant),skin=mat(d.skin,{roughness:.55,envMapIntensity:.4}),glove=has('tape')?cloth('#eee8dc'):mat('#1b1715',{roughness:.55}),boot=mat(suit?suit.boot:has('metal')?'#32353c':summer?'#e8e6e0':'#1f1a18',{roughness:.5,metalness:has('metal')?.8:.1});
 const hip=V(S.x+.02,S.y+.1);
 let sh=stand?V(hip.x+.02,hip.y+.55):null,best=9;for(let a=-.1;!stand&&a<1.25;a+=.03){const p=V(hip.x+Math.sin(a)*.55,hip.y+Math.cos(a)*.55),e=Math.abs(p.distanceTo(H)-.6)+Math.abs(a-.45)*.04;if(e<best){best=e;sh=p}}
 const ik=(a,b,l1,l2,key,z)=>{const dx=b.x-a.x,dy=b.y-a.y,L=Math.min(Math.hypot(dx,dy),l1+l2-.001),base=Math.atan2(dy,dx),al=Math.acos(Math.max(-1,Math.min(1,(l1*l1+L*L-l2*l2)/(2*l1*L))));
  const c=[1,-1].map(s=>V(a.x+Math.cos(base+s*al)*l1,a.y+Math.sin(base+s*al)*l1,z));return key(c[0])>key(c[1])?c[0]:c[1]};
 const mid=hip.clone().lerp(sh,.5);
 const F=FACES[D.indexOf(d)],far=detail<1;
 const torsoR=[[0,-.36],[.118,-.345],[.134,-.3],[.128,-.2],[.118,-.08],[.128,.02],[.158,.12],[.178,.21],[.176,.27],[.15,.31],[.095,.335],[.05,.345],[0,.346]];
 const torsoG=new T.LatheGeometry(new T.SplineCurve(torsoR.map(p=>new T.Vector2(p[0],p[1]))).getPoints(few(60,16)).map(p=>new T.Vector2(Math.max(0,p.x),p.y)),few(56,22));
 // creases where cloth gathers at the waist and under the arms
 if(!metalSuit){const p=torsoG.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x),w=Math.exp(-Math.pow((y+.17)/.1,2))+Math.exp(-Math.pow((y-.16)/.05,2))*Math.pow(Math.abs(Math.sin(a)),3);
   const k=1+w*.04*Math.sin(y*150+a*3+Math.sin(a*5)*2);p.setXYZ(i,x*k,y,z*k)}torsoG.computeVertexNormals()}
 const torso=add(man,torsoG,top,mid,[0,0,Math.atan2(hip.x-sh.x,sh.y-hip.y)],[.85*k*baggy,1,1.18*k*baggy]);
 ball(man,hip,.122*k,pant,[1,.95,1.22]);
 const along=t=>hip.clone().lerp(sh,t),lean=torso.rotation.z;
 const chest=(t,z,out=0)=>{const r=(t<.3?.129:t<.55?.12+(t-.3)*.1:t<.85?.145+(t-.55)*.12:.168),u=along(t);return u.add(V((.85*r*Math.sqrt(Math.max(0,1-Math.pow(z/(1.18*r*k*baggy),2)))+out)*k*baggy,0,z))};
 const steel=metal('#aab0ba',.25),seam=mat(mixC('#'+top.color.clone().convertLinearToSRGB().getHexString(),'#000000',.45),{roughness:.8}),trimC=mat('#e9e6de',{roughness:.7});
 // collar, zip and its pull
 add(man,torusG(.068,.017,12,32),top,along(.97).add(V(.018,0,0)),[1.5708,lean,0]);
 if(!has('armor')){tube(man,[.06,.3,.55,.75,.9].map(t=>chest(t,0,.004)),.0045,steel);box(man,chest(.86,.004,.012),.006,.03,.012,steel)}
 else for(const[t,w]of[[.62,.13],[.8,.15],[.94,.1]])tube(man,[-1,-.5,0,.5,1].map(q=>chest(t-q*q*.05,q*w*k,.03)),.006,metal('#3a2a10',.3));
 // ribbed hem, pocket seams with their studs, shoulder stitching
 for(let j=0;j<3;j++)add(man,torusG(.119*k*baggy,.0055,8,40),seam,along(.015+j*.025),[1.5708,lean,0],[.87,1.18,1]);
 for(const s of[-1,1]){tube(man,[chest(.36,s*.04,.004),chest(.3,s*.085,.004),chest(.16,s*.1,.004)],.0036,seam);ball(man,chest(.36,s*.04,.008),.006,steel);
  tube(man,[chest(.9,s*.03,.002),chest(.8,s*.1,.003),chest(.74,s*.15,.001)],.0026,seam)}
 // drawstrings and a hood lying on the back
 if(!metalSuit&&![0,1,3,8,12,14].includes(D.indexOf(d))&&!has('cape')&&!has('coat')&&!has('agbada')&&!has('hoodup')&&d.hs!=='hood'){
  for(const s of[-1,1]){const e=chest(.64+s*.02,s*.04,.022);tube(man,[along(.97).add(V(.075,0,s*.025)),chest(.82,s*.036,.022),e],.0035,trimC);rod(man,e,e.clone().add(V(0,-.028,0)),.0055,steel)}
  ball(man,along(.9).add(V(-.12*k,.0,0)),.09,top,[.55,.85,1.45*k]);add(man,torusG(.072,.017,10,28,3.6),top,along(.97).add(V(-.035,.005,0)),[1.5708,0,1.35])}
 // the team name across the back
 if(!metalSuit&&!has('cape')&&!has('agbada')){const patch=add(man,new T.PlaneGeometry(.21,.066),backPrint(),along(.66).add(V(-.162*k*baggy,0,0)),[0,-1.5708,0]);patch.castShadow=false}
 // a chain or beads at the neck
 if(d.pearls&&!suit){const pearl=mat('#f2eee6',{roughness:.2,metalness:.15}),c=new T.CatmullRomCurve3([along(.99).add(V(.02,0,.06)),chest(.88,.045,.018),chest(.82,0,.022),chest(.88,-.045,.018),along(.99).add(V(.02,0,-.06))]),n=far?12:30;for(let j=0;j<=n;j++)ball(man,c.getPoint(j/n),j===n/2?.011:.0075,pearl)}
 if([0,1,3,8,12,14].includes(D.indexOf(d))){const bead=D.indexOf(d)===14?mat('#d5542f',{roughness:.3}):D.indexOf(d)===3||D.indexOf(d)===8?metal('#e0b04a',.2):metal('#d7dbe2',.18);
  const c=new T.CatmullRomCurve3([along(.99).add(V(.02,0,.062)),chest(.86,.055,.012),chest(.7,0,.014),chest(.86,-.055,.012),along(.99).add(V(.02,0,-.062))]),n=far?14:56;
  for(let j=0;j<=n;j++){const q=c.getPoint(j/n),link=add(man,torusG(D.indexOf(d)===14?.006:.0065,D.indexOf(d)===14?.0042:.0019,6,12),bead,q);link.quaternion.setFromUnitVectors(V(0,0,1),j%2?V(1,0,0):V(0,0,1))}
  const e=c.getPoint(.5).add(V(.006,-.026,0));box(man,e,.008,.034,.022,D.indexOf(d)===3?mat('#14181a',{roughness:.2}):bead)}
 if(has('belt')){add(man,torusG(.125*k,.028,8,32),mat('#4a2d17'),along(.14),[1.5708,lean,0],[.9,1.2,1]);box(man,along(.14).add(V(.12,0,0)),.03,.07,.09,metal('#d0a24a'))}
 if(has('armor')){const am=metal(d.gold?'#d9a63c':has('metal')?'#6d7480':'#2b2e35',.35);add(man,new T.LatheGeometry([[.131,-.02],[.134,.04],[.166,.12],[.187,.21],[.184,.27],[.157,.31]].map(p=>new T.Vector2(p[0],p[1])),few(32,10),1.5708-1.35,2.7),am.clone?mat('#'+am.color.clone().convertLinearToSRGB().getHexString(),{metalness:.95,roughness:.42,side:T.DoubleSide}):am,mid,[0,0,lean],[.87*k*baggy,1,1.19*k*baggy]);for(let i=0;i<3;i++)add(man,torusG(.13*k,.016,8,32),am,along(.22+i*.11),[1.5708,lean,0],[.95,1.22,1])}
 if(has('lines'))for(const s of[-1,1])tube(man,[along(.05).add(V(.05,0,s*.16*k)),along(.5).add(V(.08,0,s*.17*k)),along(.9).add(V(.03,0,s*.2*k))],.009,glowM(d.glow||d.glowLine));
 const legs=[],arms=[];
 for(const s of[-1,1]){
  const z=s*.13,shz=s*.22*k;
  const sp=V(sh.x,sh.y-.04,shz),hand=stand?V(sh.x+.05,hip.y-.07,s*.31*k):V(H.x-.02,H.y+.01,s*.27),elbow=ik(sp,hand,.33,.33,stand?p=>-p.x:p=>-p.y,s*.33*k);
  ball(man,sp,.073*k*baggy,top,[1,1.08,1]);
  const bare=summer||has('tape')||d.hs=="braids"&&!d.gold;
  const upper=muscle(man,sp,elbow,.074*k*baggy,.056*k*baggy,top,metalSuit?0:1),joint=ball(man,elbow,.056*k*baggy,bare?skin:top);
  const fore=muscle(man,elbow,hand,.056*k*baggy,.033*k,bare?skin:top,bare||metalSuit?0:1);
  if(bare&&F.hairy&&!far)bodyHair(fore,.056*k*baggy,.033*k,d.hair==='#dfe8ee'||d.hair==='#cfd2d6'?'#b9bcc2':'#1c120c',260);
  const fist=new T.Group();fist.position.copy(hand);man.add(fist);
  makeHand(fist,s,stand,stand&&!has('tape')&&!metalSuit?skin:glove,stand&&!has('tape')&&!metalSuit);
  // a ribbed cuff, or a band on a bare wrist
  if(!bare)add(fist,torusG(.035*k,.009,8,24),seam,stand?V(0,.052,0):V(-.05,.012,0),stand?[1.5708,0,0]:[0,1.5708,0]);
  else if(s<0)add(fist,torusG(.033*k,.0055,8,24),d.gold?metal('#e0b04a',.2):mat('#14151a',{roughness:.4}),stand?V(0,.052,0):V(-.052,.012,0),stand?[1.5708,0,0]:[0,1.5708,0]);
  arms.push({s,sp,hand,elbow,upper,joint,fore,fist});
  if(has('shoulders')){const m=metal(d.gold?'#d9a63c':has('metal')?'#6d7480':'#7a1420',.35);for(let i=0;i<3;i++)ball(man,sp.clone().add(V(0,.05-i*.055,s*(.03+i*.025))),.098-i*.011,m,[1.1,.38,1])}
  const loose=summer||metalSuit?1:1.14,L={s,z,thigh:muscle(man,hip,sh,.094*k*baggy,.064*k*baggy*loose,pant,metalSuit?0:1),shin:muscle(man,hip,sh,.064*k*loose,.043*k*(summer?1:1.3),summer?skin:pant,summer||metalSuit?0:1),knee:ball(man,hip,(has('pads')?.082:summer?.056:.062)*k*(has('pads')?1:loose),has('pads')?black:summer?skin:pant),boot:makeShoe(man,!suit&&d.boot?mat(d.boot,{roughness:.6}):boot,metalSuit?'#8a92a0':suit?suit.trim:d.c),cuff:ball(man,hip,.05,trimC,[1,1.25,1])};
  if(summer&&F.hairy&&!far)bodyHair(L.shin,.064*k,.043*k,'#1c120c',320);legs.push(L);
 }
 // strike: {side, kick, k} with k from 0 to 1
 function pose(strike){
  for(const A of arms){const k=strike&&!strike.kick&&A.s===strike.side?strike.k:0;
   const to=A.hand.clone().lerp(V(sh.x+.18,sh.y-.08,A.s*.95),k),el=A.elbow.clone().lerp(A.sp.clone().lerp(V(sh.x+.18,sh.y-.08,A.s*.95),.5),k);
   place(A.upper,A.sp,el);place(A.fore,el,to);A.joint.position.copy(el);A.fist.position.copy(to);A.fist.scale.setScalar(1+k*.5)}
  for(const L of legs){const k=strike&&strike.kick&&L.s===strike.side?strike.k:0;
   const h=V(hip.x,hip.y,L.z);let foot=stand?V(.02,.07,L.s*.17):V(B.x+.06,B.y+.02,L.s*.23),kn=ik(h,foot,.46,.46,p=>p.x,L.s*(stand?.15:.19));
   if(k){const out=V(hip.x+.16,hip.y-.1,L.s*1.08);foot=foot.lerp(out,k);kn=kn.lerp(h.clone().lerp(out,.5),k)}
   place(L.thigh,h,kn);place(L.shin,kn,foot);L.knee.position.copy(kn);L.boot.position.copy(foot).add(V(.04,-.02,0));L.cuff.position.copy(foot).add(V(0,.06,0));L.boot.scale.setScalar(1+k*.35)}}
 pose();anim.pose=pose;
 // ---- head
 const hd=new T.Group();hd.position.set(sh.x+.07,sh.y+.235,0);hd.scale.setScalar(1.16);man.add(hd);
 muscle(man,V(sh.x,sh.y),V(sh.x+.065,sh.y+.16),.056,.046,skin,0);
 if(F.tattoo&&d.hs!=='mask'){const t=add(man,new T.CylinderGeometry(.0535,.0585,.08,32,1,true),tattooInk(D.indexOf(d)),V(sh.x+.038,sh.y+.092),[0,0,-.38]);t.castShadow=false}
 const hair=mat(d.hair,{roughness:.6,envMapIntensity:.55});
 const cap=(c,r=.128,len=1.75)=>add(hd,sphereG(r,32,20,0,6.283,0,len),c,V(-.012,.018),[0,0,.55]);
 // full helmets stay on for riding, and come off to meet the rider on foot
 const h=lid?'shop':stand&&['fullface','mx','aero'].includes(d.hs)?'bare':d.hs;
 const{shape}=buildHead(hd,d,{covered:['mask','helm','fullface','mx'].includes(h),stubble:h==='bald'});
 if(lid){const m=mat(lid.c,{metalness:lid.gold?.9:.35,roughness:.18,side:T.DoubleSide}),trim=lid.glow?glowM(lid.glow):metal(lid.gold?'#fff0b0':'#c9ced6',.2),c=V(0,.012),R=.162;
  // crown, sides and chin, leaving a window for the eyes
  const shell=(from,len,top,depth,mm,r=R)=>add(hd,sphereG(r,48,16,from,len,top,depth),mm,c);
  shell(0,6.2832,0,1.18,m);shell(0,6.2832,1.92,.62,m);shell(3.1416+1.05,6.2832-2.1,1.18,.74,m);
  shell(3.1416-1.05,2.1,1.18,.74,new T.MeshStandardMaterial({color:col(lid.visor),metalness:.9,roughness:.06,envMap,transparent:true,opacity:.55,side:T.DoubleSide}),R+.002);
  for(const t of[1.18,1.92])add(hd,torusG(R*Math.sin(t)+.002,.005,8,40,2.1),trim,V(0,.012+R*Math.cos(t)),[1.5708,0,-1.05]);
  add(hd,torusG(R+.001,.008,8,48,2.2),trim,c,[0,0,.45]);
  for(const s of[-1,1])ball(hd,V(.052,.012,s*.155),.022,trim,[1,1,.45])}
 const style=(h===d.hs&&d.hairStyle)||{undercut:'swept',braids:'braids',knot:'knot',roll:'roll',hood:'short',tophat:'bob',fila:'short',space:'bob'}[h]||(h==='bare'?(d.hs==='fullface'?'quiff':'sleek'):null);
 if(style)buildHair(hd,d,shape,style);
 if(h=="hood"||has('hoodup')){add(hd,sphereG(.178,40,24,.85,4.6,0,2.5),mat(h=="hood"?d.top:d.cape,{side:T.DoubleSide,roughness:.9,bumpMap:weave,bumpScale:.03}),V(-.02,.015),[0,3.1416,0]);}
 if(has('fur')){const fur=strandBag();for(let i=0;i<(far?220:900);i++){const a=rnd(0,6.283),c=V(.075+rnd(-.022,.022),.01+Math.sin(a)*.17,Math.cos(a)*.148),out=V(rnd(.2,1),Math.sin(a),Math.cos(a)).normalize();fur.add([c,c.clone().addScaledVector(out,.028).add(V(rnd(-.01,.01),rnd(-.012,.008),rnd(-.01,.01)))],far?.004:.0018,out)}fur.mesh(hd,mat('#d9cdb8',{roughness:.9,side:T.DoubleSide}))}
 if(h=="aero"){const m=mat('#f4f1ff',{metalness:.3,roughness:.15});cap(m,.14,1.3);ball(hd,V(-.11,.07),.085,m,[2,.75,.95])}
 if(h=="fullface"||h=="mx"){const m=mat(h=="mx"?'#f3efe4':d.frame,{metalness:.3,roughness:.2});add(hd,sphereG(.16,32,24,.7,4.9),m,V(-.005,.015),[0,3.1416,0]);cap(m,.163,1.2);
  ball(hd,V(.12,-.085),.06,m,[1.2,.6,1.6]);box(hd,V(.15,.11),.14,.016,.2,mat(d.c),[0,0,.25]);if(h=="fullface")ball(hd,V(.1,.015),.07,metal('#3bd1c5',.08),[.7,.6,1.5])}
 if(h=="space"){ball(hd,V(0,0),.21,new T.MeshStandardMaterial({color:col('#9fd8ff'),metalness:.9,roughness:.04,envMap,transparent:true,opacity:.18,envMapIntensity:2}));add(hd,torusG(.14,.035,12,40),metal('#c9ced8'),V(0,-.17),[1.57,0,0])}
 if(h=="helm"){const m=metal('#636a76',.35);cap(m,.15,1.7);add(hd,cylG(.148,.125,.19,32),m,V(0,-.055));box(hd,V(.143,.005),.02,.028,.19,glowM('#ff2a2a'));box(hd,V(.148,-.05),.015,.16,.022,metal('#3a3f48'));for(const s of[-1,1])tube(hd,[V(0,.09,s*.13),V(-.02,.17,s*.22),V(-.1,.25,s*.23)],.022,metal('#b8ac90'))}
 if(h=="mask"){const m=mat('#4b4a40',{roughness:.9,bumpMap:weave,bumpScale:.04});ball(hd,V(.02,-.01),.128,m,[1,1.13,.98]);for(const s of[-1,1]){add(hd,torusG(.032,.01,8,24),metal('#777'),V(.138,.025,s*.047),[0,1.57,0]);ball(hd,V(.135,.025,s*.047),.028,glowM(d.c),[.4,1,1])}rod(hd,V(.11,-.07),V(.2,-.1),.045,metal('#44483f',.5));for(let i=0;i<6;i++)rod(hd,V(.142,.1-i*.012,-.012),V(.142,.09-i*.012,.012),.003,black)}
 if(h=="tophat"){cap(hair);ball(hd,V(-.11,-.01),.08,hair);add(hd,cylG(.17,.17,.016,32),black,V(-.01,.13),[0,0,.08]);add(hd,cylG(.11,.1,.18,32),black,V(-.018,.22),[0,0,.08]);add(hd,torusG(.103,.018,8,32),metal('#b98a3c'),V(-.012,.155),[1.57,.08,0])}
 if(h=="fila"){cap(cloth('#1c6b4e'),.135,1.45);ball(hd,V(-.07,.125,.05),.08,cloth('#1c6b4e'),[1.2,.8,1])}
 if(has('goggles')){const up=h!="bald";add(hd,torusG(.12,.012,8,48),black,V(0,up?.085:.03),[1.57,up?.2:0,0],[h=="mx"?1.4:1.02,h=="mx"?1.42:1,1]);const gx=h=="mx"?.17:.12;for(const s of[-1,1]){const y=up?.11:.028;add(hd,torusG(.033,.01,8,24),metal('#8a6b42'),V(gx,y,s*.042),[0,1.57,0]);ball(hd,V(gx,y,s*.042),.03,metal('#e08a30',.08),[.35,1,1])}}
 if(has('visor')&&!stand&&!lid)add(hd,cylG(.127,.127,.052,32,1,true,.3,2.55),new T.MeshStandardMaterial({color:col(d.glow||d.glowLine),metalness:.9,roughness:.08,envMap,transparent:true,opacity:.75,side:T.DoubleSide}),V(.008,.025));
 if(has('monocle')){add(hd,torusG(.026,.006,8,24),metal('#d9ad55'),V(.128,.025,.042),[0,1.57,0]);tube(hd,[V(.128,0,.05),V(.09,-.1,.1),V(0,-.16,.09)],.003,metal('#d9ad55'))}
 if(has('crown'))for(let i=0;i<9;i++){const a=(i-4)*.33;rod(hd,V(.03-Math.abs(i-4)*.02,.1,Math.sin(a)*.11),V(-.02-Math.abs(i-4)*.02,.25-Math.abs(i-4)*.016,Math.sin(a)*.21),.018,metal('#f0bd48',.2),.002)}
 if(has('bandana')){add(hd,torusG(.121,.022,8,40),cloth('#c4202c'),V(-.005,.083),[1.57,.25,0],[1,.96,1]);for(const s of[-1,1])ball(hd,V(-.02+s*.03,.17),.03,cloth('#c4202c'),[1,1.5,.5])}
 if(has('scarf')){add(man,torusG(.085,.045,10,32),cloth(d.scarf),V(sh.x+.04,sh.y+.07),[1.4,0,0]);}
 // flowing cloth
 anim.flags=[];
 const flag=(c,w,len,at,side)=>{const geo=new T.PlaneGeometry(len,w,20,8);geo.translate(-len/2,0,0);
  // cloth narrows where it is sewn on, hangs in folds and ends in an uneven hem
  {const p=geo.attributes.position;for(let i=0;i<p.count;i++){const s=-p.getX(i)/len,y=p.getY(i),fold=Math.sin(y/w*19);p.setXYZ(i,p.getX(i)*(1+(s>.99?fold*.035:0)),y*(.62+.42*s),fold*.022*s)}geo.computeVertexNormals()}const m=add(man,geo,new T.MeshStandardMaterial({color:col(c),roughness:.85,side:T.DoubleSide,bumpMap:weave,bumpScale:.02}),at,stand?[0,1.5708,1.5708]:[side?0:-1.5708,0,0]);anim.flags.push({mesh:m,geo,base:geo.attributes.position.array.slice(),len,side})};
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
