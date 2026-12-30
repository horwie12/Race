// Riding, computer riders, traffic and pickups
// ---------- simulation
function drive(r,dt){
 let steer=0,boost=false,brake=false;
 if(r===me){steer=((keys.R||keys.ArrowRight||keys.KeyD)?1:0)-((keys.L||keys.ArrowLeft||keys.KeyA)?1:0);if(!steer&&TILT.on)steer=TILT.value;boost=!!r.turbo;brake=keys.K||keys.ArrowDown||keys.KeyS;if(brake)r.turbo=boost=false}
 else{ r.think-=dt;
  if(r.think<=0){r.think=[.45,.25,.13][level];
   const blocked=z=>cars.some(c=>c.g.position.x-r.x>-3&&c.g.position.x-r.x<(c.dir<0?55:28)&&Math.abs(c.z-z)<1.9);
   const want=picks.find(p=>p.off<=0&&p.x>r.x+6&&p.x<r.x+45&&!blocked(p.z));
   let prey=r.hunt>0&&r.prey&&r.prey.fall<=0?r.prey:null;
   if(!prey&&r.atk<=0&&Math.random()<.12+level*.14){prey=racers.find(o=>o!==r&&o.fall<=0&&o.inv<=0&&near(r,o,11,8))||null;if(prey){r.prey=prey;r.hunt=2+level}}
   if(blocked(r.lane)){r.lane=LANES.filter(z=>!blocked(z)).sort((a,b)=>Math.abs(a-r.z)-Math.abs(b-r.z))[0]??r.lane}
   else if(want&&Math.random()<.6)r.lane=want.z;
   else if(prey&&!blocked(prey.z))r.lane=prey.z+(r.z>prey.z?1.5:-1.5);
   else if(Math.random()<.04)r.lane=LANES[Math.random()*4|0]}
  steer=Math.max(-1,Math.min(1,(r.lane-r.z)*.9));
  boost=r.nitro>25||r.boosting&&r.nitro>0;r.boosting=boost&&Math.random()>.004;
  // attacks are signalled first so a shield can answer them
  if(r.wind>0){r.wind-=dt;if(r.wind<=0)attack(r)}
  else if(r.atk<=0&&r.fall<=0){const t=racers.find(o=>o!==r&&o.fall<=0&&o.inv<=0&&alongside(r,o));
    let odds=[.35,.8,1.4][level];if(t===me&&(me.i==0||me.i==12))odds*=.55;
    if(t&&Math.random()<odds*dt){r.wind=[.9,.65,.5][level];if(t===me)say('⚠ '+r.label+' is attacking! Shield!','#ff9a2a',.7)}}
  if(r.shT<=0&&racers.some(o=>o!==r&&o.wind>0&&near(r,o,4,3.5))&&Math.random()<[.3,1.2,2.4][level]*dt)shield(r);
  if(r.ult>=100&&Math.random()<dt*.6)ultimate(r)}
 if(r.done){boost=false}
 for(const k of['inv','atk','swing','shT','slow'])r[k]=Math.max(0,r[k]-dt);
 r.ult=Math.min(100,r.ult+dt*(3.5+r.d.st[2]*.025));
 if(r.ultT>0){r.ultT-=dt;if(r.ultT<=0){r.kind=null;r.inv=Math.max(r.inv,.8)}}
 if(r.i==2)r.nitro=Math.min(100,r.nitro+dt*4);
 if(r.fall>0){r.fall-=dt;if(r.fall<=0){r.fall=0;r.inv=2.2;if(r.i==10){r.burst=2;}if(r===me)say('Back in the race!','#36e8b0')}}
 boost=boost&&r.nitro>0&&r.fall<=0;if(boost)r.nitro=Math.max(0,r.nitro-dt*(r.i==1?18:27));
 // a tapped boost runs until the tank is empty
 if(r.turbo&&(r.nitro<=0||r.fall>0||r.done))r.turbo=false;
 if(r===me&&r.turbo&&!r.wasTurbo)r.wheelie=.8;r.wasTurbo=r.turbo;r.wheelie=Math.max(0,(r.wheelie||0)-dt);r.hunt=Math.max(0,(r.hunt||0)-dt);
 r.burst=Math.max(0,r.burst-dt);
 let tv=r.top;
 if(r!==me){const gap=me.x-r.x;tv*=[.9,.985,1.035][net?1:level];tv+=Math.max(-[6,4,2][level],Math.min([5,8,11][level],gap*.06))}
 if(boost)tv+=14;if(r.kind)tv+=r.i==13?24:18;if(r.burst>0)tv+=10;
 if(r.i==13&&racers.some(o=>o!==r&&o.x-r.x>2&&o.x-r.x<16&&Math.abs(o.z-r.z)<2))tv+=5;
 if(r===me)tv+=4;else if(r.slow>0)tv*=.62;if(brake)tv*=.55;if(r.done)tv=18;
 // a hunting rival matches your pace to get alongside
 if(r!==me&&r.hunt>0&&r.prey&&r.prey.fall<=0&&Math.abs(r.prey.x-r.x)<14)tv=Math.min(tv+9,Math.max(12,r.prey.v+Math.max(-9,Math.min(9,(r.prey.x-r.x)*2.2))));
 if(r.fall>0)tv=0;
 if(count>0){tv=0;r.v=0}
 ride(r,dt,tv,steer,boost,brake);
 if(count<=0)r.x+=r.v*dt;
 if(!r.done&&r.x>=LEN){r.done=clock;if(r===me)finish()}}
