// Knock-offs, attacks, shields and ultimates
// ---------- combat and falls
function knock(r,by){
 if(r.fall>0||r.inv>0||r.done||r.kind=='ghost'||r.kind=='jump'||r.kind=='cut')return false;
 if(net&&!r.mine&&by!=='car'){tx({t:'hit',to:r.slot,from:by.slot});return true}
 if(r.shT>0){if(r===me){say('Shield blocked it!','#38c8ff');beep(880,.2,'sine')}else if(by===me)say(r.label+' blocked you','#38c8ff');r.shT=Math.min(r.shT,.4);r.inv=.6;return false}
 if(r.life&&by=='car'){r.life=0;r.inv=2;if(r===me)say('Undying! Crash survived','#c46bff');return false}
 r.fall=r.fallMax=r.rec*(r.i==4?.6:1)+.5;r.v*=.3;r.vz=0;r.side=by!=='car'?(Math.sign(r.z-by.z)||1):r.z>0?1:-1;r.turbo=false;r.wind=0;r.ultT=0;r.kind=null;
 if(r===me){shake=.6;say(by=='car'?'Crash! Get back on':by.label+' knocked you off!','#ff4057',1.6);beep(160,.4,'sawtooth',40);navigator.vibrate&&navigator.vibrate(150)}
 else if(by===me){say('You knocked off '+r.label+'!','#36e8b0');me.ult=Math.min(100,me.ult+18);me.nitro=Math.min(100,me.nitro+20);beep(300,.2,'square',90)}
 if(net&&r.mine&&by!=='car'){tx({t:'fell',slot:r.slot,by:by.slot});if(r.human===false&&by===me)tx({t:'s',r:[pack(r)]})}
 return true}
const near=(a,b,dx,dz)=>Math.abs(a.x-b.x)<dx&&Math.abs(a.z-b.z)<dz;
// a rider can only be hit by a hand or a foot from alongside
const reachOf=(r,o)=>({dx:1.6*(o.i==12?.8:1),dz:(2.05+r.d.st[2]*.004)*(r.i==7?1.25:1)*(o.i==12?.82:1)});
const alongside=(r,o)=>{const k=reachOf(r,o);return near(r,o,k.dx,k.dz)};
function attack(r){
 if(r.atk>0||r.fall>0||count>0||r.done)return;r.atk=2.4-r.d.st[2]*.008;r.swing=.42;
 const beside=racers.filter(o=>o!==r&&o.fall<=0&&alongside(r,o)).sort((a,b)=>Math.abs(a.z-r.z)-Math.abs(b.z-r.z))[0];
 // close in: punch. further out: kick. the size of side2 says which, the sign says where
 const aim=beside||racers.filter(o=>o!==r&&Math.abs(o.x-r.x)<6).sort((a,b)=>Math.abs(a.x-r.x)-Math.abs(b.x-r.x))[0];
 const dz=aim?aim.z-r.z:1;r.side2=(Math.sign(dz)||1)*(Math.abs(dz)>1.55?2:1);
 const hit=beside&&knock(beside,r);
 if(r===me&&!hit){beep(500,.1,'triangle',200);if(!beside)say('Get beside a rider to hit','#cfd8e6',.8)}}
function shield(r){if(r.sh>0&&r.shT<=0&&r.fall<=0&&!r.done&&count<=0){r.sh--;r.shT=4;if(r===me)beep(600,.3,'sine',1200)}}
function ultimate(r){
 if(r.ult<100||r.fall>0||r.done||count>0)return;r.ult=0;const k=ULT[r.i],ahead=racers.filter(o=>o!==r&&o.x>r.x-4).sort((a,b)=>a.x-b.x);
 if(r===me){say(r.d.ul.split(':')[0]+'!',r.d.c,1.8);shake=.3;beep(200,.7,'sawtooth',900)}else if(Math.abs(r.x-me.x)<90)say(r.label+': '+r.d.ul.split(':')[0],r.d.c);
 r.ring.visible=true;r.ringT=.8;
 if(k=='blind')racers.forEach(o=>{if(o!==r&&o.x>r.x-30)slowDown(o,3.5)});
 if(k=='shock')racers.forEach(o=>{if(o!==r&&Math.abs(o.x-r.x)<28)slowDown(o,3)});
 if(k=='behind')racers.forEach(o=>{if(o!==r&&o.x<r.x&&r.x-o.x<80)slowDown(o,3.5)});
 if(k=='hunt')ahead.slice(0,3).forEach(o=>slowDown(o,3.5));
 if(k=='freeze'){if(!net)freeze=3;racers.forEach(o=>{if(o!==r)slowDown(o,3)})}
 if(['boost','cut','jump','ghost'].includes(k)){r.kind=k;r.ultT=k=='jump'?2.4:3.5}}
