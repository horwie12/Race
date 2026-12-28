// Moves the models to match the race
// ---------- drawing
function animate(r,dt){const m=r.m,u=m.anim;
 m.root.position.set(r.x,0,r.z);m.root.visible=Math.abs(r.x-me.x)<220&&r.x-me.x>-9;
 const close=Math.abs(r.x-me.x)<(GFX.tier==2?22:GFX.tier==1?8:.1);if(m.close!==close){m.close=close;m.root.traverse(o=>{if(o.isMesh&&o!==r.ring&&o!==r.bubble)o.castShadow=close})}
 r.anim+=r.v*dt;for(const[w,rad]of u.wheels)w.rotation.z=-r.anim/rad;u.pose(r.anim*.45);
 const t=r.anim*.2;
 for(const f of u.flags){const a=f.geo.attributes.position,b=f.base;for(let i=0;i<a.count;i++){const s=-b[i*3]/f.len,w=Math.sin(t*4-s*7+b[i*3+1]*5)*.1*s;if(f.side)a.setXYZ(i,b[i*3],b[i*3+1]+w,w*.6);else a.setXYZ(i,b[i*3],b[i*3+1]*(1+s*.35),w-s*s*.18)}a.needsUpdate=true}
 m.piv.position.copy(m.hip);m.piv.rotation.set(0,0,0);m.bike.position.set(0,0,0);m.bike.rotation.set(0,0,0);
 m.lean.rotation.x=r.vz*.045;m.lean.position.y=0;
 if(r.fall>0){const k=1-r.fall/r.fallMax,s=r.side||1;m.lean.rotation.x=0;
  // thrown off, tumble, lie, get up
  const fly=Math.min(1,k/.35),up=Math.max(0,(k-.72)/.28),down=1-up;
  m.bike.rotation.x=s*1.35*Math.min(1,k/.15)*down;
  m.piv.position.set(m.hip.x+(1.6*fly)*down,m.hip.y+(Math.sin(fly*3.1416)*1.3-(m.hip.y-.28)*fly)*down,-s*1.1*fly*down);
  m.piv.rotation.z=-(fly*7.85)*down;m.piv.rotation.x=s*.3*fly*down}
 else{if(r.swing>0){const k=Math.sin((r.swing/.35)*3.1416);m.piv.rotation.x=(r.side2||1)*.75*k;m.piv.position.z=(r.side2||1)*.3*k}
  else if(r.wind>0){m.piv.rotation.x=Math.sin(r.wind*40)*.12}
  if(r.kind=='jump')m.lean.position.y=Math.sin(Math.max(0,r.ultT)/2.4*3.1416)*4.5}
 r.bubble.visible=r.shT>0;r.bubble.rotation.y+=dt*3;
 r.ringT=Math.max(0,(r.ringT||0)-dt);const sw=r.swing>0?1-r.swing/.35:0;r.ring.visible=r.ringT>0||r.swing>0||r.wind>0||!!r.kind;
 r.ring.scale.setScalar(r.ringT>0?1+(1-r.ringT/.8)*9:r.swing>0?1+sw*1.6:1);r.ring.material.opacity=r.kind=='ghost'?.4:r.ringT>0?r.ringT:.9;
 if(r.kind=='ghost')m.lean.visible=Math.sin(clock*30)>-.3;else m.lean.visible=r.inv<=0||r.fall>0||Math.sin(clock*25)>-.6}