function glance(r,c,dt){if(r.fall>0||r.kind)return;
 const side=Math.sign(r.z-c.z)||(c.z>3.5?-1:1),edge=c.z+side*(c.W/2+.36);
 r.z+=Math.max(-14*dt,Math.min(14*dt,edge-r.z));r.vz=side*2.5;
 if(!(r.bumped>clock)){if(r!==me)r.v=Math.max(Math.abs(c.v),r.v*.82);if(r===me){shake=.18;SFX.bump()}}
 r.bumped=clock+.5}
function spawnCar(){const dir=Math.random()<.5?1:-1,x=me.x+(cars.length<6&&clock<1?rnd(60,260):rnd(235,310));
 if(cars.some(c=>Math.abs(c.g.position.x-x)<[34,26,21][level]))return;
 const p=carProtos[Math.random()*carProtos.length|0],g=p.clone();g.userData=p.userData;const z=dir>0?LANES[2+(Math.random()*2|0)]:LANES[Math.random()*2|0];
 g.position.set(x,0,z);g.rotation.y=dir>0?0:3.1416;scene.add(g);cars.push({g,z,dir,L:g.userData.L,W:g.userData.W,v:dir*(dir>0?17:14),missed:new Set()})}
function step(dt){
 if(count>0){const a=Math.ceil(count-1);count-=dt;const b=Math.ceil(count-1);$('count').textContent=count>.9?b:count>0?'GO':'';if(a!=b)beep(b>0?440:880,.2)}
 else{clock=net?(performance.now()-goAt)/1000:clock+dt;if(clock>1)$('count').textContent=''}
 freeze=Math.max(0,freeze-dt);
 if(net)for(const e of plan){const x=e.x0+e.dir*(e.dir>0?17:14)*Math.max(0,clock),show=!e.gone&&x-me.x>-60&&x-me.x<280;
   if(show&&!e.car){const p=carProtos[e.p],g=p.clone();g.userData=p.userData;g.rotation.y=e.dir>0?0:3.1416;scene.add(g);e.car={g,z:e.z,dir:e.dir,L:g.userData.L,W:g.userData.W,v:0,missed:new Set(),e};g.position.set(x,0,e.z);cars.push(e.car)}
   if(e.car){e.car.g.position.x=x;if(!show){scene.remove(e.car.g);cars.splice(cars.indexOf(e.car),1);e.car=null}}}
 else{if(cars.length<12)spawnCar();
  if(count<=0&&freeze<=0)for(const c of cars)c.g.position.x+=c.v*dt;
  for(let i=cars.length-1;i>=0;i--){const c=cars[i],dx=c.g.position.x-me.x;if(dx<-60||dx>330){scene.remove(c.g);cars.splice(i,1)}}}
 for(const r of racers){if(!r.mine){follow(r,dt);continue}drive(r,dt);
  for(const c of cars){const dx=c.g.position.x-r.x,dz=Math.abs(c.z-r.z);
   if(Math.abs(dx)<c.L/2+.8&&dz<c.W/2+.35){
     if(r.i==14&&dz>c.W/2-.05){r.z+=Math.sign(r.z-c.z)*dt*5;continue}
     if(r.kind=='cut'){if(c.e)c.e.gone=true;else c.g.position.x+=400;continue}
     // going your way: you glance off and keep riding
     if(c.dir>0){glance(r,c,dt);continue}
     if(r.fall<=0&&r.inv<=0&&!r.kind){const hit=knock(r,'car');if(!hit&&r.inv<=0)r.inv=1}}
   else if(r===me&&Math.abs(dx)<2&&dz<c.W/2+1.3&&!c.missed.has(r)&&r.fall<=0){c.missed.add(r);r.nitro=Math.min(100,r.nitro+(r.i==8?22:11));r.ult=Math.min(100,r.ult+4);SFX.whoosh();say('Near miss +boost','#ffc21a',.6)}}
  for(const p of picks){if(p.off>0)continue;if(Math.abs(p.x-r.x)<1.6+r.v*dt&&Math.abs(p.z-r.z)<(r.i==6?2.4:1.3)&&r.fall<=0){
    if(p.type=='boost')r.nitro=Math.min(100,r.nitro+(r.i==11?60:40));else r.sh=Math.min(3,r.sh+1);
    p.off=3;if(r===me){beep(p.type=='boost'?700:520,.18,'sine',1400);say(p.type=='boost'?'Booster eaten':'Shield collected',p.type=='boost'?'#ffc21a':'#38c8ff',.7)}}}}
 for(const p of picks){p.off=Math.max(0,p.off-dt);p.g.visible=p.off<=0&&Math.abs(p.x-me.x)<200}
 // riders do not overlap
 for(let i=0;i<racers.length;i++)for(let j=i+1;j<racers.length;j++){const a=racers[i],b=racers[j];if(a.fall<=0&&b.fall<=0&&near(a,b,1.7,.9)){const s=Math.sign(a.z-b.z)||1;if(a.mine)a.z+=s*dt*3;if(b.mine)b.z-=s*dt*3}}
 if(net){sendT-=dt;if(sendT<=0){sendT=.1;tx({t:'s',r:racers.filter(r=>r.mine).map(pack)})}}}
