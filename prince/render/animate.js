// Moves the models to match the race
// ---------- drawing
function animate(r,dt){const m=r.m,u=m.anim;
 m.root.position.set(r.x,0,r.z);m.root.visible=Math.abs(r.x-me.x)<220&&r.x-me.x>-9;
 const close=Math.abs(r.x-me.x)<(GFX.tier==2?22:GFX.tier==1?8:.1);if(m.close!==close){m.close=close;m.root.traverse(o=>{if(o.isMesh&&o!==r.ring&&o!==r.bubble&&o.material.blending!==T.AdditiveBlending)o.castShadow=close})}
 r.anim+=r.v*dt;for(const[w,rad]of u.wheels)w.rotation.z=-r.anim/rad;
 // the bars and front wheel follow the steering
 m.steer=(m.steer||0)+((r.fall>0?0:Math.max(-.13,Math.min(.13,-(r.vz||0)*.022)))-(m.steer||0))*Math.min(1,dt*10);u.front.quaternion.setFromAxisAngle(u.axis,m.steer);
 const t01=r.swing>0?1-r.swing/.42:0,strike=r.swing>0&&r.fall<=0?{side:Math.sign(r.side2||1),kick:Math.abs(r.side2||1)>1,k:Math.min(1,Math.sin(t01*3.1416)*1.5)}:null;
 if(strike||m.struck){u.pose(strike);m.struck=!!strike;u.rest.visible=!strike;for(const o of u.moving)o.visible=!!strike}
 const t=r.anim*.2;
 for(const f of u.flags){const a=f.geo.attributes.position,b=f.base;for(let i=0;i<a.count;i++){const s=-b[i*3]/f.len,w=Math.sin(t*4-s*7+b[i*3+1]*5)*.1*s;if(f.side)a.setXYZ(i,b[i*3],b[i*3+1]+w,w*.6);else a.setXYZ(i,b[i*3],b[i*3+1]*(1+s*.35),w-s*s*.18)}a.needsUpdate=true}
 m.piv.position.copy(m.hip);m.piv.rotation.set(0,0,0);m.bike.position.set(0,0,0);m.bike.rotation.set(0,0,0);
 // lean into turns, squat on the throttle, dive on the brakes, lift the front when boost kicks in
 if(!r.mine){r.lean=Math.atan(r.vz*.065);r.accel=0}
 const slip=r.slide>0?Math.sin(r.anim*3)*r.slide*.25:0;
 const pitch=Math.max(-.07,Math.min(.06,(r.accel||0)*.0035))+(r.wheelie>0?Math.sin(r.wheelie/.8*3.1416)*.24:0),axle=pitch>0?-.8:.8;
 m.lean.rotation.x=(r.lean||0)*.8+slip;m.lean.rotation.z=pitch;m.lean.position.x=axle*(1-Math.cos(pitch));m.lean.position.y=-axle*Math.sin(pitch);
 if(r.fall>0){const k=1-r.fall/r.fallMax,s=r.side||1;m.lean.rotation.set(0,0,0);m.lean.position.set(0,0,0);
  // thrown off, tumble, lie, get up
  const fly=Math.min(1,k/.35),up=Math.max(0,(k-.72)/.28),down=1-up;
  m.bike.rotation.x=s*1.35*Math.min(1,k/.15)*down;
  m.piv.position.set(m.hip.x+(1.6*fly)*down,m.hip.y+(Math.sin(fly*3.1416)*1.3-(m.hip.y-.28)*fly)*down,-s*1.1*fly*down);
  m.piv.rotation.z=-(fly*7.85)*down;m.piv.rotation.x=s*.3*fly*down}
 else{if(r.swing>0){const k=strike.k,s=strike.side;m.piv.rotation.x=s*(strike.kick?-.22:.32)*k;m.piv.position.z+=s*.1*k}
  else if(r.wind>0){m.piv.rotation.x=Math.sin(r.wind*40)*.12}
  if(r.kind=='jump')m.lean.position.y+=Math.sin(Math.max(0,r.ultT)/2.4*3.1416)*4.5}
 if(r.fall<=0){const l=r.lean||0;m.piv.rotation.x+=l*.2;m.piv.position.z+=Math.sin(l)*.12;m.lean.rotation.y=-Math.atan2(r.vz||0,Math.max(14,r.v))*.55;m.lean.position.y+=Math.sin(r.anim*2.3)*.006*Math.min(1,r.v/20)}else m.lean.rotation.y=0;
 // a picture leans into a blow and tips over in a fall
 if(m.art){const k=r.fall>0?1-r.fall/r.fallMax:0;m.art.rotation.x=r.fall>0?(r.side||1)*1.35*Math.min(1,k/.15)*(1-Math.max(0,(k-.72)/.28)):strike?strike.side*.3*strike.k:0}
 // names stay readable further away
 {const ahead=r.x-me.x;r.tag.visible=ahead<110;r.tag.scale.setScalar(r===me?.8:Math.max(1,Math.min(4,(ahead+6)/11)))}
 if(r.trail)r.trail.visible=r.v>8&&r.fall<=0;
 const lit=Math.abs(r.x-me.x)<45;if(r.pools)for(const q of r.pools)q.visible=lit;
 r.bubble.visible=r.shT>0;r.bubble.rotation.y+=dt*3;
 r.ringT=Math.max(0,(r.ringT||0)-dt);r.ring.visible=r.ringT>0||r.wind>0||!!r.kind;
 r.ring.scale.setScalar(r.ringT>0?1+(1-r.ringT/.8)*9:1);r.ring.material.opacity=r.kind=='ghost'?.4:r.ringT>0?r.ringT:.9;
 if(r.kind=='ghost')m.lean.visible=Math.sin(clock*30)>-.3;else m.lean.visible=r.inv<=0||r.fall>0||Math.sin(clock*25)>-.6}
