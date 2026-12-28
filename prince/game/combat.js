// Knock-offs, attacks, shields and ultimates
// ---------- combat and falls
function knock(r,by){
 if(r.fall>0||r.inv>0||r.done||r.kind=='ghost'||r.kind=='jump'||r.kind=='cut')return false;
 if(net&&!r.mine&&by!=='car'){tx({t:'hit',to:r.slot,from:by.slot});return true}
 if(r.shT>0){if(r===me){say('Shield blocked it!','#38c8ff');beep(880,.2,'sine')}else if(by===me)say(r.label+' blocked you','#38c8ff');r.shT=Math.min(r.shT,.4);r.inv=.6;return false}
 if(r.life&&by=='car'){r.life=0;r.inv=2;if(r===me)say('Undying! Crash survived','#c46bff');return false}
 r.fall=r.fallMax=r.rec*(r.i==4?.6:1)+.5;r.v*=.3;r.vz=0;r.side=r.z>0?1:-1;r.wind=0;r.ultT=0;r.kind=null;
 if(r===me){shake=.6;say(by=='car'?'Crash! Get back on':by.label+' knocked you off!','#ff4057',1.6);beep(160,.4,'sawtooth',40);navigator.vibrate&&navigator.vibrate(150)}
 else if(by===me){say('You knocked off '+r.label+'!','#36e8b0');me.ult=Math.min(100,me.ult+18);me.nitro=Math.min(100,me.nitro+20);beep(300,.2,'square',90)}
 if(net&&r.mine&&by!=='car'){tx({t:'fell',slot:r.slot,by:by.slot});if(r.human===false&&by===me)tx({t:'s',r:[pack(r)]})}
 return true}
const near=(a,b,dx,dz)=>Math.abs(a.x-b.x)<dx&&Math.abs(a.z-b.z)<dz;
function attack(r){
 if(r.atk>0||r.fall>0||count>0||r.done)return;r.atk=2.4-r.d.st[2]*.008;r.swing=.35;
 const reach=r.reach*(r.i==7?1.35:1);let any=false;
 for(const o of racers)if(o!==r&&near(r,o,reach*(o.i==12?.75:1),3.2*(o.i==12?.8:1))){r.side2=Math.sign(o.z-r.z)||1;any=knock(o,r)||any}
 if(r===me&&!any)beep(500,.1,'triangle',200)}
function shield(r){if(r.sh>0&&r.shT<=0&&r.fall<=0&&!r.done&&count<=0){r.sh--;r.shT=4;if(r===me)beep(600,.3,'sine',1200)}}
function ultimate(r){
 if(r.ult<100||r.fall>0||r.done||count>0)return;r.ult=0;const k=ULT[r.i],ahead=racers.filter(o=>o!==r&&o.x>r.x-4).sort((a,b)=>a.x-b.x);
 if(r===me){say(r.d.ul.split(':')[0]+'!',r.d.c,1.8);shake=.3;beep(200,.7,'sawtooth',900)}else if(Math.abs(r.x-me.x)<90)say(r.label+': '+r.d.ul.split(':')[0],r.d.c);
 r.ring.visible=true;r.ringT=.8;
 if(k=='blind')racers.forEach(o=>{if(o!==r&&o.x>r.x-30)slowDown(o,3.5)});
 if(k=='shock')racers.forEach(o=>{if(o!==r&&Math.abs(o.x-r.x)<28)knock(o,r)});
 if(k=='behind')racers.forEach(o=>{if(o!==r&&o.x<r.x&&r.x-o.x<80)knock(o,r)});
 if(k=='hunt')ahead.slice(0,3).forEach(o=>knock(o,r));
 if(k=='freeze'){if(!net)freeze=3;racers.forEach(o=>{if(o!==r)slowDown(o,3)})}
 if(['boost','cut','jump','ghost'].includes(k)){r.kind=k;r.ultT=k=='jump'?2.4:3.5}}
