// The frame loop; starts the game
let last=0,spin=.6,time=0;
// speed meter: add ?fps=1 to the link
const meter=(()=>{try{if(!/[?&]fps=1/.test(location.search))return null}catch(e){return null}
 const el=document.createElement('div');el.style.cssText='position:absolute;left:50%;top:6px;transform:translateX(-50%);z-index:9;background:#000c;color:#0f0;padding:4px 10px;border-radius:6px;font:700 13px monospace;pointer-events:none;white-space:nowrap';app.append(el);
 let prev=0,n=0,sum=0,worst=0;return t=>{const d=prev?t-prev:0;prev=t;if(!d||d>1000)return;n++;sum+=d;worst=Math.max(worst,d);
  if(sum>=1000){el.textContent=`${mode} · ${Math.round(n*1000/sum)} fps · slowest ${Math.round(1000/worst)} · ${ren.info.render.calls} draws · ${Math.round(ren.info.render.triangles/1000)}k tris`;n=sum=worst=0}}})();
function loop(t){requestAnimationFrame(loop);if(meter)meter(t);const dt=Math.max(0,Math.min(.05,(t-last)/1000||0));last=t;watchSpeed(t);weatherStep(t);
 {const band=me?me.top/GEARS:1,v=me&&mode==='race'?me.v:0,gear=me&&me.gear||1;
  audioStep({mode,speed:v,gear,rpm:v<1?0:Math.min(1.25,(v-(gear-1)*band)/band),hot:mode==='race'&&!!me&&(!!me.turbo||!!me.kind),rain:GFX.rain.value>0})}
 if(mode=='menu'){{const w=app.clientWidth||1,part=Math.min(.46,390/w);cam.setViewOffset(1000*cam.aspect,1000,part*500*cam.aspect,0,1000*cam.aspect,1000)}spin+=dt*.35;time+=dt;U.uX.value=1e6;preview.anim.pose(time*2);for(const[w,r]of preview.anim.wheels)w.rotation.z-=dt*2/r;
  // facing the standing rider, closer on a lone motorcycle
  const[a,d,up,look]=view()==1?(closeUp?[1.35+Math.sin(time*.5)*.35,1.05,1.72,1.62]:[1.2+Math.sin(time*.5)*.4,3,1.25,.92]):view()==2?[spin,4,1.6,.55]:[spin,5.6,2.1,.35];
  cam.position.set(Math.sin(a)*d,up,Math.cos(a)*d);cam.lookAt(0,look,0);if(menuTag)menuTag.quaternion.copy(cam.quaternion);if(SKY.mesh)SKY.mesh.position.copy(cam.position);render();return}
 if(mode=='pause'){render();return}
 cam.clearViewOffset();
 const tr=TRACKS[trk];
 // road bends and climbs ahead of you
 const c=tr.curve*(Math.sin(me.x/170)+Math.sin(me.x/73)*.35),h=tr.hill*Math.sin(me.x/125+1);
 U.uC.value=c;U.uH.value=h;U.uX.value=me.x;
 step(dt);spinCars(dt);birdStep(dt);
 for(const r of racers)animate(r,dt);
 fxStep(dt);
 {let moved=false;for(const s of segs)if((s.userData.n+1)*SEG<me.x-14){s.userData.n+=NSEG;s.position.x=s.userData.n*SEG;moved=true}if(moved)moveStrips()}
 farG.position.x=me.x;
 for(const s of segs)s.visible=s.position.x-me.x<(GFX.tier==2?330:250);
 if(SKY.mesh)SKY.mesh.position.copy(cam.position);
 sun.position.set(me.x-8,18,me.z+9);sun.target.position.set(me.x+6,0,me.z);
 shake=Math.max(0,shake-dt);const sk=shake*.35+GFX.boost*.018;
 const tall=cam.aspect<1,back=(tall?6.4:6)+(me.kind||me.v>me.top+6?.9:0);
 cam.position.set(me.x-back,(tall?3.6:3)+(me.m.lean.position.y*.6)+rnd(-sk,sk),me.z*.82+rnd(-sk,sk));
 cam.lookAt(me.x+9,1,me.z*.9);cam.rotation.z+=c*18;
 {const rush=me.kind||me.turbo?1:Math.max(0,Math.min(.6,(me.v-me.top*.9)/(me.top*.25)));GFX.boost+=(rush-GFX.boost)*Math.min(1,dt*5)}hud(dt);render()}

setTier(quality?3-quality:2);markChoices();panel();menuScene();requestAnimationFrame(loop);
window.booted=true;
