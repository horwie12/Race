// Motorcycle handling: engine, gears, drag, brakes, lean and grip
const GEARS=5,MAXLEAN=.66;
function ride(r,dt,tv,steer,boost,brake){
 const tr=TRACKS[trk],v0=r.v;
 // engine pull falls away near top speed; wind drag and brakes slow the bike
 if(r.fall>0)r.v+=(0-r.v)*Math.min(1,dt*3.5);
 else if(tv>r.v){const pull=boost||r.kind?28:17;let a=Math.min(pull,(tv-r.v)*(boost||r.kind?2.2:1.05));
  r.shift=Math.max(0,(r.shift||0)-dt);if(r.shift>0)a*=.35;r.v+=a*dt}
 else r.v-=Math.min(brake?30:13,(r.v-tv)*(brake?2.6:1.3))*dt;
 if(count>0)r.v=0;
 const gear=Math.min(GEARS,1+(r.v/(r.top/GEARS)|0));if(gear>(r.gear||1))r.shift=.1;r.gear=gear;
 r.accel=(r.accel||0)+(((r.v-v0)/Math.max(dt,.001))-(r.accel||0))*Math.min(1,dt*9);
 // the bike leans first, then turns; wet and snow give less grip
 if(r.fall<=0){
  const want=steer*MAXLEAN*Math.min(1,.35+r.v/22),rate=3.6+r.hand*.28;
  r.lean=(r.lean||0)+Math.max(-rate*dt,Math.min(rate*dt,want-(r.lean||0)));
  const grip=tr.snow&&r.i!=5?4.2:isWet(tr)?7.5:12,goal=Math.tan(r.lean)/Math.tan(MAXLEAN)*r.hand;
  r.vz+=(goal-r.vz)*Math.min(1,dt*grip);r.z+=r.vz*dt;
  r.slide=Math.max(0,Math.abs(goal-r.vz)-grip*.55)/r.hand;
  // bends push the bike to the outside
  const bend=U.uC.value/(tr.curve||1);if(!r.done)r.z-=bend*tr.curve*r.v*(r.i==3?20:40)*r.v*dt*.04}
 else{r.lean=0;r.slide=0}
 if(Math.abs(r.z)>7){r.z=7*Math.sign(r.z);r.vz=-r.vz*.25;r.v*=1-dt*.8}}
