// Online play
// ---------- online
const SERVER='';  // leave empty when the game is served by the game server itself
let net=null,plan=[],goAt=0,sendT=0;
function seeded(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const tx=m=>{if(net&&net.ws&&net.ws.readyState===1)net.ws.send(JSON.stringify(m))};
const n2=v=>Math.round(v*100)/100;
const pack=r=>[r.slot,n2(r.x),n2(r.z),n2(r.v),n2(r.vz),n2(r.fall),n2(r.fallMax),n2(r.shT),r.kind,n2(r.swing),n2(r.wind),n2(r.done),r.side||1,n2(r.ultT),r.side2||1];
function slowDown(o,d){o.slow=d;if(net&&!o.mine)tx({t:'slow',to:o.slot,d})}
function follow(r,dt){r.age+=dt;r.swing=Math.max(0,r.swing-dt);r.shT=Math.max(0,r.shT-dt);r.fall=Math.max(0,r.fall-dt);
 const goal=r.tx+r.tv*Math.min(r.age,.5);r.x+=r.v*dt;const err=goal-r.x;r.x+=Math.abs(err)>25?err:err*Math.min(1,dt*6);
 if(r.tz!==undefined)r.z+=(r.tz-r.z)*Math.min(1,dt*10);
 if(r.wind>0&&near(r,me,4,3.5))say('⚠ '+r.label+' is attacking! Shield!','#ff9a2a',.4)}
function receive(m){
 if(m.t==='s'){for(const a of m.r){const r=racers[a[0]];if(!r||r.mine)continue;
   r.tx=a[1];r.tz=a[2];r.v=r.tv=a[3];r.vz=a[4];r.fall=a[5];r.fallMax=a[6]||1;r.shT=a[7];r.kind=a[8];r.swing=a[9];r.wind=a[10];r.done=a[11];r.side=a[12];r.ultT=a[13];r.side2=a[14];r.age=0}}
 else if(m.t==='hit'){const r=racers[m.to],by=racers[m.from];if(r&&by&&r.mine&&Math.abs(by.x-r.x)<6&&Math.abs(by.z-r.z)<3.5)knock(r,by)}
 else if(m.t==='fell'){const r=racers[m.slot],by=racers[m.by];if(r&&!r.mine){r.fall=r.fallMax=r.rec+.5;if(by===me){say('You knocked off '+r.label+'!','#36e8b0');me.ult=Math.min(100,me.ult+18);me.nitro=Math.min(100,me.nitro+20)}}}
 else if(m.t==='slow'){const r=racers[m.to];if(r&&r.mine)r.slow=m.d}
 else if(m.t==='left'){const r=racers[m.slot];if(r){r.human=false;r.mine=net.host===net.me}}
 else if(m.t==='host'){net.host=m.host;if(m.host===net.me)for(const r of racers)if(!r.human){r.mine=true;r.lane=r.z}}}
function landscape(){try{const p=document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen();p&&p.then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{})).catch(()=>{})}catch(e){}}
function leave(){const n=net;net=null;if(n&&n.ws){n.ws.onclose=n.ws.onmessage=null;n.ws.close()}}
function overlay(title,lines){$('menu').hidden=true;$('hud').hidden=true;$('over').hidden=false;$('over').innerHTML='<h1></h1><div class="card" id="room"></div>';
 $('over').firstElementChild.textContent=title;const box=$('room');for(const l of lines){const d=document.createElement('div');d.textContent=l;box.append(d)}
 btn('over','Cancel',()=>menu(4))}
const newCode=()=>Math.random().toString(36).slice(2,7);
async function goOnline(friends){
 landscape();audio();leave();champ=null;
 const here=net={friends,ws:null},host=SERVER||location.host,secure=SERVER?true:location.protocol!=='http:';
 overlay('Connecting',['Finding a race…']);
 const offline=()=>{if(net!==here)return;leave();overlay('No game server',['Online play works on the game server link (it ends in workers.dev).','You can still play Solo race here.'])};
 try{
  let room=friends?'f-'+friends:null;
  if(!room){const res=await fetch((secure?'https://':'http://')+host+'/join');if(!res.ok)throw 0;room=(await res.json()).room}
  if(net!==here)return;
  const ws=here.ws=new WebSocket((secure?'wss://':'ws://')+host+'/ws?room='+room);let joined=false;
  ws.onopen=()=>{let name='';try{name=$('nick').value;localStorage.setItem('nick',name)}catch(e){}ws.send(JSON.stringify({t:'join',name,char:sel,bike:myBike,track:trk}))};
  ws.onmessage=e=>{if(net!==here)return;const m=JSON.parse(e.data);
   if(m.t==='room'){joined=true;const s=Math.ceil(m.in/1000);
     overlay(friends?'Friends room '+friends:'Waiting for riders',[`${m.players.length} of 6 joined · race starts in ${s} s`,...m.players.map(p=>p.name+' as '+D[p.char].name),...(friends?['Send friends this link:',location.origin+location.pathname+'?room='+friends]:[])])}
   else if(m.t==='start'){$('over').hidden=true;startRace(m)}
   else if(m.t==='full'){leave();if(friends)overlay('Race already running',['Try again when your friends finish.']);else goOnline()}
   else receive(m)};
  ws.onclose=()=>{if(net!==here)return;if(mode==='race'){net=null;for(const r of racers){r.mine=true;r.human=r===me;r.lane=r.z}say('Connection lost. Finishing against computer riders','#ff9a2a',3)}else if(mode!=='done'){if(joined){leave();overlay('Connection lost',['Go back and try again.'])}else offline()}}
 }catch(e){offline()}}
$('online').onclick=()=>goOnline(invite);
$('friends').onclick=()=>goOnline(invite||newCode());
const invite=(()=>{try{const c=new URLSearchParams(location.search).get('room');return /^[a-z0-9]{3,12}$/.test(c||'')?c:null}catch(e){return null}})();
if(invite)$('online').textContent='Join friends';
try{$('nick').value=localStorage.getItem('nick')||''}catch(e){}
